"use client";

import { Moon, Sun } from "lucide-react";
import { useAppTheme } from "@/components/providers";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useAppTheme();

  if (!resolvedTheme) {
    return (
      <button
        type="button"
        aria-label="Toggle theme"
        className="inline-flex size-9 items-center justify-center rounded-md border"
        disabled
      />
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex size-9 items-center justify-center rounded-md border hover:bg-accent"
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
