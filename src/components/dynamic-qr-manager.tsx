"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  History,
  Lock,
  Palette,
  PauseCircle,
  PlayCircle,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  Unlock,
  X,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TRANSLATIONS } from "@/lib/i18n";
import { downloadSvgFile, generateQrSvg } from "@/lib/qr-generator";
import type { AuthUser } from "@/lib/server/auth";
import { cn } from "@/lib/utils";
import { useQrStore } from "@/store/use-qr-store";

export interface ManagedQr {
  id: number;
  slug: string;
  sku: string;
  product_name: string;
  print_batch: string;
  target_url: string;
  fallback_url: string | null;
  department: string;
  created_by: number;
  created_by_username: string | null;
  is_locked: number;
  is_active: number;
  total_scans: number;
  history_count: number;
  created_at: string;
  updated_at: string;
}

interface QrHistoryItem {
  id: number;
  old_url: string;
  new_url: string;
  changed_by: string;
  note: string;
  changed_at: string;
}

interface DynamicQrManagerProps {
  user: AuthUser;
  onOpenInStudio: (qr: ManagedQr, shortUrl: string) => void;
}

function getQrBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_QR_BASE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  if (typeof window !== "undefined") return window.location.origin;
  return "";
}

export function DynamicQrManager({ user, onOpenInStudio }: DynamicQrManagerProps) {
  const locale = useQrStore((s) => s.locale);
  const t = TRANSLATIONS[locale];
  const m = t.manager;

  const [qrs, setQrs] = useState<ManagedQr[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("all");
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Create dialog state
  const [createOpen, setCreateOpen] = useState(false);
  const [productName, setProductName] = useState("");
  const [sku, setSku] = useState("");
  const [printBatch, setPrintBatch] = useState("");
  const [targetUrl, setTargetUrl] = useState("");
  const [fallbackUrl, setFallbackUrl] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [assignDept, setAssignDept] = useState(user.department);
  const [createError, setCreateError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  // Edit / History dialog state
  const [editOpen, setEditOpen] = useState(false);
  const [editingQr, setEditingQr] = useState<ManagedQr | null>(null);
  const [editTargetUrl, setEditTargetUrl] = useState("");
  const [editFallbackUrl, setEditFallbackUrl] = useState("");
  const [editProductName, setEditProductName] = useState("");
  const [editSku, setEditSku] = useState("");
  const [editBatch, setEditBatch] = useState("");
  const [editNote, setEditNote] = useState("");
  const [editHistory, setEditHistory] = useState<QrHistoryItem[]>([]);
  const [editError, setEditError] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // Lock / Unlock confirmation dialog state
  const [lockingQr, setLockingQr] = useState<ManagedQr | null>(null);
  const [unlockingQr, setUnlockingQr] = useState<ManagedQr | null>(null);

  const loadQrs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (user.role === "admin" && deptFilter !== "all") params.set("department", deptFilter);
      const res = await fetch(`/api/qrs?${params.toString()}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { qrs: ManagedQr[]; departments: string[] };
      setQrs(data.qrs || []);
      setDepartments(data.departments || []);
    } finally {
      setLoading(false);
    }
  }, [query, deptFilter, user.role]);

  useEffect(() => {
    void loadQrs();
  }, [loadQrs]);

  function shortUrlFor(slug: string): string {
    return `${getQrBaseUrl()}/q/${slug}`;
  }

  async function copyShortUrl(slug: string) {
    const url = shortUrlFor(slug);
    await navigator.clipboard.writeText(url);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug((cur) => (cur === slug ? null : cur)), 1800);
  }

  function exportPrintSvg(qr: ManagedQr) {
    const url = shortUrlFor(qr.slug);
    const svg = generateQrSvg({
      payload: url,
      dotShape: "square",
      cornerShape: "square",
      fgColor: "#000000",
      bgColor: "#FFFFFF",
      logoPreset: "none",
      customLogoDataUrl: null,
      size: 1024,
      margin: 4,
    });
    const safeSku = (qr.sku || qr.slug).replace(/[^a-zA-Z0-9_-]/g, "_");
    downloadSvgFile(svg, `BOX-QR_${safeSku}_${qr.slug}`);
    setStatusMsg(m.msgExportedSvg.replace("{slug}", qr.slug));
  }

  function openCreateDialog() {
    setCreateError(null);
    setProductName("");
    setSku("");
    setPrintBatch("");
    setTargetUrl("");
    setFallbackUrl("");
    setCustomSlug("");
    setAssignDept(user.department);
    setCreateOpen(true);
  }

  async function handleCreateSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCreateError(null);
    setCreating(true);
    try {
      const res = await fetch("/api/qrs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName,
          sku,
          printBatch,
          targetUrl,
          fallbackUrl,
          slug: customSlug,
          department: user.role === "admin" ? assignDept : undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; qr?: ManagedQr };
      if (!res.ok) {
        setCreateError(data.error || m.createErrorFallback);
        return;
      }
      setCreateOpen(false);
      setStatusMsg(m.msgCreated.replace("{slug}", data.qr?.slug || ""));
      await loadQrs();
    } finally {
      setCreating(false);
    }
  }

  async function openEditDialog(qr: ManagedQr) {
    setEditingQr(qr);
    setEditProductName(qr.product_name);
    setEditSku(qr.sku);
    setEditBatch(qr.print_batch);
    setEditTargetUrl(qr.target_url);
    setEditFallbackUrl(qr.fallback_url || "");
    setEditNote("");
    setEditError(null);
    setEditHistory([]);
    setEditOpen(true);

    const res = await fetch(`/api/qrs/${qr.id}`, { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { history: QrHistoryItem[] };
      setEditHistory(data.history || []);
    }
  }

  async function handleEditSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingQr) return;
    setEditError(null);
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/qrs/${editingQr.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName: editProductName,
          sku: editSku,
          printBatch: editBatch,
          targetUrl: editTargetUrl,
          fallbackUrl: editFallbackUrl || null,
          changeNote: editNote,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setEditError(data.error || m.editErrorFallback);
        return;
      }
      setEditOpen(false);
      setStatusMsg(m.msgUpdated.replace("{slug}", editingQr.slug));
      await loadQrs();
    } finally {
      setSavingEdit(false);
    }
  }

  async function confirmLockPrinted() {
    if (!lockingQr) return;
    const res = await fetch(`/api/qrs/${lockingQr.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isLocked: true }),
    });
    if (res.ok) {
      setStatusMsg(m.msgLocked.replace("{slug}", lockingQr.slug));
      await loadQrs();
    }
    setLockingQr(null);
  }

  async function confirmUnlockQr() {
    if (!unlockingQr) return;
    const res = await fetch(`/api/qrs/${unlockingQr.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isLocked: false }),
    });
    if (res.ok) {
      setStatusMsg(m.msgUnlocked.replace("{slug}", unlockingQr.slug));
      await loadQrs();
    }
    setUnlockingQr(null);
  }

  async function toggleActive(qr: ManagedQr) {
    const res = await fetch(`/api/qrs/${qr.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: qr.is_active !== 1 }),
    });
    if (res.ok) {
      setStatusMsg(
        (qr.is_active === 1 ? m.msgPaused : m.msgResumed).replace("{slug}", qr.slug)
      );
      await loadQrs();
    }
  }

  async function deleteDraftQr(qr: ManagedQr) {
    if (qr.is_locked === 1) return;
    const res = await fetch(`/api/qrs/${qr.id}`, { method: "DELETE" });
    if (res.ok) {
      setStatusMsg(m.msgDeleted.replace("{slug}", qr.slug));
      await loadQrs();
    }
  }

  const totalScans = qrs.reduce((sum, item) => sum + (item.total_scans || 0), 0);
  const lockedCount = qrs.filter((item) => item.is_locked === 1).length;
  const numLocale = locale === "fa" ? "fa-IR" : "en-US";

  return (
    <section className="w-full max-w-6xl mx-auto px-4 md:px-6 pb-16 flex flex-col gap-6">
      {/* KPI strip (8-pt grid: gap-4, p-4) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="shadow-2xs">
          <CardHeader className="p-4 pb-1">
            <CardTitle className="text-xs font-semibold text-muted-foreground">
              {m.kpiManaged}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <p className="text-2xl font-black text-foreground">
              {qrs.length.toLocaleString(numLocale)}
            </p>
          </CardContent>
        </Card>
        <Card className="shadow-2xs">
          <CardHeader className="p-4 pb-1">
            <CardTitle className="text-xs font-semibold text-muted-foreground">
              {m.kpiLocked}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <p className="text-2xl font-black text-[#20A04E]">
              {lockedCount.toLocaleString(numLocale)}
            </p>
          </CardContent>
        </Card>
        <Card className="shadow-2xs">
          <CardHeader className="p-4 pb-1">
            <CardTitle className="text-xs font-semibold text-muted-foreground">
              {m.kpiScans}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <p className="text-2xl font-black text-primary">
              {totalScans.toLocaleString(numLocale)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Card */}
      <Card className="shadow-sm">
        <CardContent className="p-4 md:p-6 flex flex-col gap-4">
          {/* Toolbar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <search className="flex flex-1 flex-wrap items-center gap-2 min-w-0">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="pointer-events-none size-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
                <Label htmlFor="qr-search-input" className="sr-only">
                  {m.searchLabel}
                </Label>
                <Input
                  id="qr-search-input"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={m.searchPlaceholder}
                  autoCorrect="off"
                  spellCheck={false}
                  className="h-10 ps-10 pe-4 text-sm"
                />
              </div>

              {user.role === "admin" && departments.length > 0 && (
                <Select dir={t.dir} value={deptFilter} onValueChange={setDeptFilter}>
                  <SelectTrigger aria-label={m.allDepartments} className="h-10 w-44">
                    <SelectValue placeholder={m.allDepartments} />
                  </SelectTrigger>
                  <SelectContent dir={t.dir}>
                    <SelectItem value="all">{m.allDepartments}</SelectItem>
                    {departments.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              <Button
                type="button"
                variant="outline"
                onClick={() => void loadQrs()}
                className="h-10 gap-2 px-4 text-xs font-semibold cursor-pointer"
              >
                <RefreshCw className={cn("size-4", loading && "animate-spin")} />
                {m.refresh}
              </Button>
            </search>

            <Button
              type="button"
              onClick={openCreateDialog}
              className="h-10 gap-2 px-4 text-sm font-bold cursor-pointer"
            >
              <Plus className="size-4" />
              {m.newBoxQr}
            </Button>
          </div>

          {/* Status banner */}
          <div role="status" aria-live="polite">
            {statusMsg && (
              <Alert className="border-[#20A04E]/25 bg-[#20A04E]/5 text-[#177A3B] px-4 py-2">
                <AlertDescription className="flex items-center justify-between gap-2 text-xs font-medium">
                  <span>{statusMsg}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={m.dismiss}
                    onClick={() => setStatusMsg(null)}
                    className="size-6 text-[#177A3B] hover:bg-[#20A04E]/10 cursor-pointer"
                  >
                    <X className="size-4" />
                  </Button>
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* shadcn Table inside accessible scroll region */}
          <div
            tabIndex={0}
            role="region"
            aria-label={m.tableCaption}
            className="overflow-x-auto max-h-[540px] rounded-xl border"
          >
            <Table>
              <TableCaption className="sr-only">{m.tableCaption}</TableCaption>
              <TableHeader className="sticky top-0 z-10 bg-muted">
                <TableRow>
                  <TableHead className="px-4 py-3 text-start text-xs font-bold">
                    {m.colProduct}
                  </TableHead>
                  <TableHead className="px-4 py-3 text-start text-xs font-bold">
                    {m.colPermanentLink}
                  </TableHead>
                  <TableHead className="px-4 py-3 text-start text-xs font-bold">
                    {m.colDestination}
                  </TableHead>
                  <TableHead className="px-4 py-3 text-start text-xs font-bold">
                    {m.colStatus}
                  </TableHead>
                  <TableHead className="px-4 py-3 text-end text-xs font-bold">
                    {m.colScans}
                  </TableHead>
                  <TableHead className="px-4 py-3 text-end text-xs font-bold">
                    {m.colActions}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!loading && qrs.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="px-4 py-12 text-center text-sm text-muted-foreground">
                      {m.emptyBefore}
                      <strong className="text-foreground">{m.newBoxQr}</strong>
                      {m.emptyAfter}
                    </TableCell>
                  </TableRow>
                )}
                {qrs.map((qr) => {
                  const permanentUrl = shortUrlFor(qr.slug);
                  return (
                    <TableRow key={qr.id}>
                      <TableCell className="px-4 py-3 align-top">
                        <div className="font-bold text-foreground">{qr.product_name}</div>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          {qr.sku && (
                            <Badge variant="secondary" dir="ltr" className="text-[11px] px-2 py-0">
                              {qr.sku}
                            </Badge>
                          )}
                          {qr.print_batch && (
                            <span>
                              {m.batchLabel}: {qr.print_batch}
                            </span>
                          )}
                          <Badge
                            variant="outline"
                            dir="ltr"
                            className="border-primary/25 bg-primary/5 text-primary text-[11px] px-2 py-0"
                          >
                            {qr.department}
                          </Badge>
                        </div>
                      </TableCell>

                      <TableCell className="px-4 py-3 align-top">
                        <div className="flex items-center gap-1">
                          <code
                            dir="ltr"
                            className="rounded-md bg-muted px-2 py-1 text-xs font-semibold text-foreground"
                          >
                            /q/{qr.slug}
                          </code>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => void copyShortUrl(qr.slug)}
                            title={`${m.copyTitle} ${permanentUrl}`}
                            className="size-8 cursor-pointer"
                          >
                            {copiedSlug === qr.slug ? (
                              <Check className="size-4 text-[#20A04E]" />
                            ) : (
                              <Copy className="size-4" />
                            )}
                          </Button>
                          <Button
                            asChild
                            variant="ghost"
                            size="icon"
                            title={m.testRedirectTitle}
                            className="size-8"
                          >
                            <a href={`/q/${qr.slug}`} target="_blank" rel="noreferrer">
                              <ExternalLink className="size-4" />
                            </a>
                          </Button>
                        </div>
                      </TableCell>

                      <TableCell className="px-4 py-3 align-top max-w-[260px]">
                        <a
                          href={qr.target_url}
                          target="_blank"
                          rel="noreferrer"
                          dir="ltr"
                          title={qr.target_url}
                          className="block truncate text-xs font-medium text-[#348DCF] hover:underline text-start"
                        >
                          {qr.target_url}
                        </a>
                        {qr.history_count > 0 && (
                          <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                            <History className="size-3" />
                            {qr.history_count.toLocaleString(numLocale)}{" "}
                            {qr.history_count === 1 ? m.updatesSingular : m.updatesPlural}
                          </span>
                        )}
                      </TableCell>

                      <TableCell className="px-4 py-3 align-top">
                        <div className="flex flex-col items-start gap-1">
                          {qr.is_locked === 1 ? (
                            <Badge className="gap-1 bg-[#20A04E]/15 text-[#177A3B] hover:bg-[#20A04E]/20 border-0 text-[11px]">
                              <Lock className="size-3" />
                              {m.statusPrinted}
                            </Badge>
                          ) : (
                            <Badge
                              variant="secondary"
                              className="bg-[#ECAA0B]/15 text-[#9A6D00] hover:bg-[#ECAA0B]/20 text-[11px]"
                            >
                              {m.statusDraft}
                            </Badge>
                          )}
                          {qr.is_active !== 1 && (
                            <Badge variant="destructive" className="text-[11px]">
                              {m.statusPaused}
                            </Badge>
                          )}
                        </div>
                      </TableCell>

                      <TableCell className="px-4 py-3 text-end align-top font-bold text-foreground">
                        {(qr.total_scans || 0).toLocaleString(numLocale)}
                      </TableCell>

                      <TableCell className="px-4 py-3 align-top">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => void openEditDialog(qr)}
                            className="h-8 px-3 text-xs font-semibold cursor-pointer"
                          >
                            {m.editUrl}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => onOpenInStudio(qr, permanentUrl)}
                            title={m.openStudioTitle}
                            className="size-8 text-primary hover:bg-primary/10 cursor-pointer"
                          >
                            <Palette className="size-4" />
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => exportPrintSvg(qr)}
                            title={m.downloadSvgTitle}
                            className="size-8 cursor-pointer"
                          >
                            <Download className="size-4" />
                          </Button>
                          {qr.is_locked === 0 ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() => setLockingQr(qr)}
                              title={m.lockPrintedTitle}
                              className="size-8 text-[#20A04E] hover:bg-[#20A04E]/10 cursor-pointer"
                            >
                              <Lock className="size-4" />
                            </Button>
                          ) : (
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() => setUnlockingQr(qr)}
                              title={m.unlockPrintedTitle}
                              className="size-8 text-[#9A6D00] hover:bg-[#ECAA0B]/15 cursor-pointer"
                            >
                              <Unlock className="size-4" />
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => void toggleActive(qr)}
                            title={qr.is_active === 1 ? m.pauseTitle : m.resumeTitle}
                            className="size-8 cursor-pointer"
                          >
                            {qr.is_active === 1 ? (
                              <PauseCircle className="size-4" />
                            ) : (
                              <PlayCircle className="size-4 text-[#20A04E]" />
                            )}
                          </Button>
                          {qr.is_locked === 0 && (
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() => void deleteDraftQr(qr)}
                              title={m.deleteDraftTitle}
                              className="size-8 text-destructive hover:bg-destructive/10 cursor-pointer"
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* shadcn Dialog: Create Dynamic Box QR */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent dir={t.dir} className="sm:max-w-lg p-6 font-sans">
          <DialogHeader className="text-start">
            <DialogTitle className="text-lg font-black">{m.createTitle}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleCreateSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="new-product-name" className="text-xs font-bold">
                  {m.productNameLabel} <span className="text-primary">*</span>
                </Label>
                <Input
                  id="new-product-name"
                  required
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder={m.productNamePlaceholder}
                  className="h-10 px-3"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="new-sku" className="text-xs font-bold">
                  {m.skuLabel}
                </Label>
                <Input
                  id="new-sku"
                  dir="ltr"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="TH-5365-BLK"
                  className="h-10 px-3"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="new-target-url" className="text-xs font-bold">
                {m.targetUrlCreateLabel} <span className="text-primary">*</span>
              </Label>
              <Input
                id="new-target-url"
                type="url"
                dir="ltr"
                required
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="https://tsco.ir/product/th-5365"
                className="h-10 px-3"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="new-custom-slug" className="text-xs font-bold">
                  {m.customSlugLabel}
                </Label>
                <Input
                  id="new-custom-slug"
                  dir="ltr"
                  value={customSlug}
                  onChange={(e) => setCustomSlug(e.target.value)}
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder={m.customSlugPlaceholder}
                  className="h-10 px-3"
                />
                <span className="text-[11px] text-muted-foreground">{m.customSlugHint}</span>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="new-print-batch" className="text-xs font-bold">
                  {m.printBatchLabel}
                </Label>
                <Input
                  id="new-print-batch"
                  value={printBatch}
                  onChange={(e) => setPrintBatch(e.target.value)}
                  placeholder="2026-Q4-Box"
                  className="h-10 px-3"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="new-fallback-url" className="text-xs font-bold">
                  {m.fallbackUrlLabel}
                </Label>
                <Input
                  id="new-fallback-url"
                  type="url"
                  dir="ltr"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={fallbackUrl}
                  onChange={(e) => setFallbackUrl(e.target.value)}
                  placeholder="https://tsco.ir/support"
                  className="h-10 px-3"
                />
              </div>

              {user.role === "admin" && (
                <div className="flex flex-col gap-2">
                  <Label className="text-xs font-bold">{m.deptOwnerLabel}</Label>
                  <Select dir={t.dir} value={assignDept} onValueChange={setAssignDept}>
                    <SelectTrigger className="h-10 w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent dir={t.dir}>
                      {departments.map((d) => (
                        <SelectItem key={d} value={d}>
                          {d}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {createError && (
              <Alert variant="destructive" className="py-2 px-4">
                <AlertDescription className="text-xs font-medium">{createError}</AlertDescription>
              </Alert>
            )}

            <DialogFooter className="gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
                className="h-10 px-4 cursor-pointer"
              >
                {m.cancel}
              </Button>
              <Button
                type="submit"
                disabled={creating}
                className="h-10 px-6 font-bold cursor-pointer"
              >
                {creating ? m.creating : m.createSubmit}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* shadcn Dialog: Edit Destination URL & Audit History */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent dir={t.dir} className="sm:max-w-xl p-6 font-sans">
          <DialogHeader className="text-start">
            <DialogTitle className="text-lg font-black">{m.editTitle}</DialogTitle>
            {editingQr && (
              <DialogDescription className="text-xs">
                {m.permanentBoxLinkPrefix}{" "}
                <code dir="ltr" className="inline-block text-foreground font-semibold">
                  /q/{editingQr.slug}
                </code>
              </DialogDescription>
            )}
          </DialogHeader>

          <form onSubmit={handleEditSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="edit-target-url" className="text-xs font-bold">
                {m.liveDestinationLabel} <span className="text-primary">*</span>
              </Label>
              <Input
                id="edit-target-url"
                type="url"
                dir="ltr"
                required
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={editTargetUrl}
                onChange={(e) => setEditTargetUrl(e.target.value)}
                className="h-10 px-3"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="edit-product-name" className="text-xs font-bold">
                  {m.productNameLabel}
                </Label>
                <Input
                  id="edit-product-name"
                  required
                  value={editProductName}
                  onChange={(e) => setEditProductName(e.target.value)}
                  className="h-10 px-3"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="edit-sku" className="text-xs font-bold">
                  {m.skuLabel}
                </Label>
                <Input
                  id="edit-sku"
                  dir="ltr"
                  value={editSku}
                  onChange={(e) => setEditSku(e.target.value)}
                  className="h-10 px-3"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="edit-batch" className="text-xs font-bold">
                  {m.batchShortLabel}
                </Label>
                <Input
                  id="edit-batch"
                  value={editBatch}
                  onChange={(e) => setEditBatch(e.target.value)}
                  className="h-10 px-3"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="edit-fallback" className="text-xs font-bold">
                  {m.fallbackUrlLabel}
                </Label>
                <Input
                  id="edit-fallback"
                  type="url"
                  dir="ltr"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={editFallbackUrl}
                  onChange={(e) => setEditFallbackUrl(e.target.value)}
                  className="h-10 px-3"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="edit-note" className="text-xs font-bold">
                  {m.changeReasonLabel}
                </Label>
                <Input
                  id="edit-note"
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  placeholder={m.changeReasonPlaceholder}
                  className="h-10 px-3"
                />
              </div>
            </div>

            {editError && (
              <Alert variant="destructive" className="py-2 px-4">
                <AlertDescription className="text-xs font-medium">{editError}</AlertDescription>
              </Alert>
            )}

            {editHistory.length > 0 && (
              <Card className="bg-muted/50 shadow-none">
                <CardContent className="p-4 flex flex-col gap-2">
                  <p className="text-xs font-bold text-foreground flex items-center gap-2">
                    <History className="size-4 text-primary" />
                    {m.historyHeading} ({editHistory.length.toLocaleString(numLocale)})
                  </p>
                  <ul className="max-h-36 overflow-y-auto flex flex-col gap-2 text-xs">
                    {editHistory.map((h) => (
                      <li
                        key={h.id}
                        className="flex items-start justify-between gap-2 rounded-lg bg-card p-2 border"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[11px] text-muted-foreground">
                            {m.fromLabel} <span dir="ltr">{h.old_url}</span>
                          </p>
                          <p className="truncate text-[11px] text-foreground">
                            {m.toLabel} <span dir="ltr">{h.new_url}</span>
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {m.byLabel} <span dir="ltr">{h.changed_by}</span> ·{" "}
                            <span dir="ltr">{h.changed_at}</span>
                            {h.note ? ` · ${h.note}` : ""}
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditTargetUrl(h.old_url);
                            setEditNote(`${m.rollbackNotePrefix} (#${h.id})`);
                          }}
                          title={m.restoreTitle}
                          className="h-8 shrink-0 gap-1 px-2 text-xs cursor-pointer"
                        >
                          <RotateCcw className="size-3" />
                          {m.restoreBtn}
                        </Button>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            <DialogFooter className="gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditOpen(false)}
                className="h-10 px-4 cursor-pointer"
              >
                {m.cancel}
              </Button>
              <Button
                type="submit"
                disabled={savingEdit}
                className="h-10 px-6 font-bold cursor-pointer"
              >
                {savingEdit ? m.saving : m.saveLiveRedirect}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* shadcn Dialog: Confirm Mark as Printed (Lock Slug) */}
      <Dialog open={Boolean(lockingQr)} onOpenChange={(open) => !open && setLockingQr(null)}>
        <DialogContent dir={t.dir} className="sm:max-w-md p-6 font-sans">
          <DialogHeader className="text-start">
            <DialogTitle className="text-lg font-black">{m.lockDialogTitle}</DialogTitle>
            <DialogDescription className="text-sm leading-6 pt-2">
              {m.lockDialogBefore}
              <code
                dir="ltr"
                className="inline-block rounded bg-muted px-2 py-0.5 text-xs text-foreground font-semibold"
              >
                /q/{lockingQr?.slug}
              </code>{" "}
              <strong className="text-foreground">{m.lockDialogStrong}</strong>
              {m.lockDialogAfter}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setLockingQr(null)}
              className="h-10 px-4 cursor-pointer"
            >
              {m.cancel}
            </Button>
            <Button
              type="button"
              onClick={() => void confirmLockPrinted()}
              className="h-10 gap-2 bg-[#20A04E] px-4 font-bold text-white hover:bg-[#198740] cursor-pointer"
            >
              <Lock className="size-4" />
              {m.lockConfirmBtn}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* shadcn Dialog: Confirm Unlock QR */}
      <Dialog open={Boolean(unlockingQr)} onOpenChange={(open) => !open && setUnlockingQr(null)}>
        <DialogContent dir={t.dir} className="sm:max-w-md p-6 font-sans">
          <DialogHeader className="text-start">
            <DialogTitle className="text-lg font-black">{m.unlockDialogTitle}</DialogTitle>
            <DialogDescription className="text-sm leading-6 pt-2">
              {m.unlockDialogBefore}
              <code
                dir="ltr"
                className="inline-block rounded bg-muted px-2 py-0.5 text-xs text-foreground font-semibold"
              >
                /q/{unlockingQr?.slug}
              </code>{" "}
              <strong className="text-foreground">{m.unlockDialogStrong}</strong>
              {m.unlockDialogAfter}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setUnlockingQr(null)}
              className="h-10 px-4 cursor-pointer"
            >
              {m.cancel}
            </Button>
            <Button
              type="button"
              onClick={() => void confirmUnlockQr()}
              className="h-10 gap-2 bg-[#ECAA0B] px-4 font-bold text-[#191A1E] hover:bg-[#D49708] cursor-pointer"
            >
              <Unlock className="size-4" />
              {m.unlockConfirmBtn}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
