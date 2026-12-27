import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "QuickScan — Instant QR Codes: Convert Anything, Anywhere",
  description:
    "Design, customize, and export crisp SVG and PNG QR codes for URLs, WiFi, WhatsApp, vCards, and more.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${inter.variable}`}>
      <body className="min-h-screen font-sans bg-[#060807] text-[#f4f6f5] overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
