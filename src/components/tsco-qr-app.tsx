"use client";

import { useEffect, useState } from "react";
import { Box, Globe, LogOut, Palette, Shield, User as UserIcon } from "lucide-react";
import { AccountsManager } from "@/components/accounts-manager";
import { DynamicQrManager, type ManagedQr } from "@/components/dynamic-qr-manager";
import { QrStudio } from "@/components/qr-studio";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TRANSLATIONS, type Locale } from "@/lib/i18n";
import type { AuthUser } from "@/lib/server/auth";
import { useQrStore } from "@/store/use-qr-store";

const LOCALES: { code: Locale; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "fa", label: "فارسی" },
];

type WorkspaceView = "dynamic" | "studio" | "accounts";

export function TscoQrApp({ initialUser }: { initialUser: AuthUser }) {
  const locale = useQrStore((s) => s.locale);
  const setLocale = useQrStore((s) => s.setLocale);
  const setActiveTab = useQrStore((s) => s.setActiveTab);
  const setUrl = useQrStore((s) => s.setUrl);
  const t = TRANSLATIONS[locale];

  const [view, setView] = useState<WorkspaceView>("dynamic");
  const [studioLinkedQr, setStudioLinkedQr] = useState<{
    qr: ManagedQr;
    shortUrl: string;
  } | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("tsco_qr_locale");
      if (saved === "en" || saved === "fa") {
        setLocale(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, [setLocale]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = t.dir;
  }, [locale, t.dir]);

  function handleOpenInStudio(qr: ManagedQr, shortUrl: string) {
    setActiveTab("url");
    setUrl({ url: shortUrl });
    setStudioLinkedQr({ qr, shortUrl });
    setView("studio");
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.reload();
  }

  return (
    <div
      dir={t.dir}
      className="relative min-h-screen flex flex-col bg-background overflow-x-hidden font-sans"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,69,141,0.06),transparent_48%)]"
      />

      <main className="relative z-10 flex-1 flex flex-col items-center pt-6 md:pt-8 gap-6">
        {/* Top Navigation + User Session Bar (8-pt rhythm) */}
        <header className="w-full max-w-6xl mx-auto px-4 md:px-6 flex flex-wrap items-center justify-between gap-4">
          <Tabs
            dir={t.dir}
            value={view}
            onValueChange={(v) => setView(v as WorkspaceView)}
          >
            <TabsList className="h-10 rounded-full border bg-card p-1 gap-1 shadow-2xs">
              <TabsTrigger
                value="dynamic"
                className="h-8 rounded-full px-4 gap-2 text-xs font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground cursor-pointer"
              >
                <Box className="size-4" />
                {t.nav.dynamicBoxQrs}
              </TabsTrigger>
              <TabsTrigger
                value="studio"
                className="h-8 rounded-full px-4 gap-2 text-xs font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground cursor-pointer"
              >
                <Palette className="size-4" />
                {t.nav.qrStudio}
              </TabsTrigger>
              {initialUser.role === "admin" && (
                <TabsTrigger
                  value="accounts"
                  className="h-8 rounded-full px-4 gap-2 text-xs font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground cursor-pointer"
                >
                  <Shield className="size-4" />
                  {t.nav.accounts}
                </TabsTrigger>
              )}
            </TabsList>
          </Tabs>

          <div className="flex flex-wrap items-center gap-2">
            {/* Signed-in Department Pill */}
            <Badge
              variant="outline"
              className="h-10 gap-2 rounded-full bg-card px-4 text-xs font-semibold"
            >
              <UserIcon className="size-4 text-primary" />
              <span dir="ltr">{initialUser.username}</span>
              <Badge variant="secondary" className="rounded-full px-2 py-0.5 text-[11px] font-bold">
                {initialUser.role === "admin" ? t.nav.roleAdmin : t.nav.roleDepartment}
              </Badge>
            </Badge>

            {/* Language switcher */}
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex h-10 items-center gap-1 rounded-full border bg-card p-1 shadow-2xs"
            >
              <Globe className="size-4 text-primary ms-2 me-1" />
              {LOCALES.map((item) => {
                const active = locale === item.code;
                return (
                  <Button
                    key={item.code}
                    type="button"
                    size="sm"
                    variant={active ? "default" : "ghost"}
                    onClick={() => setLocale(item.code)}
                    className="h-8 rounded-full px-3 text-xs font-semibold cursor-pointer"
                  >
                    {item.label}
                  </Button>
                );
              })}
            </div>

            {/* Sign out */}
            <Button
              type="button"
              variant="outline"
              onClick={() => void handleLogout()}
              className="h-10 rounded-full px-4 gap-2 text-xs font-semibold text-muted-foreground hover:text-destructive hover:border-destructive/30 cursor-pointer"
            >
              <LogOut className="size-4" />
              {t.nav.signOut}
            </Button>
          </div>
        </header>

        {/* Compact Hero (8-pt spacing) */}
        <section className="text-center max-w-2xl mx-auto px-4 md:px-6 flex flex-col items-center gap-2">
          <Badge
            variant="outline"
            className="gap-2 rounded-full border-primary/25 bg-primary/5 px-4 py-1 text-xs font-semibold text-primary"
          >
            <span className="size-2 rounded-full bg-primary" />
            {view === "dynamic"
              ? t.nav.dynamicBadge
              : view === "accounts"
                ? t.nav.accountsBadge
                : t.heroBadge}
          </Badge>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight leading-[1.3] text-foreground">
            {view === "dynamic" ? (
              <>
                <span className="text-primary">{t.nav.dynamicTitleHighlight}</span>
                {t.nav.dynamicTitleRest}
              </>
            ) : view === "accounts" ? (
              <>
                <span className="text-primary">{t.nav.accountsTitleHighlight}</span>
                {t.nav.accountsTitleRest}
              </>
            ) : (
              <>
                <span className="text-primary">{t.heroTitleBrand}</span>
                {t.heroTitleLine1Rest}
                <br />
                {t.heroTitleLine2Start}
                <span className="text-primary">{t.heroTitleLine2Highlight}</span>
                {t.heroTitleLine2End}
              </>
            )}
          </h1>

          <p className="text-sm leading-6 text-muted-foreground">
            {view === "dynamic"
              ? t.nav.dynamicSubtitle
              : view === "accounts"
                ? t.nav.accountsSubtitle
                : t.heroSubtitle}
          </p>
        </section>

        {/* Active View */}
        {view === "dynamic" && (
          <DynamicQrManager user={initialUser} onOpenInStudio={handleOpenInStudio} />
        )}

        {view === "studio" && (
          <div className="w-full flex flex-col gap-4">
            {studioLinkedQr && (
              <div className="w-full max-w-6xl mx-auto px-4 md:px-6">
                <Alert className="border-primary/30 bg-primary/5 px-4 py-3">
                  <AlertDescription className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-bold text-foreground">
                        {t.nav.studioBannerPrefix} {studioLinkedQr.qr.product_name}
                      </span>{" "}
                      <span className="text-muted-foreground">
                        {t.nav.studioBannerMiddle}{" "}
                        <code
                          dir="ltr"
                          className="inline-block rounded bg-card px-2 py-0.5 text-primary font-semibold"
                        >
                          {studioLinkedQr.shortUrl}
                        </code>
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setStudioLinkedQr(null)}
                      className="h-8 px-3 text-xs font-semibold cursor-pointer"
                    >
                      {t.nav.detach}
                    </Button>
                  </AlertDescription>
                </Alert>
              </div>
            )}
            <QrStudio />
          </div>
        )}

        {view === "accounts" && initialUser.role === "admin" && (
          <AccountsManager currentUserId={initialUser.id} />
        )}
      </main>
    </div>
  );
}
