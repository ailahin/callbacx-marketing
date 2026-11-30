"use client";

import * as React from "react";
import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  FileText,
  Mail,
  Shield,
  ListChecks,
  BarChart3,
  Settings,
  Users,
  LogOut,
  X,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AdminSidebar } from "./AdminSidebar";
import { signOut } from "@/app/staff-portal/(auth)/login/action";

const NAV_ITEMS = [
  { href: "/staff-portal", label: "Dashboard", icon: LayoutDashboard },
  { href: "/staff-portal/campaigns", label: "Campaigns", icon: FileText },
  { href: "/staff-portal/enquiries", label: "Enquiries", icon: Mail },
  { href: "/staff-portal/users", label: "Users", icon: Shield },
  { href: "/staff-portal/audit-logs", label: "Audit Logs", icon: ListChecks },
  { href: "/staff-portal/reports", label: "Reports", icon: BarChart3 },
  { href: "/staff-portal/settings", label: "Settings", icon: Settings },
  { href: "/staff-portal/profile", label: "Profile", icon: Users },
  { href: "/staff-portal/security", label: "Security", icon: Shield },
];

interface AdminLayoutProps {
  children: React.ReactNode;
  userName?: string;
  userRole?: string;
}

function MobileDrawer({
  isOpen,
  onClose,
  userName,
  userRole,
}: {
  isOpen: boolean;
  onClose: () => void;
  userName?: string;
  userRole?: string;
}) {
  const pathname = usePathname();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex lg:hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Drawer panel */}
      <aside className="relative w-72 bg-surface dark:bg-surface border-r border-border-subtle dark:border-neutral-800 flex flex-col shadow-2xl">
        <div className="flex items-center justify-between h-14 px-4 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center text-white shadow-lg shadow-brand/20">
              <span className="text-xs font-bold">C</span>
            </div>
            <span className="text-sm font-semibold text-text-primary tracking-tight">CALLBACX Admin</span>
          </div>
          <button onClick={onClose} className="p-2 rounded-md text-text-tertiary hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors block",
                  isActive
                    ? "bg-brand-50 dark:bg-brand-950/20 text-brand-600 dark:text-brand-400 shadow-sm shadow-brand/10"
                    : "text-text-secondary hover:text-text-primary hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                )}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto p-4 space-y-2 border-t border-border-subtle dark:border-neutral-800">
          <div className="px-2 space-y-1">
            <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-neutral-50/50 dark:bg-neutral-800/30">
              <Shield className="h-4 w-4 text-brand-600 dark:text-brand-400 shrink-0" />
              <span className="text-xs text-text-tertiary">Secure admin</span>
            </div>
          </div>
          <Link
            href="/staff-portal/profile"
            onClick={onClose}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors block"
          >
            <Users className="h-5 w-5 shrink-0" />
            <span>Profile</span>
          </Link>
          <Link
            href="/staff-portal/security"
            onClick={onClose}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors block"
          >
            <Shield className="h-5 w-5 shrink-0" />
            <span>Security</span>
          </Link>
          <button
            onClick={async () => { await signOut(); }}
            className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-error-600 dark:text-error-400 hover:bg-error-50 dark:hover:bg-error-900/10 transition-colors"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </div>
  );
}

export function AdminLayout({
  children,
  userName = "Admin User",
  userRole = "Administrator",
}: AdminLayoutProps) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-background text-text-primary">
      {/* Mobile drawer */}
      <MobileDrawer
        isOpen={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        userName={userName}
        userRole={userRole}
      />

      {/* Desktop sidebar: fixed, full navigation lives here (hidden on mobile) */}
      <aside
        className={cn(
          "hidden lg:block fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border-subtle bg-surface dark:bg-surface dark:border-neutral-800 transition-all duration-300",
          sidebarCollapsed ? "lg:w-16 w-64" : "w-64"
        )}
      >
        <AdminSidebar
          isCollapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed((prev) => !prev)}
          userName={userName}
          userRole={userRole}
        />
      </aside>

      <div className="flex-1 relative min-h-screen">
        {/* Raw top bar: logo + mobile toggle + user controls. No nav links here. */}
        <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface/95 backdrop-blur md:backdrop-blur">
          <div className="mx-auto max-w-[120rem] px-4 sm:px-6 lg:px-8">
            <div className="flex h-16 items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center text-white shadow-lg shadow-brand/20">
                  <span className="text-xs font-bold">C</span>
                </div>
                <span className="text-sm font-semibold tracking-tight hidden sm:block">
                  CALLBACX Admin
                </span>
              </div>

              <div className="flex items-center gap-2">
                {/* Mobile menu toggle (opens drawer on mobile) */}
                <button
                  onClick={() => setMobileDrawerOpen((prev) => !prev)}
                  className="flex items-center justify-center p-2 rounded-md text-text-tertiary hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0 lg:hidden"
                  aria-label={mobileDrawerOpen ? "Close navigation" : "Open navigation"}
                >
                  <Menu className="h-5 w-5" />
                </button>

                <button
                  onClick={async () => { await signOut(); }}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-error-600 hover:bg-error-50 shrink-0"
                >
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-neutral-50/30 dark:bg-neutral-950/30">
          {/* Left padding on desktop so the fixed sidebar does not crop page content */}
          <div className="p-4 lg:p-6 lg:pl-[6rem] lg:pr-4">
            <div className="mx-auto max-w-[120rem] px-4 sm:px-6 lg:px-0">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
