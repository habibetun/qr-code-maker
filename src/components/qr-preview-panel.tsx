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

const LOGO_PRESETS: { id: LogoPreset; label: string }[] = [
  { id: "none", label: "None" },
  { id: "scan", label: "Scan" },
  { id: "link", label: "Link" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "wifi", label: "WiFi" },
];

const DOT_SHAPES: { id: DotShape; label: string }[] = [
  { id: "square", label: "Square" },
  { id: "rounded", label: "Rounded" },
  { id: "dots", label: "Dots" },
  { id: "classy", label: "Classy" },
];

const CORNER_SHAPES: { id: CornerShape; label: string }[] = [
  { id: "square", label: "Square" },
  { id: "rounded", label: "Rounded" },
  { id: "dot", label: "Circle" },
];

const FG_SWATCHES = [
  "#FFFFFF",
  "#0B0D0C",
  "#74E8A4",
  "#38BDF8",
  "#A78BFA",
  "#F472B6",
];

const BG_SWATCHES = [
  { label: "None", value: "transparent" },
  { label: "Dark", value: "#111312" },
  { label: "White", value: "#FFFFFF" },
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

  async function handleDownload() {
    setIsDownloading(true);
    try {
      const exportSvg = generateQrSvg({
        payload: validation.valid ? validation.payload : "",
        dotShape,
        cornerShape,
        fgColor,
        bgColor,
        logoPreset,
        customLogoDataUrl,
        size: exportSize,
        margin: 2,
      });

      const fileName = `quickscan-${activeTab}-qr`;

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
    <div className="w-full lg:w-[310px] shrink-0 rounded-xl border border-white/[0.07] bg-[#141715]/95 p-5 flex flex-col justify-between gap-4">
      {/* QR Preview Card with Scanner Corners & Animated Green Scan Beam */}
      <div className="flex flex-col items-center">
        <div
          key={regenerateNonce}
          className="relative size-44 rounded-2xl border border-white/10 bg-[#1B1E1C] p-3.5 flex items-center justify-center overflow-hidden shadow-inner"
        >
          {/* Subtle mint-green scanner brackets */}
          <span className="pointer-events-none absolute top-2.5 left-2.5 size-3 border-t-2 border-l-2 border-[#74e8a4]/70 rounded-tl-sm" />
          <span className="pointer-events-none absolute top-2.5 right-2.5 size-3 border-t-2 border-r-2 border-[#74e8a4]/70 rounded-tr-sm" />
          <span className="pointer-events-none absolute bottom-2.5 left-2.5 size-3 border-b-2 border-l-2 border-[#74e8a4]/70 rounded-bl-sm" />
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 size-3 border-b-2 border-r-2 border-[#74e8a4]/70 rounded-br-sm" />

          {/* Live SVG QR Code */}
          <div
            aria-label="Live QR code preview"
            className="relative z-10 size-full [&>svg]:size-full [&>svg]:rounded-md"
            dangerouslySetInnerHTML={{ __html: svgMarkup }}
          />

          {/* Decorative mint scanline overlay (preview only, not exported) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 overflow-hidden rounded-lg z-20"
          >
            <div className="animate-scanline w-full h-14 bg-gradient-to-b from-[#74e8a4]/45 via-[#74e8a4]/15 to-transparent border-t-2 border-[#74e8a4]/90" />
          </div>
        </div>
      </div>

      {/* Customization Accordions: Logo, Shape, Color */}
      <Accordion type="single" collapsible className="space-y-2">
        <AccordionItem value="logo">
          <AccordionTrigger>Logo</AccordionTrigger>
          <AccordionContent className="space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {LOGO_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setLogoPreset(preset.id)}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-[11px] border transition-colors cursor-pointer",
                    logoPreset === preset.id
                      ? "border-[#74e8a4]/60 bg-[#74e8a4]/15 text-[#74e8a4]"
                      : "border-white/10 bg-white/[0.03] text-white/65 hover:text-white"
                  )}
                >
                  {preset.label}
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
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md border border-dashed border-white/15 bg-white/[0.02] py-1.5 text-[11px] text-white/75 hover:border-[#74e8a4]/50 hover:text-white transition-colors cursor-pointer"
              >
                <Upload className="size-3 text-[#74e8a4]" />
                {customLogoDataUrl ? "Replace Logo" : "Upload Custom Logo"}
              </button>
              {customLogoDataUrl && (
                <button
                  type="button"
                  aria-label="Clear custom logo"
                  onClick={() => setCustomLogoDataUrl(null)}
                  className="p-1.5 rounded-md border border-white/10 text-white/60 hover:text-white cursor-pointer"
                >
                  <X className="size-3" />
                </button>
              )}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="shape">
          <AccordionTrigger>Shape</AccordionTrigger>
          <AccordionContent className="space-y-3">
            <div className="space-y-1.5">
              <span className="text-[11px] text-white/50">Dots Pattern</span>
              <div className="grid grid-cols-2 gap-1.5">
                {DOT_SHAPES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setDotShape(s.id)}
                    className={cn(
                      "px-2.5 py-1.5 rounded-md text-[11px] border transition-colors cursor-pointer",
                      dotShape === s.id
                        ? "border-[#74e8a4]/60 bg-[#74e8a4]/15 text-[#74e8a4]"
                        : "border-white/10 bg-white/[0.03] text-white/65 hover:text-white"
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] text-white/50">Corner Eyes</span>
              <div className="grid grid-cols-3 gap-1.5">
                {CORNER_SHAPES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCornerShape(c.id)}
                    className={cn(
                      "px-2 py-1.5 rounded-md text-[11px] border transition-colors cursor-pointer",
                      cornerShape === c.id
                        ? "border-[#74e8a4]/60 bg-[#74e8a4]/15 text-[#74e8a4]"
                        : "border-white/10 bg-white/[0.03] text-white/65 hover:text-white"
                    )}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="color">
          <AccordionTrigger>Color</AccordionTrigger>
          <AccordionContent className="space-y-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-white/50">Foreground</span>
                <span className="text-[10px] font-mono text-white/45 uppercase">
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
                        ? "border-[#74e8a4] scale-110 ring-2 ring-[#74e8a4]/40"
                        : "border-white/20 hover:scale-105"
                    )}
                  />
                ))}
                <label className="relative size-6 rounded-full border border-white/25 overflow-hidden cursor-pointer flex items-center justify-center bg-gradient-to-tr from-[#74e8a4] via-sky-400 to-fuchsia-400">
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
              <span className="text-[11px] text-white/50">Background</span>
              <div className="grid grid-cols-3 gap-1.5">
                {BG_SWATCHES.map((swatch) => (
                  <button
                    key={swatch.value}
                    type="button"
                    onClick={() => setBgColor(swatch.value)}
                    className={cn(
                      "px-2 py-1.5 rounded-md text-[11px] border transition-colors cursor-pointer",
                      bgColor === swatch.value
                        ? "border-[#74e8a4]/60 bg-[#74e8a4]/15 text-[#74e8a4]"
                        : "border-white/10 bg-white/[0.03] text-white/65 hover:text-white"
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
          className="inline-grid grid-cols-2 rounded-lg border border-white/[0.08] bg-white/[0.025] p-0.5 w-44"
        >
          {FORMATS.map((fmt) => {
            const active = exportFormat === fmt.id;
            return (
              <button
                key={fmt.id}
                type="button"
                onClick={() => setExportFormat(fmt.id)}
                className={cn(
                  "py-1.5 text-[11px] font-semibold tracking-wide rounded-md transition-all cursor-pointer",
                  active
                    ? "bg-white/[0.12] text-white shadow-xs"
                    : "text-white/45 hover:text-white/80"
                )}
              >
                {fmt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Buttons: Download QR & Regenerate */}
      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <Button
          type="button"
          onClick={handleDownload}
          disabled={isDownloading}
          className="h-10 rounded-full bg-[#74e8a4] hover:bg-[#60df95] text-[#07130c] font-semibold text-xs shadow-[0_0_24px_-4px_rgba(116,232,164,0.5)]"
        >
          {downloadedFormat ? (
            <>
              <Check className="size-3.5" />
              Saved {downloadedFormat.toUpperCase()}
            </>
          ) : (
            <>
              <Download className="size-3.5" />
              Download QR
            </>
          )}
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={handleRegenerate}
          className="h-10 rounded-full border-[#74e8a4]/35 hover:border-[#74e8a4]/70 hover:bg-[#74e8a4]/10 text-white/90 text-xs font-medium"
        >
          <RefreshCw
            className={cn(
              "size-3.5 transition-transform duration-500",
              isSpinning && "rotate-180"
            )}
          />
          Regenerate
        </Button>
      </div>
    </div>
  );
}
