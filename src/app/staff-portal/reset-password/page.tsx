"use client";
import * as React from "react";
import { updatePassword } from "../login/action";
import { Button } from "@/components/ui/Button";

export default function ResetPasswordPage() {
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    try {
      setSubmitting(true);
      const result = await updatePassword(formData);
      if (result?.error) setError(result.error);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed.");
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-6">
        <h1 className="text-2xl font-bold text-center">Reset password</h1>
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-6">
          <input type="password" name="password" required placeholder="New password" className="w-full rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm" />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" disabled={submitting} className="w-full">{submitting ? "Updating…" : "Update password"}</Button>
        </form>
      </div>
    </div>
  );
}
