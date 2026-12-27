"use client";

import { useRef } from "react";
import { AlertCircle, CheckCircle2, FileUp, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { QrPayloadResult } from "@/lib/qr-schema";
import { useQrStore } from "@/store/use-qr-store";

interface QrInputPanelProps {
  validation: QrPayloadResult;
}

export function QrInputPanel({ validation }: QrInputPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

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
      // Also allow immediate use as center logo if small enough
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
    <div className="relative flex-1 flex flex-col justify-between min-h-[380px] lg:min-h-[470px] px-4 sm:px-8 py-6 rounded-xl">
      {/* Organic emerald blurred ring aura matching the reference design */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="animate-aura relative w-72 h-72 sm:w-88 sm:h-88">
          <div className="absolute inset-4 rounded-full border-[36px] border-[#6ee7a0]/30 blur-[34px]" />
          <div className="absolute top-6 right-4 w-44 h-44 rounded-full bg-[#74e8a4]/25 blur-[48px]" />
          <div className="absolute bottom-8 left-6 w-48 h-40 rounded-full bg-[#3ba367]/25 blur-[46px]" />
          <div className="absolute inset-20 rounded-full bg-[#060807]/85 blur-[22px]" />
        </div>
      </div>

      {/* Top spacer for vertical centering on URL tab */}
      <div className="relative z-10 flex items-center justify-between min-h-6">
        {hasUserInput && validation.valid && (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#74e8a4]">
            <CheckCircle2 className="size-3.5" />
            Ready to scan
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
              aria-label="Website URL"
              value={url.url}
              onChange={(e) => setUrl({ url: e.target.value })}
              placeholder="Enter your website URL here..."
              className="w-full bg-transparent text-xl sm:text-[24px] font-medium tracking-tight text-white placeholder:text-white/90 outline-none border-b border-transparent focus:border-[#74e8a4]/40 pb-1 transition-colors"
            />
            <p className="text-xs text-white/65">
              Your QR Code will be generated automatically
            </p>
          </div>
        )}

        {activeTab === "text" && (
          <div className="space-y-3 max-w-md">
            <h2 className="text-xl font-medium text-white">Plain Text</h2>
            <div className="space-y-1.5">
              <Label htmlFor="qr-text">Message</Label>
              <Textarea
                id="qr-text"
                rows={4}
                placeholder="Type any message, note, or code..."
                value={text.text}
                onChange={(e) => setText({ text: e.target.value })}
              />
            </div>
            <p className="text-xs text-white/55">
              Your QR Code will be generated automatically
            </p>
          </div>
        )}

        {activeTab === "whatsapp" && (
          <div className="space-y-3.5 max-w-md">
            <h2 className="text-xl font-medium text-white">WhatsApp Chat</h2>
            <div className="space-y-1.5">
              <Label htmlFor="wa-phone">Phone Number (with country code)</Label>
              <Input
                id="wa-phone"
                placeholder="+1 555 123 4567"
                value={whatsapp.phone}
                onChange={(e) => setWhatsapp({ phone: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="wa-message">Pre-filled Message (optional)</Label>
              <Textarea
                id="wa-message"
                rows={3}
                placeholder="Hi! I scanned your QR code..."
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
            <h2 className="text-xl font-medium text-white">
              {activeTab === "pdf"
                ? "PDF Document"
                : activeTab === "images"
                  ? "Image Link"
                  : "Video Link"}
            </h2>
            <div className="space-y-1.5">
              <Label htmlFor="media-url">
                Public {activeTab === "pdf" ? "PDF" : activeTab === "images" ? "Image" : "Video"} URL
              </Label>
              <Input
                id="media-url"
                type="url"
                placeholder={
                  activeTab === "pdf"
                    ? "https://example.com/brochure.pdf"
                    : activeTab === "images"
                      ? "https://example.com/photo.jpg"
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
            <p className="text-xs text-white/55">
              Paste any hosted link so scanners can open your file on any device.
            </p>
          </div>
        )}

        {activeTab === "wifi" && (
          <div className="space-y-3.5 max-w-md">
            <h2 className="text-xl font-medium text-white">WiFi Network</h2>
            <div className="space-y-1.5">
              <Label htmlFor="wifi-ssid">Network Name (SSID)</Label>
              <Input
                id="wifi-ssid"
                placeholder="Studio_5G"
                value={wifi.ssid}
                onChange={(e) => setWifi({ ssid: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="wifi-pass">Password</Label>
                <Input
                  id="wifi-pass"
                  type="text"
                  placeholder="••••••••"
                  disabled={wifi.encryption === "nopass"}
                  value={wifi.password}
                  onChange={(e) => setWifi({ password: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="wifi-enc">Security</Label>
                <select
                  id="wifi-enc"
                  value={wifi.encryption}
                  onChange={(e) =>
                    setWifi({
                      encryption: e.target.value as "WPA" | "WEP" | "nopass",
                    })
                  }
                  className="flex h-10 w-full rounded-lg border border-white/10 bg-[#141716] px-3 text-sm text-foreground outline-none focus-visible:border-[#74e8a4]/50"
                >
                  <option value="WPA">WPA / WPA2</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">None (Open)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {activeTab === "vcard" && (
          <div className="space-y-3 max-w-md">
            <h2 className="text-xl font-medium text-white">vCard Contact</h2>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label htmlFor="vc-first">First Name</Label>
                <Input
                  id="vc-first"
                  placeholder="Alex"
                  value={vcard.firstName}
                  onChange={(e) => setVcard({ firstName: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="vc-last">Last Name</Label>
                <Input
                  id="vc-last"
                  placeholder="Morgan"
                  value={vcard.lastName}
                  onChange={(e) => setVcard({ lastName: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label htmlFor="vc-phone">Phone</Label>
                <Input
                  id="vc-phone"
                  placeholder="+1 555 234 5678"
                  value={vcard.phone}
                  onChange={(e) => setVcard({ phone: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="vc-email">Email</Label>
                <Input
                  id="vc-email"
                  type="email"
                  placeholder="alex@company.com"
                  value={vcard.email}
                  onChange={(e) => setVcard({ email: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label htmlFor="vc-company">Company</Label>
                <Input
                  id="vc-company"
                  placeholder="QuickScan Inc."
                  value={vcard.company}
                  onChange={(e) => setVcard({ company: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="vc-web">Website</Label>
                <Input
                  id="vc-web"
                  placeholder="quickscan.app"
                  value={vcard.website}
                  onChange={(e) => setVcard({ website: e.target.value })}
                />
              </div>
            </div>
          </div>
        )}

        {/* Zod Validation Feedback */}
        {hasUserInput && !validation.valid && validation.error && (
          <p className="mt-3 flex items-center gap-1.5 text-xs text-amber-300/90">
            <AlertCircle className="size-3.5 shrink-0" />
            {validation.error}
          </p>
        )}
      </div>

      {/* Bottom File Upload Trigger matching reference image */}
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
          className="group inline-flex items-center gap-2 text-xs text-white/80 hover:text-white transition-colors cursor-pointer"
        >
          <FileUp className="size-4 text-[#74e8a4] transition-transform group-hover:-translate-y-0.5" />
          <span className="font-medium">Upload any file</span>
          <span className="text-white/45">(.jpg, .pdf, .mp4)</span>
        </button>

        {uploadedFile && (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#74e8a4]/25 bg-[#74e8a4]/10 px-2.5 py-1 text-[11px] text-[#74e8a4]">
            <span className="max-w-[160px] truncate">{uploadedFile.name}</span>
            <button
              type="button"
              aria-label="Remove uploaded file"
              onClick={() => setUploadedFile(null)}
              className="hover:text-white cursor-pointer"
            >
              <X className="size-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
