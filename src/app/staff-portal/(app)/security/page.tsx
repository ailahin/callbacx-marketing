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
  Monitor,
  Smartphone,
  Globe,
  MapPin,
  Trash2,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { changePassword } from "./action";
import { getCurrentAdmin } from "@/lib/auth/current-admin";
import { getMySessions, revokeSession, revokeAllOtherSessions } from "./action";

interface Session {
  id: string;
  device_fingerprint: string | null;
  user_agent: string | null;
  ip: string | null;
  country_code: string | null;
  city: string | null;
  is_current: boolean;
  last_active_at: string;
  expires_at: string;
  created_at: string;
}

function parseUserAgent(ua: string | null): { device: string; browser: string } {
  if (!ua) return { device: "Unknown", browser: "Unknown" };
  let device = "Desktop";
  if (/mobile|android|iphone|ipad/i.test(ua)) device = "Mobile";
  else if (/tablet/i.test(ua)) device = "Tablet";
  let browser = "Unknown";
  if (/chrome|crios/i.test(ua)) browser = "Chrome";
  else if (/firefox|fxios/i.test(ua)) browser = "Firefox";
  else if (/safari/i.test(ua)) browser = "Safari";
  else if (/edge|edg/i.test(ua)) browser = "Edge";
  return { device, browser };
}

function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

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
  
  // Sessions state
  const [sessions, setSessions] = React.useState<Session[]>([]);
  const [sessionsLoading, setSessionsLoading] = React.useState(true);
  const [sessionsError, setSessionsError] = React.useState<string | null>(null);
  const [revoking, setRevoking] = React.useState<string | null>(null);
  const [revokingAll, setRevokingAll] = React.useState(false);

  React.useEffect(() => {
    loadAdmin();
    loadSessions();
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

  async function loadSessions() {
    setSessionsLoading(true);
    setSessionsError(null);
    try {
      const result = await getMySessions();
      if (result.error) throw new Error(result.error);
      setSessions(result.sessions);
    } catch (err) {
      setSessionsError(err instanceof Error ? err.message : "Failed to load sessions");
    } finally {
      setSessionsLoading(false);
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

  async function handleRevokeSession(sessionId: string) {
    setRevoking(sessionId);
    try {
      const result = await revokeSession(sessionId);
      if (result.error) {
        alert(result.error);
      } else {
        setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      }
    } finally {
      setRevoking(null);
    }
  }

  async function handleRevokeAllOther() {
    const currentSession = sessions.find((s) => s.is_current);
    if (!currentSession) return;
    setRevokingAll(true);
    try {
      const result = await revokeAllOtherSessions(currentSession.id);
      if (result.error) {
        alert(result.error);
      } else {
        setSessions((prev) => prev.filter((s) => s.is_current));
        setChangeStatus({ type: "success", message: `Revoked ${result.revokedCount} other session(s).` });
      }
    } finally {
      setRevokingAll(false);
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
        description="Manage your password, active sessions, and security posture."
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

      {/* Active Sessions */}
      <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 shadow-sm dark:border-neutral-800 p-6">
        <div className="flex items-center justify-between">
          <SectionTitle title="Active Sessions" textAlign="left" />
          <div className="flex items-center gap-2">
            {sessions.length > 1 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleRevokeAllOther}
                disabled={revokingAll}
                className="text-error-600 dark:text-error-400 border-error-200 hover:bg-error-50"
              >
                {revokingAll ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" /> Revoking…
                  </>
                ) : (
                  <>
                    <LogOut className="h-4 w-4 mr-2" /> Revoke All Others
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        {sessionsError && (
          <div className="mb-4 rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-4 text-error-700 dark:text-error-400 text-sm">
            {sessionsError}
            <Button variant="outline" size="sm" onClick={loadSessions} className="mt-2">
              Retry
            </Button>
          </div>
        )}

        {sessionsLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
          </div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-8 text-text-tertiary">
            <Monitor className="h-12 w-12 mx-auto text-text-tertiary/50 mb-3" />
            <p>No active sessions found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sessions.map((session) => {
              const { device, browser } = parseUserAgent(session.user_agent);
              const isCurrent = session.is_current;
              return (
                <div
                  key={session.id}
                  className={cn(
                    "relative rounded-xl border p-4 transition-colors",
                    isCurrent
                      ? "border-brand-200 bg-brand-50 dark:bg-brand-950/20"
                      : "border-border-subtle bg-neutral-50/50 dark:bg-neutral-800/30"
                  )}
                >
                  {isCurrent && (
                    <span className="absolute top-2 right-2 px-2 py-0.5 text-xs font-medium bg-brand-100 text-brand-700 dark:bg-brand-900/30 dark:text-brand-400 rounded-full">
                      Current Session
                    </span>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                        device === "Mobile" ? "bg-green-100 text-green-600" : 
                        device === "Tablet" ? "bg-blue-100 text-blue-600" :
                        "bg-brand-100 text-brand-600"
                      )}>
                        {device === "Mobile" ? <Smartphone className="h-6 w-6" /> : 
                         device === "Tablet" ? <Monitor className="h-6 w-6" /> :
                         <Monitor className="h-6 w-6" />}
                      </div>
                      <div>
                        <p className="font-medium text-text-primary">{browser} on {device}</p>
                        <p className="text-xs text-text-tertiary">{session.user_agent?.slice(0, 60)}...</p>
                      </div>
                    </div>
                    <div className="space-y-1 text-sm">
                      <p className="text-text-secondary font-medium">IP Address</p>
                      <p className="text-text-primary font-mono">{session.ip ?? "Unknown"}</p>
                    </div>
                    <div className="space-y-1 text-sm">
                      <p className="text-text-secondary font-medium">Location</p>
                      <p className="text-text-primary flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {session.city && session.country_code 
                          ? `${session.city}, ${session.country_code}` 
                          : session.country_code 
                          ? session.country_code 
                          : "Unknown"}
                      </p>
                    </div>
                    <div className="space-y-1 text-sm text-right">
                      <p className="text-text-secondary font-medium">Last Active</p>
                      <p className="text-text-primary">{formatRelativeTime(session.last_active_at)}</p>
                      <p className="text-xs text-text-tertiary">
                        Expires {new Date(session.expires_at).toLocaleDateString()}
                      </p>
                      {!isCurrent && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="mt-2 text-error-600 hover:bg-error-50"
                          onClick={() => handleRevokeSession(session.id)}
                          disabled={revoking === session.id}
                        >
                          {revoking === session.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <>
                              <Trash2 className="h-4 w-4 mr-1" /> Revoke
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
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