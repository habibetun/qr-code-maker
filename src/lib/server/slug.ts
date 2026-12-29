import crypto from "node:crypto";

// Ambiguity-free alphabet (no 0/o, 1/l/i) for crisp, readable short URLs on product boxes
const SLUG_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

export const SLUG_REGEX = /^[a-z0-9][a-z0-9_-]{2,31}$/;

export function generateShortSlug(length = 6): string {
  const bytes = crypto.randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += SLUG_ALPHABET[bytes[i] % SLUG_ALPHABET.length];
  }
  return out;
}

export function normalizeSlug(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidSlug(slug: string): boolean {
  return SLUG_REGEX.test(slug);
}

export function validateHttpUrl(raw: string): { ok: true; url: string } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: "URL is required." };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { ok: false, error: "Only http:// and https:// URLs are allowed." };
    }
    return { ok: true, url: parsed.toString() };
  } catch {
    return { ok: false, error: "Please enter a valid full URL including https://." };
  }
}
