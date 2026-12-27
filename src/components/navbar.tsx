"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const NAV_LINKS = [
  { label: "Features", href: "#studio" },
  { label: "Plans & Prices", href: "#studio" },
  { label: "QR Code API", href: "#studio" },
  { label: "FAQ", href: "#studio" },
];

const LANGUAGES = ["EN", "DE", "ES", "FR"];

export function Navbar() {
  const [lang, setLang] = useState("EN");

  return (
    <header className="w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
      <a
        href="#"
        className="text-lg tracking-tight text-white select-none flex items-center"
      >
        <span className="font-semibold">Quick</span>
        <span className="font-light text-white/90">Scan</span>
      </a>

      <nav className="hidden md:flex items-center gap-8 text-xs text-white/65">
        {NAV_LINKS.map((item) => (
          <a
            key={item.label}
            href={item.href}
            className="transition-colors hover:text-white"
          >
            {item.label}
          </a>
        ))}
      </nav>

      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="sm"
          className="rounded-full border-white/30 px-6 h-8 text-[11px] font-medium tracking-wider uppercase text-white hover:bg-white/10"
        >
          Login
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-1 text-xs font-medium text-white/80 hover:text-white transition-colors outline-none cursor-pointer"
            >
              {lang}
              <ChevronDown className="size-3.5 text-white/60" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {LANGUAGES.map((code) => (
              <DropdownMenuItem key={code} onClick={() => setLang(code)}>
                {code}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
