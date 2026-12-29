import { NextResponse } from "next/server";
import { z } from "zod";
import { createSession } from "@/lib/server/auth";
import { getDb, verifyPassword } from "@/lib/server/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const loginSchema = z.object({
  username: z.string().trim().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials" },
        { status: 400 }
      );
    }

    const username = parsed.data.username.toLowerCase();
    const db = getDb();
    const user = db
      .prepare(
        "SELECT id, username, display_name, department, password_hash, role, is_active FROM users WHERE LOWER(username) = ?"
      )
      .get(username) as
      | {
          id: number;
          username: string;
          display_name: string;
          department: string;
          password_hash: string;
          role: "admin" | "department";
          is_active: number;
        }
      | undefined;

    if (!user || !verifyPassword(parsed.data.password, user.password_hash)) {
      return NextResponse.json({ error: "Invalid username or password." }, { status: 401 });
    }

    if (user.is_active !== 1) {
      return NextResponse.json(
        { error: "This department account has been disabled by an administrator." },
        { status: 403 }
      );
    }

    const isHttps =
      request.headers.get("x-forwarded-proto") === "https" ||
      request.url.startsWith("https://");
    await createSession(user.id, isHttps);

    return NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        displayName: user.display_name,
        department: user.department,
        role: user.role,
      },
    });
  } catch {
    return NextResponse.json({ error: "Unable to process login request." }, { status: 500 });
  }
}
