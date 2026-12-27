"use client";

import { useMemo, useRef, useState } from "react";
import { Check, Download, RefreshCw, Upload, X } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { TRANSLATIONS } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import {
  downloadPngFile,
  downloadSvgFile,
  generateQrSvg,
} from "@/lib/qr-generator";
import type {
  CornerShape,
  DotShape,
  ExportFormat,
  LogoPreset,
  QrPayloadResult,
} from "@/lib/qr-schema";
import { useQrStore } from "@/store/use-qr-store";

interface QrPreviewPanelProps {
  validation: QrPayloadResult;
}

const LOGO_PRESET_IDS: Exclude<LogoPreset, "custom">[] = [
  "none",
  "scan",
  "link",
  "whatsapp",
  "wifi",
];

const DOT_SHAPE_IDS: DotShape[] = ["square", "rounded", "dots", "classy"];

const CORNER_SHAPE_IDS: CornerShape[] = ["square", "rounded", "dot"];

const FG_SWATCHES = [
  "#191A1E",
  "#FF458D",
  "#348DCF",
  "#20A04E",
  "#7C3AED",
  "#CB001F",
];

const FORMATS: { id: ExportFormat; label: string }[] = [
  { id: "png", label: "PNG" },
  { id: "svg", label: "SVG" },
];

