"use client";

import * as React from "react";
import { PageHero } from "@/components/sections/PageHero";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  Shield,
  Lock,
  Mail,
  Clock,
  LogOut,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { changePassword } from "./action";
import { getCurrentAdmin } from "@/lib/auth/current-admin";

export default function SecurityPage() {
  const [admin, setAdmin] = React.useState<{
    id: string;
    fullName: string | null;
    email: string | null;
    role: string | null;
    roles: string[];
  } | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [changing, setChanging] = React.useState(false);
  const [changeStatus, setChangeStatus] = React.useState<{ type: "success" | "error"; message: string } | null>(null);

  React.useEffect(() => {
    loadAdmin();
  }, []);

  async function loadAdmin() {
    setLoading(true);
    try {
      const result = await getCurrentAdmin();
      if (result.error) throw new Error(result.error);
      setAdmin(result.data ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load session info");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(formData: FormData) {
    setChangeStatus(null);
    setChanging(true);
    try {
      const result = await changePassword(formData);
      if (result.error) {
        setChangeStatus({ type: "error", message: result.error });
      } else {
        setChangeStatus({ type: "success", message: result.success ?? "Password updated." });
      }
    } catch (err) {
      setChangeStatus({ type: "error", message: err instanceof Error ? err.message : "Failed to change password" });
    } finally {
      setChanging(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-2 text-text-secondary">
          <svg className="h-5 w-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span>Loading security settings…</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-4 text-error-700 dark:text-error-400">
        {error}
        <Button variant="outline" size="sm" onClick={loadAdmin} className="mt-3">
          Retry
        </Button>
      </div>
    );
  }

  const a = admin!;

  return (
    <div className="space-y-8">
      <PageHero
        title="Security"
        description="Manage your password, active session, and security posture."
        imagePosition="none"
      />

      {changeStatus && (
        <div
          className={cn(
            "rounded-lg border p-4 text-sm flex items-start gap-3",
            changeStatus.type === "success"
              ? "border-success-200 bg-success-50 dark:bg-success-900/10 text-success-700 dark:text-success-400"
              : "border-error-200 bg-error-50 dark:bg-error-900/10 text-error-700 dark:text-error-400"
          )}
        >
          {changeStatus.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          )}
          <div>
            <p className="font-medium">{changeStatus.message}</p>
          </div>
        </div>
      )}

      {/* Change Password */}
      <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 shadow-sm dark:border-neutral-800 p-6">
        <SectionTitle title="Change Password" textAlign="left" />
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            handleSubmit(formData);
          }}
          className="mt-4 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-text-primary">Current Password</label>
              <Input type="password" name="current_password" className="bg-input" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-text-primary">New Password</label>
              <Input type="password" name="new_password" className="bg-input" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-text-primary">Confirm New Password</label>
              <Input type="password" name="confirm_password" className="bg-input" />
            </div>
          </div>
          <Button type="submit" disabled={changing} className="mt-2">
            {changing ? "Updating…" : "Change Password"}
          </Button>
          <p className="text-xs text-text-tertiary mt-2">
            Changing your password will sign you out of all other sessions.
          </p>
        </form>
      </div>

      {/* Active Session */}
      <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 shadow-sm dark:border-neutral-800 p-6">
        <SectionTitle title="Active Session" textAlign="left" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Email</label>
            <p className="text-text-primary">{a.email ?? "—"}</p>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Role</label>
            <p className="text-text-primary">{a.role ?? "—"}</p>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">User ID</label>
            <p className="text-text-primary font-mono text-xs">{a.id}</p>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">All Roles</label>
            <div className="flex flex-wrap gap-1">
              {a.roles.map((role) => (
                <span key={role} className="px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800/50 text-xs text-text-secondary">
                  {role}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2 text-error-600 dark:text-error-400">
          <LogOut className="h-4 w-4 shrink-0" />
          <button
            onClick={async () => {
              const { signOut } = await import("@/app/staff-portal/(auth)/login/action");
              await signOut();
            }}
            className="text-sm font-medium hover:underline"
          >
            Sign out
          </button>
        </div>
      </div>

      {/* Security Posture (read-only) */}
      <div className="rounded-2xl border border-border-subtle bg-neutral-50/50 dark:bg-neutral-800/30 p-6 dark:border-neutral-800">
        <SectionTitle title="Security Posture" textAlign="left" />
        <p className="text-xs text-text-tertiary mb-4">
          Read-only summary of platform-level security controls applied to staff sessions.
        </p>
        <ul className="space-y-3 text-sm">
          <li className="flex items-start gap-3 p-3 rounded-lg border border-border-subtle dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/50">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-success-100 dark:bg-success-900/30 flex items-center justify-center text-success-600 dark:text-success-400">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <p className="font-medium text-text-primary">CSRF Protection</p>
              <p className="text-xs text-text-secondary">Tokens validated on all state-changing staff actions.</p>
            </div>
          </li>
          <li className="flex items-start gap-3 p-3 rounded-lg border border-border-subtle dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/50">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-success-100 dark:bg-success-900/30 flex items-center justify-center text-success-600 dark:text-success-400">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <p className="font-medium text-text-primary">Secure Headers</p>
              <p className="text-xs text-text-secondary">CSP, X-Frame-Options, X-Content-Type-Options enforced.</p>
            </div>
          </li>
          <li className="flex items-start gap-3 p-3 rounded-lg border border-border-subtle dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/50">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-success-100 dark:bg-success-900/30 flex items-center justify-center text-success-600 dark:text-success-400">
              <Mail className="h-4 w-4" />
            </div>
            <div>
              <p className="font-medium text-text-primary">No Local Storage</p>
              <p className="text-xs text-text-secondary">Session data kept in memory only.</p>
            </div>
          </li>
          <li className="flex items-start gap-3 p-3 rounded-lg border border-border-subtle dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/50">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-neutral-100 dark:bg-neutral-800/50 flex items-center justify-center text-text-tertiary">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <p className="font-medium text-text-primary">Session Timeout</p>
              <p className="text-xs text-text-secondary">15 minutes (display-only, not yet enforced).</p>
            </div>
          </li>
        </ul>
      </div>
    </div>
  );
}
