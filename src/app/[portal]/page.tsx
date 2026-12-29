import crypto from "node:crypto";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LoginGate } from "@/components/login-gate";
import { TscoQrApp } from "@/components/tsco-qr-app";
import { getCurrentUser } from "@/lib/server/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "tscoQr Manager",
  robots: {
    index: false,
    follow: false,
  },
};

const DEFAULT_PORTAL_SLUG = "tsco-qr-console-8f3k";

function matchesPortalSlug(input: string): boolean {
  const expected = (process.env.ADMIN_PORTAL_SLUG || DEFAULT_PORTAL_SLUG).trim();
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export default async function SecretPortalPage(context: {
  params: Promise<{ portal: string }>;
}) {
  const { portal } = await context.params;
  if (!matchesPortalSlug(portal)) {
    notFound();
  }

  const user = await getCurrentUser();
  if (!user) {
    return <LoginGate />;
  }

  return <TscoQrApp initialUser={user} />;
}
