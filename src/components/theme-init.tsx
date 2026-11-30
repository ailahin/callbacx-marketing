"use client";

import { useLayoutEffect } from "react";

/**
 * ThemeInit runs the no-flash theme initialization on the client before paint,
 * replacing the inline <script> tag that React warns about.
 */
export function ThemeInit() {
  useLayoutEffect(() => {
    try {
      const t = localStorage.getItem("callbacxmarketing-theme") || "system";
      const r =
        t === "system"
          ? window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light"
          : t;
      document.documentElement.setAttribute("data-theme", r);
    } catch {
      // no-op
    }
  }, []);

  return null;
}