export function QrPreviewPanel({ validation }: QrPreviewPanelProps) {
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadedFormat, setDownloadedFormat] = useState<ExportFormat | null>(
    null
  );
  const [isSpinning, setIsSpinning] = useState(false);

  const locale = useQrStore((s) => s.locale);
  const activeTab = useQrStore((s) => s.activeTab);
  const logoPreset = useQrStore((s) => s.logoPreset);
  const customLogoDataUrl = useQrStore((s) => s.customLogoDataUrl);
  const dotShape = useQrStore((s) => s.dotShape);
  const cornerShape = useQrStore((s) => s.cornerShape);
  const fgColor = useQrStore((s) => s.fgColor);
  const bgColor = useQrStore((s) => s.bgColor);
  const exportFormat = useQrStore((s) => s.exportFormat);
  const exportSize = useQrStore((s) => s.exportSize);
  const regenerateNonce = useQrStore((s) => s.regenerateNonce);

  const setLogoPreset = useQrStore((s) => s.setLogoPreset);
  const setCustomLogoDataUrl = useQrStore((s) => s.setCustomLogoDataUrl);
  const setDotShape = useQrStore((s) => s.setDotShape);
  const setCornerShape = useQrStore((s) => s.setCornerShape);
  const setFgColor = useQrStore((s) => s.setFgColor);
  const setBgColor = useQrStore((s) => s.setBgColor);
  const setExportFormat = useQrStore((s) => s.setExportFormat);
  const triggerRegenerate = useQrStore((s) => s.triggerRegenerate);

  const t = TRANSLATIONS[locale];

  const bgSwatches = [
    { label: t.preview.bgWhite, value: "#FFFFFF" },
    { label: t.preview.bgNone, value: "transparent" },
    { label: t.preview.bgSoftPink, value: "#FFF5F9" },
  ];

  const svgMarkup = useMemo(
    () =>
      generateQrSvg({
        payload: validation.valid ? validation.payload : "",
        dotShape,
        cornerShape,
        fgColor,
        bgColor,
        logoPreset,
        customLogoDataUrl,
        size: 512,
        margin: 2,
      }),
    [
      validation.valid,
      validation.payload,
      dotShape,
      cornerShape,
      fgColor,
      bgColor,
      logoPreset,
      customLogoDataUrl,
    ]
  );

  function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCustomLogoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  async function handleDownload(e: React.MouseEvent<HTMLButtonElement>) {
    // Only allow explicit user-initiated clicks; never auto-download
    if (!e.isTrusted || !validation.valid || isDownloading) return;

    setIsDownloading(true);
    try {
      const exportSvg = generateQrSvg({
        payload: validation.payload,
        dotShape,
        cornerShape,
        fgColor,
        bgColor,
        logoPreset,
        customLogoDataUrl,
        size: exportSize,
        margin: 2,
      });

      const fileName = `tscoQr-${activeTab}`;

      if (exportFormat === "svg") {
        downloadSvgFile(exportSvg, fileName);
      } else {
        await downloadPngFile(exportSvg, fileName, exportSize);
      }

      setDownloadedFormat(exportFormat);
      setTimeout(() => setDownloadedFormat(null), 1800);
    } finally {
      setIsDownloading(false);
    }
  }

  function handleRegenerate() {
    setIsSpinning(true);
    triggerRegenerate();
    setTimeout(() => setIsSpinning(false), 500);
  }

  return (
    <div className="w-full lg:w-[316px] shrink-0 rounded-[14.56px] border border-[#E3E5E7]/90 bg-[#F9FAFB] p-5 flex flex-col justify-between gap-4">
      {/* QR Preview Well with TSCO Hot-Pink Scanner Brackets */}
      <div className="flex flex-col items-center">
        <div
          key={regenerateNonce}
          className="relative size-44 rounded-[18.72px] border border-[#E3E5E7] bg-white p-3.5 flex items-center justify-center overflow-hidden shadow-xs"
        >
          {/* TSCO hot-pink scanner brackets */}
          <span className="pointer-events-none absolute top-2.5 left-2.5 size-3 border-t-2 border-l-2 border-[#FF458D]/75 rounded-tl-sm" />
          <span className="pointer-events-none absolute top-2.5 right-2.5 size-3 border-t-2 border-r-2 border-[#FF458D]/75 rounded-tr-sm" />
          <span className="pointer-events-none absolute bottom-2.5 left-2.5 size-3 border-b-2 border-l-2 border-[#FF458D]/75 rounded-bl-sm" />
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 size-3 border-b-2 border-r-2 border-[#FF458D]/75 rounded-br-sm" />

          {/* Live SVG QR Code */}
          <div
            aria-label="Live QR code preview"
            className="relative z-10 size-full [&>svg]:size-full [&>svg]:rounded-md"
            dangerouslySetInnerHTML={{ __html: svgMarkup }}
          />

          {/* Decorative hot-pink scanline overlay (preview only, not exported) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 overflow-hidden rounded-lg z-20"
          >
            <div className="animate-scanline w-full h-14 bg-gradient-to-b from-[#FF458D]/25 via-[#FF458D]/8 to-transparent border-t-2 border-[#FF458D]/80" />
          </div>
        </div>
      </div>

      {/* Customization Accordions: Logo, Shape, Color */}
      <Accordion type="single" collapsible className="space-y-2">
        <AccordionItem value="logo">
          <AccordionTrigger>{t.preview.logo}</AccordionTrigger>
          <AccordionContent className="space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {LOGO_PRESET_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLogoPreset(id)}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer",
                    logoPreset === id
                      ? "border-[#FF458D] bg-[#FF458D]/[0.07] text-[#FF458D]"
                      : "border-[#E3E5E7] bg-[#F4F5F6]/50 text-[#55585F] hover:text-[#191A1E]"
                  )}
                >
                  {t.preview.logoPresets[id]}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-0.5">
              <input
                id="qr-logo-upload"
                name="logo"
                ref={logoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/svg+xml,image/webp"
                className="hidden"
                onChange={handleLogoUpload}
              />
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md border border-dashed border-[#E3E5E7] bg-[#F9FAFB] py-1.5 text-[11px] font-semibold text-[#313337] hover:border-[#FF458D]/50 hover:text-[#FF458D] transition-colors cursor-pointer"
              >
                <Upload className="size-3 text-[#FF458D]" />
                {customLogoDataUrl
                  ? t.preview.replaceLogo
                  : t.preview.uploadCustomLogo}
              </button>
              {customLogoDataUrl && (
                <button
                  type="button"
                  aria-label="Clear custom logo"
                  onClick={() => setCustomLogoDataUrl(null)}
                  className="p-1.5 rounded-md border border-[#E3E5E7] text-[#55585F] hover:text-[#CB001F] cursor-pointer"
                >
                  <X className="size-3" />
                </button>
              )}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="shape">
          <AccordionTrigger>{t.preview.shape}</AccordionTrigger>
          <AccordionContent className="space-y-3">
            <div className="space-y-1.5">
              <span className="text-[11px] font-medium text-[#55585F]">
                {t.preview.dotsPattern}
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {DOT_SHAPE_IDS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setDotShape(id)}
                    className={cn(
                      "px-2.5 py-1.5 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer",
                      dotShape === id
                        ? "border-[#FF458D] bg-[#FF458D]/[0.07] text-[#FF458D]"
                        : "border-[#E3E5E7] bg-[#F4F5F6]/50 text-[#55585F] hover:text-[#191A1E]"
                    )}
                  >
                    {t.preview.dotShapes[id]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] font-medium text-[#55585F]">
                {t.preview.cornerEyes}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {CORNER_SHAPE_IDS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCornerShape(id)}
                    className={cn(
                      "px-2 py-1.5 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer",
                      cornerShape === id
                        ? "border-[#FF458D] bg-[#FF458D]/[0.07] text-[#FF458D]"
                        : "border-[#E3E5E7] bg-[#F4F5F6]/50 text-[#55585F] hover:text-[#191A1E]"
                    )}
                  >
                    {t.preview.cornerShapes[id]}
                  </button>
                ))}
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="color">
          <AccordionTrigger>{t.preview.color}</AccordionTrigger>
          <AccordionContent className="space-y-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-[#55585F]">
                  {t.preview.foreground}
                </span>
                <span
                  dir="ltr"
                  className="text-[10px] font-mono text-[#55585F] uppercase"
                >
                  {fgColor}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {FG_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Set foreground color ${hex}`}
                    onClick={() => setFgColor(hex)}
                    style={{ backgroundColor: hex }}
                    className={cn(
                      "size-6 rounded-full border transition-transform cursor-pointer",
                      fgColor.toLowerCase() === hex.toLowerCase()
                        ? "border-[#FF458D] scale-110 ring-2 ring-[#FF458D]/30"
                        : "border-[#E3E5E7] hover:scale-105"
                    )}
                  />
                ))}
                <label className="relative size-6 rounded-full border border-[#E3E5E7] overflow-hidden cursor-pointer flex items-center justify-center bg-gradient-to-tr from-[#FF458D] via-sky-400 to-amber-300">
                  <input
                    id="qr-fg-color"
                    name="fgColor"
                    type="color"
                    aria-label="Custom foreground color"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    className="opacity-0 absolute inset-0 cursor-pointer"
                  />
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] font-medium text-[#55585F]">
                {t.preview.background}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {bgSwatches.map((swatch) => (
                  <button
                    key={swatch.value}
                    type="button"
                    onClick={() => setBgColor(swatch.value)}
                    className={cn(
                      "px-2 py-1.5 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer",
                      bgColor === swatch.value
                        ? "border-[#FF458D] bg-[#FF458D]/[0.07] text-[#FF458D]"
                        : "border-[#E3E5E7] bg-[#F4F5F6]/50 text-[#55585F] hover:text-[#191A1E]"
                    )}
                  >
                    {swatch.label}
                  </button>
                ))}
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* Export Format Segmented Control (PNG / SVG) */}
      <div className="flex justify-center pt-1">
        <div
          role="group"
          aria-label="Export format"
          dir="ltr"
          className="inline-grid grid-cols-2 rounded-[10.4px] border border-[#E3E5E7] bg-[#F4F5F6] p-0.5 w-44"
        >
          {FORMATS.map((fmt) => {
            const active = exportFormat === fmt.id;
            return (
              <button
                key={fmt.id}
                type="button"
                onClick={() => setExportFormat(fmt.id)}
                className={cn(
                  "py-1.5 text-[11px] font-bold tracking-wide rounded-[8px] transition-all cursor-pointer",
                  active
                    ? "bg-white text-[#FF458D] shadow-2xs ring-1 ring-[#E3E5E7]/70"
                    : "text-[#55585F] hover:text-[#191A1E]"
                )}
              >
                {fmt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Buttons: Download QR (only enabled when valid input exists) & Regenerate */}
      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <Button
          type="button"
          onClick={handleDownload}
          disabled={!validation.valid || isDownloading}
          className="h-11 rounded-[10.4px] bg-[#FF458D] hover:bg-[#FF458D]/85 text-white font-bold text-xs shadow-sm"
        >
          {downloadedFormat ? (
            <>
              <Check className="size-3.5" />
              {t.preview.saved} ({downloadedFormat.toUpperCase()})
            </>
          ) : (
            <>
              <Download className="size-3.5" />
              {t.preview.downloadQr}
            </>
          )}
        </Button>

        <Button
          type="button"
          variant="secondary"
          onClick={handleRegenerate}
          className="h-11 rounded-[10.4px] border border-[#E3E5E7] bg-white hover:bg-[#F4F5F6] text-[#313337] text-xs font-semibold"
        >
          <RefreshCw
            className={cn(
              "size-3.5 text-[#FF458D] transition-transform duration-500",
              isSpinning && "rotate-180"
            )}
          />
          {t.preview.regenerate}
        </Button>
      </div>
    </div>
  );
}
