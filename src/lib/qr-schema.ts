import { z } from "zod";
import type { TranslationDictionary } from "@/lib/i18n";

export const qrTabSchema = z.enum([
  "url",
  "text",
  "whatsapp",
  "pdf",
  "images",
  "wifi",
  "videos",
  "vcard",
]);

export type QrTab = z.infer<typeof qrTabSchema>;

export const exportFormatSchema = z.enum(["png", "svg"]);
export type ExportFormat = z.infer<typeof exportFormatSchema>;

export const dotShapeSchema = z.enum(["square", "rounded", "dots", "classy"]);
export type DotShape = z.infer<typeof dotShapeSchema>;

export const cornerShapeSchema = z.enum(["square", "rounded", "dot"]);
export type CornerShape = z.infer<typeof cornerShapeSchema>;

export const logoPresetSchema = z.enum([
  "none",
  "scan",
  "link",
  "whatsapp",
  "wifi",
  "custom",
]);
export type LogoPreset = z.infer<typeof logoPresetSchema>;

export const urlDataSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, "urlRequired")
    .refine(
      (val) => {
        const candidate = /^https?:\/\//i.test(val) ? val : `https://${val}`;
        try {
          const parsed = new URL(candidate);
          return parsed.hostname.includes(".");
        } catch {
          return false;
        }
      },
      { message: "urlInvalid" }
    ),
});

export const textDataSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "textRequired")
    .max(2000, "textTooLong"),
});

export const whatsappDataSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(6, "phoneRequired")
    .regex(/^[+\d\s()-]+$/, "phoneInvalid"),
  message: z.string().max(500, "messageTooLong").default(""),
});

export const mediaUrlSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, "mediaUrlRequired")
    .refine(
      (val) => {
        if (val.startsWith("data:")) return true;
        const candidate = /^https?:\/\//i.test(val) ? val : `https://${val}`;
        try {
          const parsed = new URL(candidate);
          return parsed.hostname.includes(".");
        } catch {
          return false;
        }
      },
      { message: "mediaUrlInvalid" }
    ),
  title: z.string().max(120).default(""),
});

export const wifiDataSchema = z.object({
  ssid: z.string().trim().min(1, "ssidRequired"),
  password: z.string().default(""),
  encryption: z.enum(["WPA", "WEP", "nopass"]).default("WPA"),
  hidden: z.boolean().default(false),
});

export const vcardDataSchema = z.object({
  firstName: z.string().trim().min(1, "firstNameRequired"),
  lastName: z.string().trim().default(""),
  phone: z.string().trim().default(""),
  email: z
    .string()
    .trim()
    .refine((val) => val === "" || z.string().email().safeParse(val).success, {
      message: "emailInvalid",
    })
    .default(""),
  company: z.string().trim().default(""),
  website: z.string().trim().default(""),
});

export const qrStyleSchema = z.object({
  dotShape: dotShapeSchema,
  cornerShape: cornerShapeSchema,
  fgColor: z.string().regex(/^#([0-9a-fA-F]{6})$/, "Invalid hex color"),
  bgColor: z.union([
    z.literal("transparent"),
    z.string().regex(/^#([0-9a-fA-F]{6})$/, "Invalid hex color"),
  ]),
  logoPreset: logoPresetSchema,
  customLogoDataUrl: z.string().nullable(),
  exportFormat: exportFormatSchema,
  exportSize: z.number().int().min(256).max(2048),
});

export type UrlData = z.infer<typeof urlDataSchema>;
export type TextData = z.infer<typeof textDataSchema>;
export type WhatsappData = z.infer<typeof whatsappDataSchema>;
export type MediaUrlData = z.infer<typeof mediaUrlSchema>;
export type WifiData = z.infer<typeof wifiDataSchema>;
export type VcardData = z.infer<typeof vcardDataSchema>;
export type QrStyle = z.infer<typeof qrStyleSchema>;

export interface QrPayloadResult {
  valid: boolean;
  payload: string;
  errorKey?: keyof TranslationDictionary["errors"];
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("data:")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function escapeWifi(val: string): string {
  return val.replace(/([\\;,:"])/g, "\\$1");
}

export function buildQrPayload(
  tab: QrTab,
  data: {
    url: UrlData;
    text: TextData;
    whatsapp: WhatsappData;
    pdf: MediaUrlData;
    images: MediaUrlData;
    wifi: WifiData;
    videos: MediaUrlData;
    vcard: VcardData;
  }
): QrPayloadResult {
  switch (tab) {
    case "url": {
      const parsed = urlDataSchema.safeParse(data.url);
      if (!parsed.success) {
        return {
          valid: false,
          payload: "",
          errorKey: parsed.error.issues[0]?.message as keyof TranslationDictionary["errors"],
        };
      }
      return { valid: true, payload: normalizeUrl(parsed.data.url) };
    }
    case "text": {
      const parsed = textDataSchema.safeParse(data.text);
      if (!parsed.success) {
        return {
          valid: false,
          payload: "",
          errorKey: parsed.error.issues[0]?.message as keyof TranslationDictionary["errors"],
        };
      }
      return { valid: true, payload: parsed.data.text };
    }
    case "whatsapp": {
      const parsed = whatsappDataSchema.safeParse(data.whatsapp);
      if (!parsed.success) {
        return {
          valid: false,
          payload: "",
          errorKey: parsed.error.issues[0]?.message as keyof TranslationDictionary["errors"],
        };
      }
      const digits = parsed.data.phone.replace(/\D/g, "");
      const query = parsed.data.message.trim()
        ? `?text=${encodeURIComponent(parsed.data.message.trim())}`
        : "";
      return { valid: true, payload: `https://wa.me/${digits}${query}` };
    }
    case "pdf":
    case "images":
    case "videos": {
      const parsed = mediaUrlSchema.safeParse(data[tab]);
      if (!parsed.success) {
        return {
          valid: false,
          payload: "",
          errorKey: parsed.error.issues[0]?.message as keyof TranslationDictionary["errors"],
        };
      }
      return { valid: true, payload: normalizeUrl(parsed.data.url) };
    }
    case "wifi": {
      const parsed = wifiDataSchema.safeParse(data.wifi);
      if (!parsed.success) {
        return {
          valid: false,
          payload: "",
          errorKey: parsed.error.issues[0]?.message as keyof TranslationDictionary["errors"],
        };
      }
      const { ssid, password, encryption, hidden } = parsed.data;
      const passPart = encryption === "nopass" ? "" : `P:${escapeWifi(password)};`;
      const hiddenPart = hidden ? "H:true;" : "";
      return {
        valid: true,
        payload: `WIFI:T:${encryption};S:${escapeWifi(ssid)};${passPart}${hiddenPart};`,
      };
    }
    case "vcard": {
      const parsed = vcardDataSchema.safeParse(data.vcard);
      if (!parsed.success) {
        return {
          valid: false,
          payload: "",
          errorKey: parsed.error.issues[0]?.message as keyof TranslationDictionary["errors"],
        };
      }
      const { firstName, lastName, phone, email, company, website } = parsed.data;
      const lines = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${lastName};${firstName};;;`,
        `FN:${[firstName, lastName].filter(Boolean).join(" ")}`,
        company ? `ORG:${company}` : "",
        phone ? `TEL;TYPE=CELL:${phone}` : "",
        email ? `EMAIL:${email}` : "",
        website ? `URL:${normalizeUrl(website)}` : "",
        "END:VCARD",
      ].filter(Boolean);
      return { valid: true, payload: lines.join("\n") };
    }
  }
}
