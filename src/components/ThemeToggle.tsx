"use client";

import { useEffect, useState } from "react";

const THEME_KEY = "techblog_theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const saved = window.localStorage.getItem(THEME_KEY);
    const initial = saved === "light" ? "light" : "dark";
    setTheme(initial);
    document.documentElement.setAttribute("data-theme", initial);
  }, []);

  function handleToggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    window.localStorage.setItem(THEME_KEY, next);
  }

  return (
    <button
      type="button"
      data-theme-toggle
      onClick={handleToggle}
      aria-label="Chuyển giao diện sáng hoặc tối"
      title="Chuyển giao diện"
    >
      {theme === "dark" ? "☀ Sáng" : "☾ Tối"}
    </button>
  );
}
