"use client";

import * as React from "react";
import { sendPasswordResetEmail } from "@/app/staff-portal/(app)/users/action";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Shield } from "lucide-react";

export default function ForgotPasswordPage() {
  const [msg, setMsg] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setError(null);

    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const email = String(formData.get("email") ?? "").trim();

    if (!email) {
      setError("Email is required.");
      return;
    }

    try {
      setSubmitting(true);
      const result = await sendPasswordResetEmail(email);
      if (result.error) {
        setError(result.error);
      } else {
        setMsg("Password reset link sent to your email.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send reset link.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2">
            <Shield className="h-6 w-6 text-brand-600 dark:text-brand-400" />
            <h1 className="text-2xl font-bold text-text-primary tracking-tight">
              Forgot Password
            </h1>
          </div>
          <p className="mt-2 text-text-secondary text-sm">
            Enter your email to receive a password reset link
          </p>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-text-primary">
                Email address
              </label>
              <Input
                type="email"
                name="email"
                required
                autoComplete="email"
                placeholder="admin@example.com"
                className="bg-input"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-4 text-error-700 dark:text-error-400 text-sm">
                {error}
              </div>
            )}

            {msg && (
              <div className="rounded-lg border border-sage-200 bg-sage-50 dark:bg-sage-900/10 p-4 text-sage-700 dark:text-sage-400 text-sm">
                {msg}
              </div>
            )}

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? "Sending…" : "Send Reset Link"}
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-text-tertiary">
          <a href="/staff-portal/login" className="underline">Back to sign in</a>
        </p>
      </div>
    </div>
  );
}