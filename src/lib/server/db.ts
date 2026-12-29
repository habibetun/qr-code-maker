import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

export interface CachedRedirect {
  id: number;
  slug: string;
  targetUrl: string;
  fallbackUrl: string | null;
  isActive: boolean;
}

const globalForDb = globalThis as unknown as {
  __tscoQrDb?: DatabaseSync;
  __tscoRedirectCache?: Map<string, CachedRedirect>;
};

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(keyHex, "hex");
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;

    CREATE TABLE IF NOT EXISTS users (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      username      TEXT UNIQUE NOT NULL,
      display_name  TEXT NOT NULL,
      department    TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role          TEXT NOT NULL CHECK (role IN ('admin', 'department')),
      is_active     INTEGER NOT NULL DEFAULT 1,
      created_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

    CREATE TABLE IF NOT EXISTS qr_codes (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      slug            TEXT UNIQUE NOT NULL,
      sku             TEXT NOT NULL DEFAULT '',
      product_name    TEXT NOT NULL,
      print_batch     TEXT NOT NULL DEFAULT '',
      target_url      TEXT NOT NULL,
      fallback_url    TEXT,
      department      TEXT NOT NULL,
      created_by      INTEGER NOT NULL REFERENCES users(id),
      is_locked       INTEGER NOT NULL DEFAULT 0,
      is_active       INTEGER NOT NULL DEFAULT 1,
      created_at      TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at      TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_qr_codes_dept ON qr_codes(department);
    CREATE INDEX IF NOT EXISTS idx_qr_codes_sku ON qr_codes(sku);

    CREATE TABLE IF NOT EXISTS qr_history (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      qr_id       INTEGER NOT NULL REFERENCES qr_codes(id) ON DELETE CASCADE,
      old_url     TEXT NOT NULL,
      new_url     TEXT NOT NULL,
      changed_by  TEXT NOT NULL,
      note        TEXT NOT NULL DEFAULT '',
      changed_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_qr_history_qr ON qr_history(qr_id, changed_at DESC);

    CREATE TABLE IF NOT EXISTS qr_daily_stats (
      qr_id       INTEGER NOT NULL REFERENCES qr_codes(id) ON DELETE CASCADE,
      scan_date   TEXT NOT NULL,
      scan_count  INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (qr_id, scan_date)
    );
  `);

  // Seed default accounts once if the database has zero users
  const countRow = db.prepare("SELECT COUNT(*) as cnt FROM users").get() as { cnt: number };
  if (countRow.cnt === 0) {
    const adminPass = process.env.ADMIN_INITIAL_PASSWORD || "Admin@1234";
    const deptPass = process.env.DEPT_INITIAL_PASSWORD || "Tsco@1234";

    const insert = db.prepare(`
      INSERT INTO users (username, display_name, department, password_hash, role, is_active)
      VALUES (?, ?, ?, ?, ?, 1)
    `);

    insert.run("admin", "System Administrator", "admin", hashPassword(adminPass), "admin");
    insert.run("dp-marketing", "Marketing Department", "dp-marketing", hashPassword(deptPass), "department");
    insert.run("dp-b2b", "B2B Department", "dp-b2b", hashPassword(deptPass), "department");
  }
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__tscoQrDb) {
    const dbPath = path.resolve(process.cwd(), process.env.QR_DB_PATH || "data/qr.db");
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    const db = new DatabaseSync(dbPath);
    initSchema(db);
    globalForDb.__tscoQrDb = db;
  }
  return globalForDb.__tscoQrDb;
}

export function getRedirectCache(): Map<string, CachedRedirect> {
  if (!globalForDb.__tscoRedirectCache) {
    globalForDb.__tscoRedirectCache = new Map();
  }
  return globalForDb.__tscoRedirectCache;
}

export function invalidateRedirectCache(slug?: string): void {
  const cache = getRedirectCache();
  if (slug) {
    cache.delete(slug.toLowerCase());
  } else {
    cache.clear();
  }
}

export function lookupRedirect(slug: string): CachedRedirect | null {
  const key = slug.toLowerCase();
  const cache = getRedirectCache();
  const cached = cache.get(key);
  if (cached) return cached;

  const db = getDb();
  const row = db
    .prepare(
      "SELECT id, slug, target_url, fallback_url, is_active FROM qr_codes WHERE slug = ?"
    )
    .get(key) as
    | {
        id: number;
        slug: string;
        target_url: string;
        fallback_url: string | null;
        is_active: number;
      }
    | undefined;

  if (!row) return null;

  const entry: CachedRedirect = {
    id: row.id,
    slug: row.slug,
    targetUrl: row.target_url,
    fallbackUrl: row.fallback_url,
    isActive: row.is_active === 1,
  };
  cache.set(key, entry);
  return entry;
}

export function recordDailyScan(qrId: number): void {
  const today = new Date().toISOString().slice(0, 10);
  const db = getDb();
  db.prepare(`
    INSERT INTO qr_daily_stats (qr_id, scan_date, scan_count)
    VALUES (?, ?, 1)
    ON CONFLICT(qr_id, scan_date) DO UPDATE SET scan_count = scan_count + 1
  `).run(qrId, today);
}
