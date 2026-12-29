import { create } from "zustand";
import type { Locale } from "@/lib/i18n";
import type {
  CornerShape,
  DotShape,
  ExportFormat,
  LogoPreset,
  MediaUrlData,
  QrTab,
  TextData,
  UrlData,
  VcardData,
  WhatsappData,
  WifiData,
} from "@/lib/qr-schema";

export interface UploadedFileInfo {
  name: string;
  size: number;
  type: string;
}

interface QrState {
  locale: Locale;
  activeTab: QrTab;
  url: UrlData;
  text: TextData;
  whatsapp: WhatsappData;
  pdf: MediaUrlData;
  images: MediaUrlData;
  wifi: WifiData;
  videos: MediaUrlData;
  vcard: VcardData;

  uploadedFile: UploadedFileInfo | null;

  // Customization
  logoPreset: LogoPreset;
  customLogoDataUrl: string | null;
  dotShape: DotShape;
  cornerShape: CornerShape;
  fgColor: string;
  bgColor: string;
  exportFormat: ExportFormat;
  exportSize: number;
  regenerateNonce: number;

  // Actions
  setLocale: (locale: Locale) => void;
  setActiveTab: (tab: QrTab) => void;
  setUrl: (patch: Partial<UrlData>) => void;
  setText: (patch: Partial<TextData>) => void;
  setWhatsapp: (patch: Partial<WhatsappData>) => void;
  setMedia: (tab: "pdf" | "images" | "videos", patch: Partial<MediaUrlData>) => void;
  setWifi: (patch: Partial<WifiData>) => void;
  setVcard: (patch: Partial<VcardData>) => void;
  setUploadedFile: (file: UploadedFileInfo | null) => void;

  setLogoPreset: (preset: LogoPreset) => void;
  setCustomLogoDataUrl: (dataUrl: string | null) => void;
  setDotShape: (shape: DotShape) => void;
  setCornerShape: (shape: CornerShape) => void;
  setFgColor: (color: string) => void;
  setBgColor: (color: string) => void;
  setExportFormat: (format: ExportFormat) => void;
  setExportSize: (size: number) => void;
  triggerRegenerate: () => void;
}

export const useQrStore = create<QrState>((set) => ({
  locale: "en",
  activeTab: "url",
  url: { url: "" },
  text: { text: "" },
  whatsapp: { phone: "", message: "" },
  pdf: { url: "", title: "" },
  images: { url: "", title: "" },
  wifi: { ssid: "", password: "", encryption: "WPA", hidden: false },
  videos: { url: "", title: "" },
  vcard: {
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    company: "",
    website: "",
  },

  uploadedFile: null,

  logoPreset: "none",
  customLogoDataUrl: null,
  dotShape: "rounded",
  cornerShape: "rounded",
  fgColor: "#191A1E",
  bgColor: "#FFFFFF",
  exportFormat: "png",
  exportSize: 1024,
  regenerateNonce: 0,

  setLocale: (locale) => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem("tsco_qr_locale", locale);
      } catch {
        // Ignore storage errors in private mode
      }
    }
    set({ locale });
  },
  setActiveTab: (activeTab) => set({ activeTab }),
  setUrl: (patch) => set((state) => ({ url: { ...state.url, ...patch } })),
  setText: (patch) => set((state) => ({ text: { ...state.text, ...patch } })),
  setWhatsapp: (patch) =>
    set((state) => ({ whatsapp: { ...state.whatsapp, ...patch } })),
  setMedia: (tab, patch) =>
    set((state) => ({ [tab]: { ...state[tab], ...patch } })),
  setWifi: (patch) => set((state) => ({ wifi: { ...state.wifi, ...patch } })),
  setVcard: (patch) => set((state) => ({ vcard: { ...state.vcard, ...patch } })),
  setUploadedFile: (uploadedFile) => set({ uploadedFile }),

  setLogoPreset: (logoPreset) => set({ logoPreset }),
  setCustomLogoDataUrl: (customLogoDataUrl) =>
    set({
      customLogoDataUrl,
      logoPreset: customLogoDataUrl ? "custom" : "none",
    }),
  setDotShape: (dotShape) => set({ dotShape }),
  setCornerShape: (cornerShape) => set({ cornerShape }),
  setFgColor: (fgColor) => set({ fgColor }),
  setBgColor: (bgColor) => set({ bgColor }),
  setExportFormat: (exportFormat) => set({ exportFormat }),
  setExportSize: (exportSize) => set({ exportSize }),
  triggerRegenerate: () =>
    set((state) => ({ regenerateNonce: state.regenerateNonce + 1 })),
}));
