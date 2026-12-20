"use client";

import { Moon, Sun } from "lucide-react";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

type AdminTheme = "dark" | "light";

const ADMIN_THEME_KEY = "adminTheme";
const themeListeners = new Set<() => void>();

function getThemeSnapshot(): AdminTheme {
  return localStorage.getItem(ADMIN_THEME_KEY) === "light" ? "light" : "dark";
}

function getThemeServerSnapshot(): AdminTheme {
  return "dark";
}

function subscribeToTheme(listener: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === ADMIN_THEME_KEY) listener();
  };

  themeListeners.add(listener);
  window.addEventListener("storage", handleStorage);
  return () => {
    themeListeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function setStoredTheme(theme: AdminTheme) {
  localStorage.setItem(ADMIN_THEME_KEY, theme);
  themeListeners.forEach((listener) => listener());
}

export default function AdminShell({
  displayName,
  children,
}: {
  displayName: string;
  children: React.ReactNode;
}) {
  const [signingOut, setSigningOut] = useState(false);
  const theme = useSyncExternalStore(subscribeToTheme, getThemeSnapshot, getThemeServerSnapshot);
  const isDark = theme === "dark";

  return (
    <div
      className={`min-h-screen ${isDark ? "admin-theme-dark bg-black text-white" : "admin-theme-light bg-neutral-50 text-neutral-950"}`}
    >
      <header
        className={`w-full ${isDark ? "bg-linear-to-b from-neutral-900/60 to-black border-neutral-800/40" : "bg-white border-neutral-200"} border-b shadow-lg`}
      >
        <div className="mx-auto w-full flex flex-col sm:flex-row items-center justify-between gap-4 py-4 px-4">
          <div className="text-center sm:text-left">
            <div
              className={`inline-block px-4 py-2 border rounded-lg ${
                isDark
                  ? "border-neutral-700/50 bg-neutral-900/50"
                  : "border-neutral-300/60 bg-neutral-100/80"
              }`}
            >
              <span
                className={`text-sm tracking-wide ${
                  isDark ? "text-neutral-200" : "text-neutral-700"
                }`}
              >
                Welcome{" "}
                <strong className={isDark ? "text-neutral-100" : "text-neutral-900"}>
                  {displayName}
                </strong>
              </span>
            </div>
          </div>

          <div className="flex flex-col w-full sm:w-auto sm:flex-row gap-2">
            <button
              type="button"
              onClick={() => setStoredTheme(isDark ? "light" : "dark")}
              className={`h-10 px-3 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2 ${
                isDark
                  ? "bg-neutral-800 hover:bg-neutral-700 text-neutral-300"
                  : "bg-neutral-200 hover:bg-neutral-300 text-neutral-700"
              }`}
              title="Toggle theme"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              className={`px-4 py-2 rounded-lg text-sm font-semibold
          text-center w-full sm:w-auto transition-colors h-10 flex items-center justify-center
          focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
            isDark
              ? "bg-neutral-700 hover:bg-neutral-600 active:bg-neutral-500 text-white focus-visible:ring-neutral-500/70 focus-visible:ring-offset-black"
              : "bg-neutral-300 hover:bg-neutral-400 active:bg-neutral-500 text-neutral-950 focus-visible:ring-neutral-400/70 focus-visible:ring-offset-neutral-50"
          }
        `}
              href="/"
            >
              View Changes
            </Link>

            <form action="/auth/logout" method="post" onSubmit={() => setSigningOut(true)}>
              <button
                type="submit"
                disabled={signingOut}
                className={`h-10 px-4 rounded-lg text-sm font-semibold transition-colors
            disabled:opacity-70 disabled:cursor-not-allowed
            focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
              isDark
                ? "bg-neutral-100 text-black hover:bg-neutral-200 focus-visible:ring-neutral-300/70 focus-visible:ring-offset-black"
                : "bg-neutral-950 text-white hover:bg-neutral-800 focus-visible:ring-neutral-700/70 focus-visible:ring-offset-neutral-50"
            }
          `}
              >
                {signingOut ? "Logging out..." : "Logout"}
              </button>
            </form>
          </div>
        </div>
      </header>

      <main id="main-content">{children}</main>
    </div>
  );
}
