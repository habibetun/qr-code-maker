import { NextResponse } from "next/server";
import { lookupRedirect, recordDailyScan } from "@/lib/server/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_FALLBACK = process.env.DEFAULT_FALLBACK_URL || "https://tsco.ir";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const entry = lookupRedirect(slug);

  if (entry && entry.isActive) {
    try {
      recordDailyScan(entry.id);
    } catch {
      // Never block a customer scan redirect if stats write fails
    }

    const res = NextResponse.redirect(entry.targetUrl, 302);
    res.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
    res.headers.set("X-Robots-Tag", "noindex");
    return res;
  }

  const fallback = entry?.fallbackUrl || DEFAULT_FALLBACK;
  const res = NextResponse.redirect(fallback, 302);
  res.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
  res.headers.set("X-Robots-Tag", "noindex");
  return res;
}
