import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/server/auth";
import { getDb, invalidateRedirectCache } from "@/lib/server/db";
import { generateShortSlug, isValidSlug, normalizeSlug, validateHttpUrl } from "@/lib/server/slug";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const createQrSchema = z.object({
  productName: z.string().trim().min(1, "Product name is required").max(120),
  sku: z.string().trim().max(60).optional().default(""),
  printBatch: z.string().trim().max(80).optional().default(""),
  targetUrl: z.string().trim().min(1, "Destination URL is required"),
  fallbackUrl: z.string().trim().optional().default(""),
  slug: z.string().trim().optional().default(""),
  department: z.string().trim().optional(),
});

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const deptFilter = (searchParams.get("department") || "").trim();

  const db = getDb();
  const whereClauses: string[] = [];
  const params: (string | number)[] = [];

  if (user.role !== "admin") {
    whereClauses.push("q.department = ?");
    params.push(user.department);
  } else if (deptFilter && deptFilter !== "all") {
    whereClauses.push("q.department = ?");
    params.push(deptFilter);
  }

  if (q) {
    whereClauses.push(
      "(LOWER(q.product_name) LIKE ? OR LOWER(q.sku) LIKE ? OR LOWER(q.slug) LIKE ? OR LOWER(q.print_batch) LIKE ? OR LOWER(q.target_url) LIKE ?)"
    );
    const like = `%${q}%`;
    params.push(like, like, like, like, like);
  }

  const whereSql = whereClauses.length ? `WHERE ${whereClauses.join(" AND ")}` : "";

  const rows = db
    .prepare(`
      SELECT
        q.*,
        u.username AS created_by_username,
        COALESCE((SELECT SUM(s.scan_count) FROM qr_daily_stats s WHERE s.qr_id = q.id), 0) AS total_scans,
        (SELECT COUNT(*) FROM qr_history h WHERE h.qr_id = q.id) AS history_count
      FROM qr_codes q
      LEFT JOIN users u ON u.id = q.created_by
      ${whereSql}
      ORDER BY q.updated_at DESC, q.id DESC
    `)
    .all(...params);

  const departments =
    user.role === "admin"
      ? (db.prepare("SELECT DISTINCT department FROM users ORDER BY department ASC").all() as { department: string }[]).map(
          (r) => r.department
        )
      : [user.department];

  return NextResponse.json({ qrs: rows, departments });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = createQrSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid QR payload." },
      { status: 400 }
    );
  }

  const targetCheck = validateHttpUrl(parsed.data.targetUrl);
  if (!targetCheck.ok) {
    return NextResponse.json({ error: targetCheck.error }, { status: 400 });
  }

  let cleanFallback: string | null = null;
  if (parsed.data.fallbackUrl) {
    const fbCheck = validateHttpUrl(parsed.data.fallbackUrl);
    if (!fbCheck.ok) {
      return NextResponse.json({ error: `Fallback URL: ${fbCheck.error}` }, { status: 400 });
    }
    cleanFallback = fbCheck.url;
  }

  const db = getDb();
  let finalSlug = normalizeSlug(parsed.data.slug);
  if (finalSlug) {
    if (!isValidSlug(finalSlug)) {
      return NextResponse.json(
        { error: "Custom slug must be 3–32 lowercase letters, numbers, hyphens, or underscores." },
        { status: 400 }
      );
    }
    const exists = db.prepare("SELECT id FROM qr_codes WHERE slug = ?").get(finalSlug);
    if (exists) {
      return NextResponse.json({ error: `Slug "/q/${finalSlug}" is already in use.` }, { status: 409 });
    }
  } else {
    // Generate unique 6-char short slug
    for (let attempt = 0; attempt < 10; attempt++) {
      const candidate = generateShortSlug(6);
      const exists = db.prepare("SELECT id FROM qr_codes WHERE slug = ?").get(candidate);
      if (!exists) {
        finalSlug = candidate;
        break;
      }
    }
    if (!finalSlug) {
      return NextResponse.json({ error: "Could not allocate a unique slug. Please retry." }, { status: 500 });
    }
  }

  const assignedDepartment =
    user.role === "admin" && parsed.data.department ? parsed.data.department : user.department;

  const result = db
    .prepare(`
      INSERT INTO qr_codes (
        slug, sku, product_name, print_batch, target_url, fallback_url,
        department, created_by, is_locked, is_active
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 1)
    `)
    .run(
      finalSlug,
      parsed.data.sku,
      parsed.data.productName,
      parsed.data.printBatch,
      targetCheck.url,
      cleanFallback,
      assignedDepartment,
      user.id
    );

  invalidateRedirectCache(finalSlug);

  const created = db
    .prepare(`
      SELECT q.*, u.username AS created_by_username, 0 AS total_scans, 0 AS history_count
      FROM qr_codes q
      LEFT JOIN users u ON u.id = q.created_by
      WHERE q.id = ?
    `)
    .get(Number(result.lastInsertRowid));

  return NextResponse.json({ qr: created }, { status: 201 });
}
