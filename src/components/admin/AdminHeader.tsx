"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import {
  Bell,
  User,
  Moon,
  Sun,
  Search,
  Menu,
  MoreVertical,
  Shield,
  Download,
  LogOut,
  Eye,
  EyeOff,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut } from "@/app/staff-portal/(auth)/login/action";
import { useTheme } from "@/context/ThemeProvider";
import { useRouter } from "next/navigation";

interface AdminHeaderProps {
  isCollapsed: boolean;
  onToggleSidebar: () => void;
  userName?: string;
  userRole?: string;
  onSearch?: (query: string) => void;
}

export function AdminHeader({
  isCollapsed,
  onToggleSidebar,
  userName = "Admin User",
  userRole = "Administrator",
  onSearch,
}: AdminHeaderProps) {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const { toggleTheme, resolvedTheme } = useTheme();
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sessionReady, setSessionReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuthenticated(!!session);
      setSessionReady(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    onSearch?.(e.target.value);
  };

  const toggleSearch = () => {
    setShowSearch((prev) => !prev);
    if (!showSearch) setSearchQuery("");
  };

  const activeItem = [
    { href: "/staff-portal", label: "Dashboard" },
    { href: "/staff-portal/campaigns", label: "Campaigns" },
    { href: "/staff-portal/reports", label: "Reports" },
    { href: "/staff-portal/settings", label: "Settings" },
  ].find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));

  if (!sessionReady) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-4 border-b border-border-subtle bg-background/80 backdrop-blur-md dark:bg-surface/80 dark:border-neutral-800">
      <button
        onClick={onToggleSidebar}
        className="inline-flex items-center justify-center p-2 rounded-md text-text-tertiary hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0"
        aria-label={isCollapsed ? "Expand navigation" : "Collapse navigation"}
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="flex-1 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-success-500" />
            <span className="text-xs font-medium text-text-primary tracking-tight">
              {activeItem?.label ?? "Admin"}
            </span>
          </div>
          <div className="h-4 w-px bg-border-subtle" />

          {isAuthenticated && (
            <div className="relative">
              <button
                onClick={toggleSearch}
                className="p-2 rounded-md text-text-tertiary hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                aria-label={showSearch ? "Hide search" : "Search campaigns"}
              >
                {showSearch ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </button>
              {showSearch && (
                <div className="absolute left-0 top-full mt-1 w-64 rounded-lg border border-border-subtle bg-background dark:bg-surface shadow-xl dark:border-neutral-800 z-50">
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    placeholder="Search campaigns…"
                    className="w-full pl-3 pr-9 h-9 rounded-lg border-none bg-transparent text-xs font-medium text-text-primary focus:outline-none placeholder:text-text-tertiary"
                    maxLength={100}
                    autoFocus
                  />
                  {searchQuery && (
                    <button
                      onClick={() => {
                        setSearchQuery("");
                        onSearch?.("");
                      }}
                      className="absolute right-2 top-2.5 text-text-tertiary hover:text-text-primary"
                      aria-label="Clear search"
                    >
                      <EyeOff className="h-4 w-4" />
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-md text-text-tertiary hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            aria-label={resolvedTheme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            title={resolvedTheme === "light" ? "Dark mode" : "Light mode"}
          >
            {resolvedTheme === "light" ? (
              <Moon className="h-5 w-5" />
            ) : (
              <Sun className="h-5 w-5" />
            )}
          </button>

          <button
            onClick={() => setNotificationsOpen((prev) => !prev)}
            className="relative p-2 rounded-md text-text-tertiary hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-1 right-1 flex h-2 w-2 items-center justify-center">
              <span className="flex h-full w-full rounded-full bg-error-500 text-[10px] text-white font-bold leading-none">
                3
              </span>
            </span>
          </button>

          <div
            className="relative inline-block"
            onMouseEnter={() => setUserMenuOpen(true)}
            onMouseLeave={() => setUserMenuOpen(false)}
          >
            <button
              className="flex items-center gap-2 pl-2 pr-1 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              aria-label="User profile"
            >
              <div className="w-8 h-8 rounded-full bg-brand-50 dark:bg-brand-950/20 flex items-center justify-center text-brand-600 dark:text-brand-400 font-semibold text-xs shadow-sm">
                {userName.charAt(0).toUpperCase()}
              </div>
              <div className={cn("hidden sm:block", userMenuOpen ? "block" : "hidden")}>
                <span className="text-xs font-medium text-text-primary block">{userName}</span>
                <span className="text-[10px] text-text-tertiary block">{userRole}</span>
              </div>
              <MoreVertical className="h-4 w-4" />
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-xl border border-border-subtle bg-background dark:bg-surface shadow-xl dark:border-neutral-800 py-2 z-50">
                <button
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm text-text-secondary hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  onClick={() => {
                    setUserMenuOpen(false);
                    router.push("/staff-portal/settings");
                  }}
                >
                  <User className="h-4 w-4" /> Profile
                </button>
                <button
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm text-text-secondary hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  onClick={() => {
                    setUserMenuOpen(false);
                    router.push("/staff-portal/settings");
                  }}
                >
                  <Shield className="h-4 w-4" /> Security
                </button>
                <button
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm text-text-secondary hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  onClick={() => {
                    setUserMenuOpen(false);
                    import("@/components/admin/export").then(({ exportToJson }) => {
                      exportToJson([{ label: "Export", value: "data" }], "callbacx-export");
                    });
                  }}
                >
                  <Download className="h-4 w-4" /> Export Data
                </button>
                <hr className="my-1 border-border-subtle" />
                <button className="flex w-full items-center gap-3 px-4 py-2 text-sm text-error-600 dark:text-error-400 hover:bg-error-50 dark:hover:bg-error-900/10 transition-colors" onClick={async () => {
                  await signOut();
                }}>
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
