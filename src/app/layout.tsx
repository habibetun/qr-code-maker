import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const yekanBakh = localFont({
  src: "../assets/fonts/yekan-bakh/YekanBakhFaNum.woff2",
  variable: "--font-yekan-bakh",
  display: "swap",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "tscoQr — TSCO QR Code Generator",
  description:
    "Design, customize, and export crisp SVG and PNG QR codes for URLs, WiFi, WhatsApp, vCards, and dynamic product packaging redirects with tscoQr.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" className={yekanBakh.variable}>
      <body className="min-h-screen font-sans bg-[#FDFDFE] text-[#191A1E] overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
