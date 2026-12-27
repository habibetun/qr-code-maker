"use client";

import { useEffect } from "react";
import { Globe } from "lucide-react";
import { QrStudio } from "@/components/qr-studio";
import { TRANSLATIONS, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useQrStore } from "@/store/use-qr-store";

const LOCALES: { code: Locale; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "fa", label: "فارسی" },
];

export function TscoQrApp() {
  const locale = useQrStore((s) => s.locale);
  const setLocale = useQrStore((s) => s.setLocale);
  const t = TRANSLATIONS[locale];

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = t.dir;
  }, [locale, t.dir]);

  return (
    <div
      dir={t.dir}
      className={cn(
        "relative min-h-screen flex flex-col bg-[#FDFDFE] overflow-hidden",
        locale === "fa" && "[font-family:var(--font-vazirmatn),var(--font-inter),sans-serif]"
      )}
    >
      {/* Subtle TSCO hot-pink radial wash at top of canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,69,141,0.06),transparent_48%)]"
      />

      <main className="relative z-10 flex-1 flex flex-col items-center pt-6 sm:pt-10">
        {/* Compact floating language switcher (no header bar) */}
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 flex justify-end mb-2">
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center gap-1 rounded-full border border-[#E3E5E7] bg-white/90 p-1 shadow-2xs backdrop-blur-sm"
          >
            <Globe className="size-3.5 text-[#FF458D] ms-2 me-1" />
            {LOCALES.map((item) => {
              const active = locale === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLocale(item.code)}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer",
                    active
                      ? "bg-[#FF458D] text-white shadow-2xs"
                      : "text-[#55585F] hover:text-[#191A1E] hover:bg-[#F4F5F6]"
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Hero */}
        <section className="text-center max-w-2xl mx-auto px-6 pt-2 pb-8 sm:pt-4 sm:pb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FF458D]/25 bg-[#FF458D]/[0.04] px-3.5 py-1 text-xs font-semibold text-[#FF458D] mb-4">
            <span className="size-1.5 rounded-full bg-[#FF458D]" />
            {t.heroBadge}
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-[42px] font-black tracking-tight leading-[1.28] text-[#191A1E]">
            <span className="text-[#FF458D]">{t.heroTitleBrand}</span>
            {t.heroTitleLine1Rest}
            <br />
            {t.heroTitleLine2Start}
            <span className="text-[#FF458D]">{t.heroTitleLine2Highlight}</span>
            {t.heroTitleLine2End}
          </h1>

          <p className="mt-3.5 text-sm leading-relaxed text-[#55585F]">
            {t.heroSubtitle}
          </p>
        </section>

        {/* Main Interactive QR Generator Studio */}
        <QrStudio />
      </main>
    </div>
  );
}
