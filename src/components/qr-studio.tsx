"use client";

import { useMemo } from "react";
import { QrInputPanel } from "@/components/qr-input-panel";
import { QrPreviewPanel } from "@/components/qr-preview-panel";
import { QrTypeSidebar } from "@/components/qr-type-sidebar";
import { buildQrPayload } from "@/lib/qr-schema";
import { useQrStore } from "@/store/use-qr-store";

export function QrStudio() {
  const activeTab = useQrStore((s) => s.activeTab);
  const url = useQrStore((s) => s.url);
  const text = useQrStore((s) => s.text);
  const whatsapp = useQrStore((s) => s.whatsapp);
  const pdf = useQrStore((s) => s.pdf);
  const images = useQrStore((s) => s.images);
  const wifi = useQrStore((s) => s.wifi);
  const videos = useQrStore((s) => s.videos);
  const vcard = useQrStore((s) => s.vcard);

  const validation = useMemo(
    () =>
      buildQrPayload(activeTab, {
        url,
        text,
        whatsapp,
        pdf,
        images,
        wifi,
        videos,
        vcard,
      }),
    [activeTab, url, text, whatsapp, pdf, images, wifi, videos, vcard]
  );

  return (
    <section
      id="studio"
      className="relative w-full max-w-6xl mx-auto px-4 sm:px-6 pb-16"
    >
      {/* Subtle outer emerald glow behind the studio container */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-6 -inset-y-4 rounded-[36px] bg-[radial-gradient(ellipse_at_center,rgba(116,232,164,0.14)_0%,rgba(116,232,164,0.03)_50%,transparent_75%)] blur-2xl"
      />

      <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0D0C]/95 p-4 sm:p-5 shadow-2xl flex flex-col lg:flex-row gap-4 lg:gap-5">
        <QrTypeSidebar />
        <QrInputPanel validation={validation} />
        <QrPreviewPanel validation={validation} />
      </div>
    </section>
  );
}
