import { useLayoutEffect, useState } from "react";

export type Theme = "dark" | "light";

const themeStorageKey = "travel-map-theme";

function resolveInitialTheme(): Theme {
  try {
    const storedTheme = window.localStorage.getItem(themeStorageKey);
    if (storedTheme === "dark" || storedTheme === "light") {
      return storedTheme;
    }
  } catch {
    // Fall through to the operating-system preference.
  }

  if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;

  const themeColor = theme === "dark" ? "#091316" : "#F4F1EA";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeColor);
}

export function initializeTheme() {
  const theme = resolveInitialTheme();
  applyTheme(theme);
  return theme;
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(resolveInitialTheme);

  useLayoutEffect(() => {
    applyTheme(theme);

    try {
      window.localStorage.setItem(themeStorageKey, theme);
    } catch {
      // The selected theme still applies for this session.
    }
  }, [theme]);

  return {
    theme,
    toggleTheme: () => setTheme((currentTheme) => (currentTheme === "light" ? "dark" : "light")),
  };
}
