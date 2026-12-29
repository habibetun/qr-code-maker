import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/server/auth";
import { getDb, hashPassword } from "@/lib/server/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const updateUserSchema = z.object({
  displayName: z.string().trim().min(2).max(80).optional(),
  department: z.string().trim().min(2).max(60).optional(),
  isActive: z.boolean().optional(),
  newPassword: z.string().min(6).max(128).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const current = await getCurrentUser();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (current.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });

  const { id } = await context.params;
  const targetId = Number(id);
  if (!Number.isInteger(targetId)) {
    return NextResponse.json({ error: "Invalid user ID." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsed = updateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update payload." },
      { status: 400 }
    );
  }

  if (targetId === current.id && parsed.data.isActive === false) {
    return NextResponse.json({ error: "You cannot disable your own active admin account." }, { status: 400 });
  }

  const db = getDb();
  const existing = db.prepare("SELECT * FROM users WHERE id = ?").get(targetId) as
    | { id: number; display_name: string; department: string; is_active: number }
    | undefined;
  if (!existing) {
    return NextResponse.json({ error: "Account not found." }, { status: 404 });
  }

  const nextDisplay = parsed.data.displayName ?? existing.display_name;
  const nextDept = parsed.data.department ?? existing.department;
  const nextActive = parsed.data.isActive !== undefined ? (parsed.data.isActive ? 1 : 0) : existing.is_active;

  db.prepare("UPDATE users SET display_name = ?, department = ?, is_active = ? WHERE id = ?").run(
    nextDisplay,
    nextDept,
    nextActive,
    targetId
  );

  if (parsed.data.newPassword) {
    db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
      hashPassword(parsed.data.newPassword),
      targetId
    );
    // Revoke existing sessions on password reset
    db.prepare("DELETE FROM sessions WHERE user_id = ?").run(targetId);
  } else if (nextActive === 0) {
    db.prepare("DELETE FROM sessions WHERE user_id = ?").run(targetId);
  }

  const updated = db
    .prepare("SELECT id, username, display_name, department, role, is_active, created_at FROM users WHERE id = ?")
    .get(targetId);

  return NextResponse.json({ user: updated });
}
