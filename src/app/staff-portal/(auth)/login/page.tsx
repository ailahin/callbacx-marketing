"use client";

import * as React from "react";
import { signIn } from "./action";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Shield, Eye, EyeOff } from "lucide-react";

export default function StaffLoginPage() {
  const [showPassword, setShowPassword] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [isPending, setIsPending] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    setIsPending(true);

    const formData = new FormData(e.currentTarget);

    try {
      const result = await signIn(formData);
      if (result?.error) {
        setFormError(result.error);
      }
    } catch (error) {
      if (isRedirectError(error)) {
        throw error; // Re-throw redirect errors so Next.js can handle them
      }
      setFormError(error instanceof Error ? error.message : "Sign-in failed.");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2">
            <Shield className="h-6 w-6 text-brand-600 dark:text-brand-400" />
            <h1 className="text-2xl font-bold text-text-primary tracking-tight">
              Staff Portal
            </h1>
          </div>
          <p className="mt-2 text-text-secondary text-sm">
            Sign in to access the staff portal
          </p>
          <p className="mt-1 text-xs text-text-tertiary">
            Authorized staff only. Your session is secured with Supabase Auth.
          </p>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-text-primary">
                Email address
              </label>
              <input
                type="email"
                name="email"
                required
                autoComplete="email"
                className="flex w-full rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="admin@example.com"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-text-primary">
                Password
              </label>
              <Input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                rightIcon={showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                onRightIconClick={(e) => { e.preventDefault(); setShowPassword((prev) => !prev); }}
              />
            </div>

            {formError && (
              <Alert variant="destructive">
                <AlertTitle>Sign-in failed</AlertTitle>
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" disabled={isPending} className="w-full">
              {isPending ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-text-tertiary">
          <a href="/staff-portal/forgot-password" className="underline">Forgot password?</a>
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Alert components (inline)
// ---------------------------------------------------------------------------

interface AlertProps {
  variant?: "default" | "destructive" | "success";
  children: React.ReactNode;
}

function Alert({ variant = "default", children }: AlertProps) {
  const variants: Record<string, string> = {
    default:
      "border-border-subtle bg-neutral-50/50 dark:bg-neutral-800/30 text-text-secondary dark:text-text-secondary",
    destructive:
      "border-error-200 bg-error-50 dark:bg-error-900/10 text-error-700 dark:text-error-400",
    success:
      "border-sage-200 bg-sage-50 dark:bg-sage-900/10 text-sage-700 dark:text-sage-400",
  };
  return (
    <div className={`rounded-lg border p-4 flex items-center gap-3 text-sm ${variants[variant]}`}>
      {children}
    </div>
  );
}

function AlertTitle({ children }: { children: React.ReactNode }) {
  return <span className="font-semibold">{children}</span>;
}

function AlertDescription({ children }: { children: React.ReactNode }) {
  return <span className="block mt-1">{children}</span>;
}
