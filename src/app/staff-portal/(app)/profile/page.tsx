"use client";

import * as React from "react";
import { PageHero } from "@/components/sections/PageHero";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { User, Shield, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { getMyProfile, updateMyProfile, type MyProfile } from "./action";

export default function ProfilePage() {
  const [profile, setProfile] = React.useState<MyProfile | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [saveStatus, setSaveStatus] = React.useState<{ type: "success" | "error"; message: string } | null>(null);
  const [editMode, setEditMode] = React.useState(false);
  const [fullName, setFullName] = React.useState("");

  React.useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    setLoading(true);
    setError(null);
    try {
      const result = await getMyProfile();
      if (result.error) throw new Error(result.error);
      setProfile(result.data ?? null);
      setFullName(result.data?.fullName ?? "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load profile");
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    setSaveStatus(null);
    try {
      const result = await updateMyProfile({ fullName });
      if (result.error) throw new Error(result.error);
      setSaveStatus({ type: "success", message: "Profile updated successfully." });
      setEditMode(false);
      await loadProfile();
    } catch (err) {
      setSaveStatus({ type: "error", message: err instanceof Error ? err.message : "Failed to update profile" });
    } finally {
      setSaving(false);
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
          <span>Loading profile…</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-4 text-error-700 dark:text-error-400">
        {error}
        <Button variant="outline" size="sm" onClick={loadProfile} className="mt-3">
          Retry
        </Button>
      </div>
    );
  }

  const p = profile!;
  const initials = (p.fullName ?? "U")
    .split(" ")
    .map((n) => n.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="space-y-8">
      <PageHero
        title="Profile"
        description="View and edit your staff account details."
        imagePosition="none"
      />

      {saveStatus && (
        <div
          className={cn(
            "rounded-lg border p-4 text-sm flex items-start gap-3",
            saveStatus.type === "success"
              ? "border-success-200 bg-success-50 dark:bg-success-900/10 text-success-700 dark:text-success-400"
              : "border-error-200 bg-error-50 dark:bg-error-900/10 text-error-700 dark:text-error-400"
          )}
        >
          {saveStatus.type === "success" ? (
            <User className="h-4 w-4 shrink-0" />
          ) : (
            <Shield className="h-4 w-4 shrink-0" />
          )}
          <div>
            <p className="font-medium">{saveStatus.message}</p>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 shadow-sm dark:border-neutral-800 overflow-hidden">
        <div className="border-b border-border-subtle dark:border-neutral-800 p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400 text-2xl font-bold">
                {initials}
              </div>
              <div>
                <h1 className="text-lg font-semibold text-text-primary">{p.fullName ?? "Unnamed User"}</h1>
                <p className="text-sm text-text-secondary">{p.email ?? "No email"}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {p.roles.map((role) => (
                <span
                  key={role}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-brand-100 text-brand-700 dark:bg-brand-950/20 dark:text-brand-400"
                >
                  <Shield className="h-3 w-3 shrink-0" /> {role.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6">
          <SectionTitle title="Account Details" textAlign="left" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Full Name</label>
              {editMode ? (
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="bg-input"
                  autoFocus
                />
              ) : (
                <p className="text-text-primary">{p.fullName ?? "—"}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Email</label>
              <p className="text-text-primary">{p.email ?? "—"}</p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Member Since</label>
              <p className="text-text-primary">{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "—"}</p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Last Sign-In</label>
              <p className="text-text-primary">{p.lastSignInAt ? new Date(p.lastSignInAt).toLocaleString() : "—"}</p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Role(s)</label>
              <div className="flex flex-wrap gap-2">
                {p.roles.map((role) => (
                  <span key={role} className="text-xs text-text-secondary">
                    {role}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Profile Visibility</label>
              <p className="text-text-primary">{p.isPublic ? "Public" : "Private"}</p>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3">
            {editMode ? (
              <>
                <Button onClick={handleSave} disabled={saving} className="flex-1">
                  {saving ? "Saving…" : "Save Changes"}
                </Button>
                <Button variant="outline" onClick={() => { setEditMode(false); setFullName(p.fullName ?? ""); }} className="shrink-0">
                  Cancel
                </Button>
              </>
            ) : (
              <Button onClick={() => setEditMode(true)} className="flex-1">
                <User className="h-4 w-4 mr-2" /> Edit Profile
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
