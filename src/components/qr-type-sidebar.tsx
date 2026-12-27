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
import { cn } from "@/lib/utils";
import type { QrTab } from "@/lib/qr-schema";
import { useQrStore } from "@/store/use-qr-store";

interface TabItem {
  id: QrTab;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const TABS: TabItem[] = [
  { id: "url", label: "URL", icon: Link2 },
  { id: "text", label: "Text", icon: AlignLeft },
  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
  { id: "pdf", label: "PDF", icon: FileText },
  { id: "images", label: "Images", icon: ImageIcon },
  { id: "wifi", label: "WIFI", icon: Wifi },
  { id: "videos", label: "Videos", icon: PlaySquare },
  { id: "vcard", label: "vCard", icon: Contact },
];

export function QrTypeSidebar() {
  const activeTab = useQrStore((s) => s.activeTab);
  const setActiveTab = useQrStore((s) => s.setActiveTab);

  return (
    <aside
      aria-label="QR code content types"
      className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0 lg:w-44 shrink-0"
    >
      {TABS.map(({ id, label, icon: Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl border text-xs font-medium transition-all shrink-0 lg:w-full cursor-pointer",
              isActive
                ? "border-white/25 bg-white/[0.08] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                : "border-white/[0.05] bg-white/[0.025] text-white/45 hover:text-white/80 hover:bg-white/[0.05] hover:border-white/10"
            )}
          >
            <Icon
              className={cn(
                "size-4 shrink-0 transition-colors",
                isActive ? "text-white" : "text-white/45"
              )}
            />
            <span>{label}</span>
          </button>
        );
      })}
    </aside>
  );
}
