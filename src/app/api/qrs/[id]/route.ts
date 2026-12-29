import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/server/auth";
import { getDb, invalidateRedirectCache } from "@/lib/server/db";
import { isValidSlug, normalizeSlug, validateHttpUrl } from "@/lib/server/slug";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface QrRow {
  id: number;
  slug: string;
  sku: string;
  product_name: string;
  print_batch: string;
  target_url: string;
  fallback_url: string | null;
  department: string;
  created_by: number;
  is_locked: number;
  is_active: number;
  created_at: string;
  updated_at: string;
}

const patchQrSchema = z.object({
  productName: z.string().trim().min(1).max(120).optional(),
  sku: z.string().trim().max(60).optional(),
  printBatch: z.string().trim().max(80).optional(),
  targetUrl: z.string().trim().optional(),
  fallbackUrl: z.string().trim().nullable().optional(),
  slug: z.string().trim().optional(),
  isLocked: z.boolean().optional(),
  isActive: z.boolean().optional(),
  changeNote: z.string().trim().max(200).optional().default(""),
});

function canAccessQr(user: { role: string; department: string }, qr: QrRow): boolean {
  return user.role === "admin" || qr.department === user.department;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const qrId = Number(id);
  if (!Number.isInteger(qrId)) {
    return NextResponse.json({ error: "Invalid QR ID." }, { status: 400 });
  }

  const db = getDb();
  const qr = db.prepare("SELECT * FROM qr_codes WHERE id = ?").get(qrId) as QrRow | undefined;
  if (!qr) return NextResponse.json({ error: "QR code not found." }, { status: 404 });
  if (!canAccessQr(user, qr)) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const history = db
    .prepare("SELECT * FROM qr_history WHERE qr_id = ? ORDER BY id DESC LIMIT 50")
    .all(qrId);

  const dailyStats = db
    .prepare("SELECT scan_date, scan_count FROM qr_daily_stats WHERE qr_id = ? ORDER BY scan_date DESC LIMIT 30")
    .all(qrId);

  return NextResponse.json({ qr, history, dailyStats });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const qrId = Number(id);
  if (!Number.isInteger(qrId)) {
    return NextResponse.json({ error: "Invalid QR ID." }, { status: 400 });
  }

  const db = getDb();
  const existing = db.prepare("SELECT * FROM qr_codes WHERE id = ?").get(qrId) as QrRow | undefined;
  if (!existing) return NextResponse.json({ error: "QR code not found." }, { status: 404 });
  if (!canAccessQr(user, existing)) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const body = await request.json().catch(() => null);
  const parsed = patchQrSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update payload." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  let nextSlug = existing.slug;
  if (data.slug !== undefined) {
    const normalized = normalizeSlug(data.slug);
    if (normalized !== existing.slug) {
      if (existing.is_locked === 1) {
        return NextResponse.json(
          { error: "This QR is locked as Printed. Its permanent /q/ slug cannot be changed—only its destination URL." },
          { status: 409 }
        );
      }
      if (!isValidSlug(normalized)) {
        return NextResponse.json(
          { error: "Slug must be 3–32 lowercase letters, numbers, hyphens, or underscores." },
          { status: 400 }
        );
      }
      const conflict = db
        .prepare("SELECT id FROM qr_codes WHERE slug = ? AND id != ?")
        .get(normalized, qrId);
      if (conflict) {
        return NextResponse.json({ error: `Slug "/q/${normalized}" is already in use.` }, { status: 409 });
      }
      nextSlug = normalized;
    }
  }

  let nextTargetUrl = existing.target_url;
  if (data.targetUrl !== undefined) {
    const check = validateHttpUrl(data.targetUrl);
    if (!check.ok) return NextResponse.json({ error: check.error }, { status: 400 });
    nextTargetUrl = check.url;
  }

  let nextFallbackUrl = existing.fallback_url;
  if (data.fallbackUrl !== undefined) {
    if (!data.fallbackUrl) {
      nextFallbackUrl = null;
    } else {
      const check = validateHttpUrl(data.fallbackUrl);
      if (!check.ok) return NextResponse.json({ error: `Fallback URL: ${check.error}` }, { status: 400 });
      nextFallbackUrl = check.url;
    }
  }

  const nextLocked =
    data.isLocked !== undefined ? (data.isLocked ? 1 : 0) : existing.is_locked;

  const nextActive = data.isActive !== undefined ? (data.isActive ? 1 : 0) : existing.is_active;

  db.prepare(`
    UPDATE qr_codes
    SET slug = ?,
        sku = ?,
        product_name = ?,
        print_batch = ?,
        target_url = ?,
        fallback_url = ?,
        is_locked = ?,
        is_active = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    nextSlug,
    data.sku ?? existing.sku,
    data.productName ?? existing.product_name,
    data.printBatch ?? existing.print_batch,
    nextTargetUrl,
    nextFallbackUrl,
    nextLocked,
    nextActive,
    qrId
  );

  // Record audit trail whenever destination URL changes
  if (nextTargetUrl !== existing.target_url) {
    db.prepare(`
      INSERT INTO qr_history (qr_id, old_url, new_url, changed_by, note)
      VALUES (?, ?, ?, ?, ?)
    `).run(qrId, existing.target_url, nextTargetUrl, user.username, data.changeNote || "");
  }

  invalidateRedirectCache(existing.slug);
  invalidateRedirectCache(nextSlug);

  const updated = db
    .prepare(`
      SELECT
        q.*,
        u.username AS created_by_username,
        COALESCE((SELECT SUM(s.scan_count) FROM qr_daily_stats s WHERE s.qr_id = q.id), 0) AS total_scans,
        (SELECT COUNT(*) FROM qr_history h WHERE h.qr_id = q.id) AS history_count
      FROM qr_codes q
      LEFT JOIN users u ON u.id = q.created_by
      WHERE q.id = ?
    `)
    .get(qrId);

  return NextResponse.json({ qr: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const qrId = Number(id);
  if (!Number.isInteger(qrId)) {
    return NextResponse.json({ error: "Invalid QR ID." }, { status: 400 });
  }

  const db = getDb();
  const existing = db.prepare("SELECT * FROM qr_codes WHERE id = ?").get(qrId) as QrRow | undefined;
  if (!existing) return NextResponse.json({ error: "QR code not found." }, { status: 404 });
  if (!canAccessQr(user, existing)) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  if (existing.is_locked === 1) {
    return NextResponse.json(
      { error: "Printed QR codes are locked and cannot be deleted. Pause it or update its destination URL instead." },
      { status: 409 }
    );
  }

  db.prepare("DELETE FROM qr_codes WHERE id = ?").run(qrId);
  invalidateRedirectCache(existing.slug);

  return NextResponse.json({ ok: true });
}
