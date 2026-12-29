import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/server/auth";
import { getDb, hashPassword } from "@/lib/server/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const createUserSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9][a-z0-9._-]{2,31}$/, "Username must be 3–32 lowercase letters, numbers, dots, underscores, or hyphens (e.g. dp-marketing)."),
  displayName: z.string().trim().min(2, "Display name is required").max(80),
  department: z.string().trim().min(2, "Department is required").max(60),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
  role: z.enum(["admin", "department"]).default("department"),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });

  const db = getDb();
  const rows = db
    .prepare(`
      SELECT
        u.id,
        u.username,
        u.display_name,
        u.department,
        u.role,
        u.is_active,
        u.created_at,
        (SELECT COUNT(*) FROM qr_codes q WHERE q.department = u.department) AS qr_count
      FROM users u
      ORDER BY u.role ASC, u.username ASC
    `)
    .all();

  return NextResponse.json({ users: rows });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });

  const body = await request.json().catch(() => null);
  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid account fields." },
      { status: 400 }
    );
  }

  const { username, displayName, department, password, role } = parsed.data;
  const db = getDb();

  const existing = db.prepare("SELECT id FROM users WHERE LOWER(username) = ?").get(username);
  if (existing) {
    return NextResponse.json({ error: `Account "${username}" already exists.` }, { status: 409 });
  }

  const result = db
    .prepare(`
      INSERT INTO users (username, display_name, department, password_hash, role, is_active)
      VALUES (?, ?, ?, ?, ?, 1)
    `)
    .run(username, displayName, department, hashPassword(password), role);

  const created = db
    .prepare("SELECT id, username, display_name, department, role, is_active, created_at FROM users WHERE id = ?")
    .get(Number(result.lastInsertRowid));

  return NextResponse.json({ user: created }, { status: 201 });
}
