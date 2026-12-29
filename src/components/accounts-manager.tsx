"use client";

import { useCallback, useEffect, useState } from "react";
import { KeyRound, Shield, UserCheck, UserPlus, UserX, X } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TRANSLATIONS } from "@/lib/i18n";
import { useQrStore } from "@/store/use-qr-store";

interface AccountRow {
  id: number;
  username: string;
  display_name: string;
  department: string;
  role: "admin" | "department";
  is_active: number;
  created_at: string;
  qr_count: number;
}

export function AccountsManager({ currentUserId }: { currentUserId: number }) {
  const locale = useQrStore((s) => s.locale);
  const t = TRANSLATIONS[locale];
  const a = t.accounts;
  const numLocale = locale === "fa" ? "fa-IR" : "en-US";

  const [users, setUsers] = useState<AccountRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Create account form
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [department, setDepartment] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"department" | "admin">("department");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Reset password dialog
  const [resetTarget, setResetTarget] = useState<AccountRow | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [resetError, setResetError] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/users", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { users: AccountRow[] };
      setUsers(data.users || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  async function handleCreateUser(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const normalizedUsername = username.trim().toLowerCase();
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: normalizedUsername,
          displayName,
          department: department.trim() || normalizedUsername,
          password,
          role,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setFormError(data.error || a.createErrorFallback);
        return;
      }
      setStatusMsg(a.msgCreated.replace("{username}", normalizedUsername));
      setUsername("");
      setDisplayName("");
      setDepartment("");
      setPassword("");
      setRole("department");
      await loadUsers();
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleActive(account: AccountRow) {
    const res = await fetch(`/api/users/${account.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: account.is_active !== 1 }),
    });
    if (res.ok) {
      setStatusMsg(
        (account.is_active === 1 ? a.msgDisabled : a.msgEnabled).replace(
          "{username}",
          account.username
        )
      );
      await loadUsers();
    }
  }

  async function handleResetPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!resetTarget) return;
    setResetError(null);
    const res = await fetch(`/api/users/${resetTarget.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newPassword }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setResetError(data.error || a.resetErrorFallback);
      return;
    }
    setStatusMsg(a.msgPasswordReset.replace("{username}", resetTarget.username));
    setResetTarget(null);
    setNewPassword("");
  }

  return (
    <section className="w-full max-w-6xl mx-auto px-4 md:px-6 pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create Department Account Form */}
        <Card className="shadow-sm min-w-0">
          <CardHeader className="p-6 pb-2 gap-1">
            <CardTitle
              id="create-account-heading"
              className="text-base font-black flex items-center gap-2"
            >
              <UserPlus className="size-4 text-primary" />
              {a.createHeading}
            </CardTitle>
            <CardDescription className="text-xs leading-5">{a.createSubtitle}</CardDescription>
          </CardHeader>

          <CardContent className="p-6 pt-4">
            <form
              onSubmit={handleCreateUser}
              aria-labelledby="create-account-heading"
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-2">
                <Label htmlFor="acc-username" className="text-xs font-bold">
                  {a.usernameLabel} <span className="text-primary">*</span>
                </Label>
                <Input
                  id="acc-username"
                  dir="ltr"
                  required
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="dp-packaging"
                  className="h-10 px-3"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="acc-display" className="text-xs font-bold">
                  {a.displayNameLabel} <span className="text-primary">*</span>
                </Label>
                <Input
                  id="acc-display"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={a.displayNamePlaceholder}
                  className="h-10 px-3"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="acc-dept" className="text-xs font-bold">
                  {a.deptTagLabel}
                </Label>
                <Input
                  id="acc-dept"
                  dir="ltr"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder={a.deptTagPlaceholder}
                  className="h-10 px-3"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="acc-pass" className="text-xs font-bold">
                  {a.initialPasswordLabel} <span className="text-primary">*</span>
                </Label>
                <Input
                  id="acc-pass"
                  type="password"
                  dir="ltr"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={a.minCharsPlaceholder}
                  className="h-10 px-3"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label className="text-xs font-bold">{a.accessLevelLegend}</Label>
                <RadioGroup
                  dir={t.dir}
                  value={role}
                  onValueChange={(v) => setRole(v as "department" | "admin")}
                  className="flex flex-wrap gap-4 pt-1"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="department" id="role-department" />
                    <Label htmlFor="role-department" className="text-xs font-medium cursor-pointer">
                      {a.roleDeptOption}
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="admin" id="role-admin" />
                    <Label htmlFor="role-admin" className="text-xs font-medium cursor-pointer">
                      {a.roleAdminOption}
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {formError && (
                <Alert variant="destructive" className="py-2 px-4">
                  <AlertDescription className="text-xs font-medium">{formError}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                disabled={submitting}
                className="h-10 w-full text-sm font-bold cursor-pointer"
              >
                {submitting ? a.creatingBtn : a.createBtn}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Existing Accounts Table */}
        <Card className="lg:col-span-2 shadow-sm min-w-0">
          <CardHeader className="p-6 pb-4">
            <CardTitle
              id="accounts-table-caption"
              className="text-base font-black flex items-center gap-2"
            >
              <Shield className="size-4 text-primary" />
              {a.listHeading} ({users.length.toLocaleString(numLocale)})
            </CardTitle>
          </CardHeader>

          <CardContent className="p-6 pt-0 flex flex-col gap-4">
            <div role="status" aria-live="polite">
              {statusMsg && (
                <Alert className="border-[#20A04E]/25 bg-[#20A04E]/5 text-[#177A3B] px-4 py-2">
                  <AlertDescription className="flex items-center justify-between gap-2 text-xs font-medium">
                    <span>{statusMsg}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={t.manager.dismiss}
                      onClick={() => setStatusMsg(null)}
                      className="size-6 text-[#177A3B] hover:bg-[#20A04E]/10 cursor-pointer"
                    >
                      <X className="size-4" />
                    </Button>
                  </AlertDescription>
                </Alert>
              )}
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-labelledby="accounts-table-caption"
              className="overflow-x-auto rounded-xl border"
            >
              <Table>
                <TableHeader className="bg-muted">
                  <TableRow>
                    <TableHead className="px-4 py-3 text-start text-xs font-bold">
                      {a.colAccount}
                    </TableHead>
                    <TableHead className="px-4 py-3 text-start text-xs font-bold">
                      {a.colRole}
                    </TableHead>
                    <TableHead className="px-4 py-3 text-end text-xs font-bold">
                      {a.colBoxQrs}
                    </TableHead>
                    <TableHead className="px-4 py-3 text-start text-xs font-bold">
                      {a.colStatus}
                    </TableHead>
                    <TableHead className="px-4 py-3 text-end text-xs font-bold">
                      {a.colActions}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!loading &&
                    users.map((acc) => (
                      <TableRow key={acc.id}>
                        <TableCell className="px-4 py-3">
                          <div dir="ltr" className="font-bold text-foreground text-start">
                            {acc.username}
                          </div>
                          <div className="text-xs text-muted-foreground">{acc.display_name}</div>
                        </TableCell>
                        <TableCell className="px-4 py-3">
                          <Badge
                            variant={acc.role === "admin" ? "default" : "secondary"}
                            className={
                              acc.role === "admin"
                                ? "bg-foreground text-background hover:bg-foreground/90 text-[11px]"
                                : "bg-primary/10 text-primary hover:bg-primary/15 text-[11px]"
                            }
                          >
                            {acc.role === "admin" ? t.nav.roleAdmin : t.nav.roleDepartment}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-4 py-3 text-end font-semibold text-foreground">
                          {acc.qr_count.toLocaleString(numLocale)}
                        </TableCell>
                        <TableCell className="px-4 py-3">
                          {acc.is_active === 1 ? (
                            <Badge className="bg-[#20A04E]/15 text-[#177A3B] hover:bg-[#20A04E]/20 border-0 text-[11px]">
                              {a.statusActive}
                            </Badge>
                          ) : (
                            <Badge variant="destructive" className="text-[11px]">
                              {a.statusDisabled}
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setResetTarget(acc);
                                setNewPassword("");
                                setResetError(null);
                              }}
                              className="h-8 gap-1 px-3 text-xs font-semibold cursor-pointer"
                            >
                              <KeyRound className="size-4" />
                              {a.resetBtn}
                            </Button>
                            {acc.id !== currentUserId && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => void toggleActive(acc)}
                                className="h-8 gap-1 px-3 text-xs font-semibold cursor-pointer"
                              >
                                {acc.is_active === 1 ? (
                                  <>
                                    <UserX className="size-4 text-destructive" />
                                    {a.disableBtn}
                                  </>
                                ) : (
                                  <>
                                    <UserCheck className="size-4 text-[#20A04E]" />
                                    {a.enableBtn}
                                  </>
                                )}
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* shadcn Dialog: Reset Password */}
      <Dialog open={Boolean(resetTarget)} onOpenChange={(open) => !open && setResetTarget(null)}>
        <DialogContent dir={t.dir} className="sm:max-w-md p-6 font-sans">
          <DialogHeader className="text-start">
            <DialogTitle className="text-base font-black">
              {a.resetDialogTitle}{" "}
              <code dir="ltr" className="inline-block text-primary">
                {resetTarget?.username}
              </code>
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="reset-new-pass" className="text-xs font-bold">
                {a.newPasswordLabel} <span className="text-primary">*</span>
              </Label>
              <Input
                id="reset-new-pass"
                type="password"
                dir="ltr"
                required
                minLength={6}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={a.minCharsPlaceholder}
                className="h-10 px-3"
              />
            </div>
            {resetError && (
              <Alert variant="destructive" className="py-2 px-4">
                <AlertDescription className="text-xs font-medium">{resetError}</AlertDescription>
              </Alert>
            )}
            <DialogFooter className="gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setResetTarget(null)}
                className="h-10 px-4 cursor-pointer"
              >
                {t.manager.cancel}
              </Button>
              <Button type="submit" className="h-10 px-4 font-bold cursor-pointer">
                {a.updatePasswordBtn}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
