"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff, Globe, Lock, QrCode, ShieldCheck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TRANSLATIONS, type Locale } from "@/lib/i18n";
import { useQrStore } from "@/store/use-qr-store";

const LOCALES: { code: Locale; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "fa", label: "فارسی" },
];

export function LoginGate() {
  const locale = useQrStore((s) => s.locale);
  const setLocale = useQrStore((s) => s.setLocale);
  const t = TRANSLATIONS[locale];

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("tsco_qr_locale");
      if (saved === "en" || saved === "fa") {
        setLocale(saved);
      }
    } catch {
      // Ignore storage access errors
    }
  }, [setLocale]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = t.dir;
  }, [locale, t.dir]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || t.login.failedGeneric);
        setSubmitting(false);
        return;
      }
      window.location.reload();
    } catch {
      setError(t.login.networkError);
      setSubmitting(false);
    }
  }

  return (
    <div
      dir={t.dir}
      className="relative min-h-screen flex flex-col items-center justify-center bg-background px-4 py-8 gap-6 overflow-x-hidden font-sans"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,69,141,0.08),transparent_52%)]"
      />

      {/* Language Switcher (8-pt rhythm: p-1, gap-1) */}
      <div
        role="group"
        aria-label="Language switcher"
        className="relative z-10 inline-flex items-center gap-1 rounded-full border bg-card p-1 shadow-2xs"
      >
        <Globe className="size-4 text-primary ms-2 me-1" />
        {LOCALES.map((item) => {
          const active = locale === item.code;
          return (
            <Button
              key={item.code}
              type="button"
              size="sm"
              variant={active ? "default" : "ghost"}
              onClick={() => setLocale(item.code)}
              className="h-8 rounded-full px-4 text-xs font-semibold cursor-pointer"
            >
              {item.label}
            </Button>
          );
        })}
      </div>

      <main className="relative z-10 w-full max-w-md min-w-0">
        <Card className="border bg-card shadow-sm">
          <CardHeader className="items-center text-center gap-2 p-6 pb-4">
            <div className="size-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <QrCode className="size-6" />
            </div>
            <Badge
              variant="outline"
              className="gap-1 border-primary/25 bg-primary/5 text-primary px-3 py-1"
            >
              <ShieldCheck className="size-4" />
              {t.login.badge}
            </Badge>
            <CardTitle id="login-heading" className="text-2xl font-black tracking-tight">
              <span dir="ltr" className="inline-block">
                <span className="text-primary">tsco</span>Qr
              </span>
              {t.login.titleSuffix}
            </CardTitle>
            <CardDescription className="text-sm leading-6">
              {t.login.subtitleBefore}
              <code
                dir="ltr"
                className="rounded bg-muted px-2 py-0.5 text-xs text-foreground"
              >
                dp-marketing
              </code>
              {t.login.subtitleAnd}
              <code
                dir="ltr"
                className="rounded bg-muted px-2 py-0.5 text-xs text-foreground"
              >
                dp-b2b
              </code>
              {t.login.subtitleAfter}
            </CardDescription>
          </CardHeader>

          <CardContent className="p-6 pt-2">
            <form onSubmit={handleSubmit} aria-labelledby="login-heading" className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="login-username" className="text-sm font-semibold">
                  {t.login.usernameLabel} <span aria-hidden="true" className="text-primary">*</span>
                </Label>
                <Input
                  id="login-username"
                  name="username"
                  type="text"
                  dir="ltr"
                  required
                  autoComplete="username"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="next"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="dp-marketing"
                  className="h-12 px-4 text-sm"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="login-password" className="text-sm font-semibold">
                  {t.login.passwordLabel} <span aria-hidden="true" className="text-primary">*</span>
                </Label>
                <div className="relative">
                  <Input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    dir="ltr"
                    required
                    autoComplete="current-password"
                    enterKeyHint="done"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder={t.login.passwordPlaceholder}
                    className="h-12 ps-4 pe-12 text-sm"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? t.login.hidePassword : t.login.showPassword}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 end-1 my-auto size-10 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </Button>
                </div>
              </div>

              <div role="status" aria-live="polite">
                {error && (
                  <Alert variant="destructive" className="py-2 px-4">
                    <AlertDescription className="text-xs font-medium">{error}</AlertDescription>
                  </Alert>
                )}
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="h-12 w-full gap-2 text-sm font-bold cursor-pointer"
              >
                <Lock className="size-4" />
                {submitting ? t.login.submitting : t.login.submit}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="justify-center p-6 pt-0">
            <p className="text-center text-xs text-muted-foreground">
              {t.login.footerBefore}
              <code dir="ltr" className="inline-block text-foreground font-semibold">
                /q/&lt;code&gt;
              </code>
              {t.login.footerAfter}
            </p>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
