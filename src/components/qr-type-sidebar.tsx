"use client";

import type { ComponentType } from "react";
import {
  AlignLeft,
  Contact,
  FileText,
  Image as ImageIcon,
  Link2,
  MessageCircle,
  PlaySquare,
  Wifi,
} from "lucide-react";
import { TRANSLATIONS } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { QrTab } from "@/lib/qr-schema";
import { useQrStore } from "@/store/use-qr-store";

interface TabItem {
  id: QrTab;
  icon: ComponentType<{ className?: string }>;
}

const TABS: TabItem[] = [
  { id: "url", icon: Link2 },
  { id: "text", icon: AlignLeft },
  { id: "whatsapp", icon: MessageCircle },
  { id: "pdf", icon: FileText },
  { id: "images", icon: ImageIcon },
  { id: "wifi", icon: Wifi },
  { id: "videos", icon: PlaySquare },
  { id: "vcard", icon: Contact },
];

export function QrTypeSidebar() {
  const locale = useQrStore((s) => s.locale);
  const activeTab = useQrStore((s) => s.activeTab);
  const setActiveTab = useQrStore((s) => s.setActiveTab);
  const t = TRANSLATIONS[locale];

  return (
    <aside
      aria-label="QR code content types"
      className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0 lg:w-44 shrink-0"
    >
      {TABS.map(({ id, icon: Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={cn(
              "flex items-center gap-3 px-3.5 py-2.5 rounded-[10.4px] border text-xs font-semibold transition-all shrink-0 lg:w-full cursor-pointer",
              isActive
                ? "border-[#FF458D] bg-[#FF458D]/[0.05] text-[#FF458D] shadow-2xs"
                : "border-[#E3E5E7]/80 bg-[#F9FAFB] text-[#55585F] hover:text-[#191A1E] hover:bg-[#F4F5F6] hover:border-[#E3E5E7]"
            )}
          >
            <Icon
              className={cn(
                "size-4 shrink-0 transition-colors",
                isActive ? "text-[#FF458D]" : "text-[#55585F]"
              )}
            />
            <span>{t.tabs[id]}</span>
          </button>
        );
      })}
    </aside>
  );
}
