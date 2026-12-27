"use client";

import { useRef } from "react";
import { AlertCircle, CheckCircle2, FileUp, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { TRANSLATIONS } from "@/lib/i18n";
import type { QrPayloadResult } from "@/lib/qr-schema";
import { useQrStore } from "@/store/use-qr-store";

interface QrInputPanelProps {
  validation: QrPayloadResult;
}

export function QrInputPanel({ validation }: QrInputPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const locale = useQrStore((s) => s.locale);
  const activeTab = useQrStore((s) => s.activeTab);
  const url = useQrStore((s) => s.url);
  const text = useQrStore((s) => s.text);
  const whatsapp = useQrStore((s) => s.whatsapp);
  const pdf = useQrStore((s) => s.pdf);
  const images = useQrStore((s) => s.images);
  const wifi = useQrStore((s) => s.wifi);
  const videos = useQrStore((s) => s.videos);
  const vcard = useQrStore((s) => s.vcard);
  const uploadedFile = useQrStore((s) => s.uploadedFile);

  const setActiveTab = useQrStore((s) => s.setActiveTab);
  const setUrl = useQrStore((s) => s.setUrl);
  const setText = useQrStore((s) => s.setText);
  const setWhatsapp = useQrStore((s) => s.setWhatsapp);
  const setMedia = useQrStore((s) => s.setMedia);
  const setWifi = useQrStore((s) => s.setWifi);
  const setVcard = useQrStore((s) => s.setVcard);
  const setUploadedFile = useQrStore((s) => s.setUploadedFile);
  const setCustomLogoDataUrl = useQrStore((s) => s.setCustomLogoDataUrl);

  const t = TRANSLATIONS[locale];

  const hasUserInput = (() => {
    switch (activeTab) {
      case "url":
        return url.url.trim().length > 0;
      case "text":
        return text.text.trim().length > 0;
      case "whatsapp":
        return whatsapp.phone.trim().length > 0;
      case "pdf":
        return pdf.url.trim().length > 0;
      case "images":
        return images.url.trim().length > 0;
      case "wifi":
        return wifi.ssid.trim().length > 0;
      case "videos":
        return videos.url.trim().length > 0;
      case "vcard":
        return vcard.firstName.trim().length > 0;
    }
  })();

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFile({
      name: file.name,
      size: file.size,
      type: file.type,
    });

    if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
      setActiveTab("pdf");
      setMedia("pdf", { title: file.name });
    } else if (file.type.startsWith("image/")) {
      setActiveTab("images");
      setMedia("images", { title: file.name });
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string" && file.size <= 512 * 1024) {
          setCustomLogoDataUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } else if (file.type.startsWith("video/")) {
      setActiveTab("videos");
      setMedia("videos", { title: file.name });
    }

    e.target.value = "";
  }

  return (
    <div className="relative flex-1 flex flex-col justify-between min-h-[380px] lg:min-h-[470px] px-4 sm:px-8 py-6 rounded-[14.56px]">
      {/* Whisper-soft TSCO hot-pink radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="animate-aura relative w-72 h-72 sm:w-88 sm:h-88">
          <div className="absolute inset-6 rounded-full border-[32px] border-[#FF458D]/[0.08] blur-[32px]" />
          <div className="absolute top-6 right-6 w-40 h-40 rounded-full bg-[#FF458D]/[0.06] blur-[44px]" />
          <div className="absolute bottom-8 left-6 w-44 h-36 rounded-full bg-[#FF458D]/[0.05] blur-[42px]" />
        </div>
      </div>

      {/* Top status badge */}
      <div className="relative z-10 flex items-center justify-between min-h-6">
        {hasUserInput && validation.valid && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#20A04E]/10 border border-[#20A04E]/25 px-2.5 py-0.5 text-[11px] font-semibold text-[#20A04E]">
            <CheckCircle2 className="size-3.5" />
            {t.readyToScan}
          </span>
        )}
      </div>

      {/* Main Dynamic Form Area */}
      <div className="relative z-10 my-auto py-4">
        {activeTab === "url" && (
          <div className="space-y-2.5">
            <input
              id="qr-url-input"
              name="url"
              type="url"
              dir="auto"
              aria-label={t.tabs.url}
              value={url.url}
              onChange={(e) => setUrl({ url: e.target.value })}
              placeholder={t.forms.urlPlaceholder}
              className="w-full bg-transparent text-xl sm:text-[24px] font-bold tracking-tight text-[#191A1E] placeholder:text-[#191A1E]/40 outline-none border-b-2 border-[#E3E5E7] focus:border-[#FF458D] pb-2 transition-colors"
            />
            <p className="text-xs text-[#55585F]">{t.autoGeneratedHint}</p>
          </div>
        )}

        {activeTab === "text" && (
          <div className="space-y-3 max-w-md">
            <h2 className="text-lg font-black tracking-tight text-[#191A1E]">
              {t.forms.textHeading}
            </h2>
            <div className="space-y-1.5">
              <Label htmlFor="qr-text">{t.forms.textLabel}</Label>
              <Textarea
                id="qr-text"
                rows={4}
                placeholder={t.forms.textPlaceholder}
                value={text.text}
                onChange={(e) => setText({ text: e.target.value })}
              />
            </div>
            <p className="text-xs text-[#55585F]">{t.autoGeneratedHint}</p>
          </div>
        )}

        {activeTab === "whatsapp" && (
          <div className="space-y-3.5 max-w-md">
            <h2 className="text-lg font-black tracking-tight text-[#191A1E]">
              {t.forms.whatsappHeading}
            </h2>
            <div className="space-y-1.5">
              <Label htmlFor="wa-phone">{t.forms.phoneLabel}</Label>
              <Input
                id="wa-phone"
                dir="ltr"
                placeholder={t.forms.phonePlaceholder}
                value={whatsapp.phone}
                onChange={(e) => setWhatsapp({ phone: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="wa-message">{t.forms.messageLabel}</Label>
              <Textarea
                id="wa-message"
                rows={3}
                placeholder={t.forms.messagePlaceholder}
                value={whatsapp.message}
                onChange={(e) => setWhatsapp({ message: e.target.value })}
              />
            </div>
          </div>
        )}

        {(activeTab === "pdf" ||
          activeTab === "images" ||
          activeTab === "videos") && (
          <div className="space-y-3.5 max-w-md">
            <h2 className="text-lg font-black tracking-tight text-[#191A1E]">
              {activeTab === "pdf"
                ? t.forms.pdfHeading
                : activeTab === "images"
                  ? t.forms.imagesHeading
                  : t.forms.videosHeading}
            </h2>
            <div className="space-y-1.5">
              <Label htmlFor="media-url">
                {activeTab === "pdf"
                  ? t.forms.pdfUrlLabel
                  : activeTab === "images"
                    ? t.forms.imagesUrlLabel
                    : t.forms.videosUrlLabel}
              </Label>
              <Input
                id="media-url"
                type="url"
                dir="ltr"
                placeholder={
                  activeTab === "pdf"
                    ? "https://b2g.tsco.ir/catalog.pdf"
                    : activeTab === "images"
                      ? "https://b2g.tsco.ir/banner.jpg"
                      : "https://youtube.com/watch?v=..."
                }
                value={
                  activeTab === "pdf"
                    ? pdf.url
                    : activeTab === "images"
                      ? images.url
                      : videos.url
                }
                onChange={(e) => setMedia(activeTab, { url: e.target.value })}
              />
            </div>
            <p className="text-xs text-[#55585F]">{t.forms.mediaHint}</p>
          </div>
        )}

        {activeTab === "wifi" && (
          <div className="space-y-3.5 max-w-md">
            <h2 className="text-lg font-black tracking-tight text-[#191A1E]">
              {t.forms.wifiHeading}
            </h2>
            <div className="space-y-1.5">
              <Label htmlFor="wifi-ssid">{t.forms.ssidLabel}</Label>
              <Input
                id="wifi-ssid"
                dir="ltr"
                placeholder="TSCO_Office_5G"
                value={wifi.ssid}
                onChange={(e) => setWifi({ ssid: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="wifi-pass">{t.forms.passwordLabel}</Label>
                <Input
                  id="wifi-pass"
                  type="text"
                  dir="ltr"
                  placeholder="••••••••"
                  disabled={wifi.encryption === "nopass"}
                  value={wifi.password}
                  onChange={(e) => setWifi({ password: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="wifi-enc">{t.forms.securityLabel}</Label>
                <select
                  id="wifi-enc"
                  value={wifi.encryption}
                  onChange={(e) =>
                    setWifi({
                      encryption: e.target.value as "WPA" | "WEP" | "nopass",
                    })
                  }
                  className="flex h-10 w-full rounded-[10.4px] border border-[#E3E5E7] bg-white px-3 text-sm text-[#191A1E] outline-none focus-visible:border-[#FF458D] focus-visible:ring-[3px] focus-visible:ring-[#FF458D]/15"
                >
                  <option value="WPA">{t.forms.securityWpa}</option>
                  <option value="WEP">{t.forms.securityWep}</option>
                  <option value="nopass">{t.forms.securityNone}</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {activeTab === "vcard" && (
          <div className="space-y-3 max-w-md">
            <h2 className="text-lg font-black tracking-tight text-[#191A1E]">
              {t.forms.vcardHeading}
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label htmlFor="vc-first">{t.forms.firstName}</Label>
                <Input
                  id="vc-first"
                  placeholder={locale === "fa" ? "سارا" : "Sara"}
                  value={vcard.firstName}
                  onChange={(e) => setVcard({ firstName: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="vc-last">{t.forms.lastName}</Label>
                <Input
                  id="vc-last"
                  placeholder={locale === "fa" ? "احمدی" : "Ahmadi"}
                  value={vcard.lastName}
                  onChange={(e) => setVcard({ lastName: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label htmlFor="vc-phone">{t.forms.phone}</Label>
                <Input
                  id="vc-phone"
                  dir="ltr"
                  placeholder="+98 21 1234 5678"
                  value={vcard.phone}
                  onChange={(e) => setVcard({ phone: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="vc-email">{t.forms.email}</Label>
                <Input
                  id="vc-email"
                  type="email"
                  dir="ltr"
                  placeholder="info@tsco.ir"
                  value={vcard.email}
                  onChange={(e) => setVcard({ email: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label htmlFor="vc-company">{t.forms.company}</Label>
                <Input
                  id="vc-company"
                  placeholder={locale === "fa" ? "تسکو" : "TSCO"}
                  value={vcard.company}
                  onChange={(e) => setVcard({ company: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="vc-web">{t.forms.website}</Label>
                <Input
                  id="vc-web"
                  dir="ltr"
                  placeholder="b2g.tsco.ir"
                  value={vcard.website}
                  onChange={(e) => setVcard({ website: e.target.value })}
                />
              </div>
            </div>
          </div>
        )}

        {/* Localized Zod Validation Feedback */}
        {hasUserInput && !validation.valid && validation.errorKey && (
          <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#CB001F]">
            <AlertCircle className="size-3.5 shrink-0" />
            {t.errors[validation.errorKey]}
          </p>
        )}
      </div>

      {/* Bottom File Upload Trigger */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pt-2">
        <input
          id="qr-file-upload"
          name="file"
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.svg,.pdf,.mp4"
          className="hidden"
          onChange={handleFileChange}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="group inline-flex items-center gap-2 rounded-[10.4px] border border-[#E3E5E7] bg-[#F4F5F6]/60 px-3 py-2 text-xs text-[#313337] hover:border-[#FF458D]/40 hover:bg-[#FF458D]/[0.04] transition-colors cursor-pointer"
        >
          <FileUp className="size-4 text-[#FF458D] transition-transform group-hover:-translate-y-0.5" />
          <span className="font-semibold">{t.uploadAnyFile}</span>
          <span className="text-[#55585F]" dir="ltr">
            {t.uploadHint}
          </span>
        </button>

        {uploadedFile && (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FF458D]/25 bg-[#FF458D]/[0.06] px-2.5 py-1 text-[11px] font-medium text-[#FF458D]">
            <span className="max-w-[160px] truncate">{uploadedFile.name}</span>
            <button
              type="button"
              aria-label="Remove uploaded file"
              onClick={() => setUploadedFile(null)}
              className="hover:text-[#191A1E] cursor-pointer"
            >
              <X className="size-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
