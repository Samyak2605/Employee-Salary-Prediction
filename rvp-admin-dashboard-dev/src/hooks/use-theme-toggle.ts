"use client";

import { useEffect, useState } from "react";

export function useThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const root = document.documentElement;
    const saved = localStorage.getItem("theme") as Theme | null;

    const userSystemThemeMediaQuery = window.matchMedia(
      "(prefers-color-scheme: dark)",
    );
    const userSystemTheme = userSystemThemeMediaQuery.matches
      ? "dark"
      : "light";

    const initial = saved ?? userSystemTheme;
    root.setAttribute("data-theme", initial);
    setTheme(initial);
  }, []);

  const toggleTheme = () => {
    const root = document.documentElement;
    const newTheme = theme === "light" ? "dark" : "light";

    root.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
    setTheme(newTheme);
  };

  return { theme, toggleTheme };
}
