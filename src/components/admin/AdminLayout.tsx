"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, BarChart3, FileText, Users, Settings, Shield, LogOut, Mail, ListChecks } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { AdminHeader } from "./AdminHeader";
import { cn } from "@/lib/utils";
import { signOut } from "@/app/staff-portal/(auth)/login/action";

const NAV_ITEMS = [
  { href: "/staff-portal", label: "Dashboard", icon: LayoutDashboard },
  { href: "/staff-portal/campaigns", label: "Campaigns", icon: FileText },
  { href: "/staff-portal/enquiries", label: "Enquiries", icon: Mail },
  { href: "/staff-portal/users", label: "Users", icon: Shield },
  { href: "/staff-portal/audit-logs", label: "Audit Logs", icon: ListChecks },
  { href: "/staff-portal/reports", label: "Reports", icon: BarChart3 },
  { href: "/staff-portal/settings", label: "Settings", icon: Settings },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="min-h-screen bg-background text-text-primary">
      <div className="hidden lg:block"><SiteHeader /></div>
      <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface/95 backdrop-blur">
        <div className="mx-auto max-w-[120rem] px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white">
                <span className="text-xs font-bold">C</span>
              </div>
              <span className="text-sm font-semibold tracking-tight">CALLBACX Admin</span>
            </div>
            <nav className="flex items-center gap-1 overflow-x-auto">
              {NAV_ITEMS.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap",
                      isActive
                        ? "bg-brand-50 text-brand-600 dark:bg-brand-950/20 dark:text-brand-400"
                        : "text-text-secondary hover:text-text-primary hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="ml-auto flex items-center gap-2">
              <button
                onClick={async () => { await signOut(); }}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-error-600 hover:bg-error-50"
              >
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
          </div>
        </div>
      </header>
      <AdminHeader isCollapsed={false} onToggleSidebar={() => {}} />
      <main className="flex-1 overflow-y-auto bg-neutral-50/30 dark:bg-neutral-950/30 p-4 lg:p-6">
        <div className="mx-auto max-w-[120rem] px-4 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
