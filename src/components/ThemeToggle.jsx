import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { getTheme, saveTheme } from "@/lib/theme.js";

// Light / dark switch, shown in the navbar.
export default function ThemeToggle() {
  // The prerender step runs without a page (no `document`), so the saved theme is only read in the browser.
  const [theme, setTheme] = useState(() => (typeof document === "undefined" ? "light" : getTheme()));
  const isDark = theme === "dark";

  function toggle() {
    const next = isDark ? "light" : "dark";
    saveTheme(next);
    setTheme(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Light theme" : "Dark theme"}
      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border bg-background/60 text-brand transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  );
}
