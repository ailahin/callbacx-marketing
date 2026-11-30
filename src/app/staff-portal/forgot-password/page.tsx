"use client";
import * as React from "react";
import { resetPassword } from "../login/action";
import { Button } from "@/components/ui/Button";

export default function ForgotPasswordPage() {
  const [msg, setMsg] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null); setError(null);
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    try {
      setSubmitting(true);
      const result = await resetPassword(formData);
      if (result?.error) setError(result.error);
      if (result?.success) setMsg(result.success);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed.");
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-6">
        <h1 className="text-2xl font-bold text-center">Forgot password</h1>
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-6">
          <input type="email" name="email" required placeholder="Email" className="w-full rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm" />
          {error && <p className="text-sm text-red-600">{error}</p>}
          {msg && <p className="text-sm text-green-600">{msg}</p>}
          <Button type="submit" disabled={submitting} className="w-full">{submitting ? "Sending…" : "Send reset link"}</Button>
        </form>
      </div>
    </div>
  );
}
