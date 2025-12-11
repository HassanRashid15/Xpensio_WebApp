"use client";

import { createContext, useContext, useEffect, useState, ReactNode, useTransition } from "react";
import { setTheme as setThemeAction, type Theme } from "@/actions/theme";

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children, initialTheme }: { children: ReactNode; initialTheme?: Theme | null }) {
  const [theme, setThemeState] = useState<Theme>(initialTheme || "light");
  const [mounted, setMounted] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setMounted(true);
    // Get theme from cookies or use initialTheme from server
    const getCookieTheme = () => {
      const cookies = document.cookie.split(";");
      const themeCookie = cookies.find((c) => c.trim().startsWith("theme="));
      if (themeCookie) {
        return themeCookie.split("=")[1] as Theme;
      }
      return null;
    };

    const cookieTheme = getCookieTheme();
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    
    const finalTheme = cookieTheme || initialTheme || (prefersDark ? "dark" : "light");
    setThemeState(finalTheme);
    
    // Apply theme to HTML element
    const root = document.documentElement;
    if (finalTheme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [initialTheme]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    
    // Update cookie via server action
    startTransition(() => {
      setThemeAction(newTheme);
    });
    
    // Also set cookie on client for immediate access
    document.cookie = `theme=${newTheme}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax${process.env.NODE_ENV === "production" ? "; Secure" : ""}`;
    
    // Apply theme to HTML element
    const root = document.documentElement;
    if (newTheme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  };

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
  };

  // Always provide context, even before mounted to prevent errors
  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}

