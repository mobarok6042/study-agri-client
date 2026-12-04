import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { getTheme, saveTheme } from "@/lib/theme.js";

// Floating light / dark switch in the bottom-right corner of every page.
export default function ThemeToggle() {
  const [theme, setTheme] = useState(getTheme);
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
      className="glass fixed right-5 bottom-5 z-50 flex size-12 items-center justify-center rounded-full text-brand transition-transform hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  );
}
