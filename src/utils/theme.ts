import { useCallback, useEffect, useState } from "react";

/* ==========================================================================
   ZeroSum — Theme (Light / Dark) helpers
   - Independent storage key `zerosum_theme_v1` (never touches emg_* progress).
   - First visit respects `prefers-color-scheme`; afterwards the saved choice wins.
   - index.html applies the same logic inline before React loads (no flash).
   ========================================================================== */

export const THEME_STORAGE_KEY = "zerosum_theme_v1";
export const THEME_CHANGED_EVENT = "zerosum:theme-changed";

export type ThemeMode = "light" | "dark";

export const THEME_COLOR_LIGHT = "#047857";
export const THEME_COLOR_DARK = "#0A1A17";

export function getStoredTheme(): ThemeMode | null {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === "light" || raw === "dark") return raw;
  } catch {
    // Storage unavailable — fall back to system preference.
  }
  return null;
}

export function getSystemTheme(): ThemeMode {
  try {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  } catch {
    return "light";
  }
}

export function getInitialTheme(): ThemeMode {
  return getStoredTheme() ?? getSystemTheme();
}

export function applyTheme(theme: ThemeMode): void {
  try {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    const meta = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    );
    if (meta) {
      meta.setAttribute(
        "content",
        theme === "dark" ? THEME_COLOR_DARK : THEME_COLOR_LIGHT,
      );
    }
  } catch {
    // Non-DOM environment (tests) — ignore.
  }
}

export function persistTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage unavailable — theme still applies for this session.
  }
}

export function useTheme(): {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
} {
  const [theme, setThemeState] = useState<ThemeMode>(() => getInitialTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    const sync = () => {
      const next = getStoredTheme();
      if (next && next !== theme) setThemeState(next);
    };
    const onCustom = () => sync();
    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY) sync();
    };
    window.addEventListener(THEME_CHANGED_EVENT, onCustom);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(THEME_CHANGED_EVENT, onCustom);
      window.removeEventListener("storage", onStorage);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme]);

  const setTheme = useCallback((next: ThemeMode) => {
    persistTheme(next);
    applyTheme(next);
    setThemeState(next);
    try {
      window.dispatchEvent(new Event(THEME_CHANGED_EVENT));
    } catch {
      // Ignore dispatch errors in restricted contexts.
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((previous) => {
      const next: ThemeMode = previous === "dark" ? "light" : "dark";
      persistTheme(next);
      applyTheme(next);
      try {
        window.dispatchEvent(new Event(THEME_CHANGED_EVENT));
      } catch {
        // Ignore dispatch errors in restricted contexts.
      }
      return next;
    });
  }, []);

  return { theme, toggleTheme, setTheme };
}
