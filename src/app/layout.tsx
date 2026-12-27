import type { Metadata } from "next";
import { Inter, Vazirmatn } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-inter",
  display: "swap",
});

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-vazirmatn",
  display: "swap",
});

export const metadata: Metadata = {
  title: "tscoQr — TSCO QR Code Generator",
  description:
    "Design, customize, and export crisp SVG and PNG QR codes for URLs, WiFi, WhatsApp, vCards, and more with tscoQr code generator.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" className={`${inter.variable} ${vazirmatn.variable}`}>
      <body className="min-h-screen font-sans bg-[#FDFDFE] text-[#191A1E] overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
