"use server";

import { cookies } from "next/headers";

export type Theme = "light" | "dark";

const THEME_COOKIE_NAME = "theme";
const THEME_COOKIE_OPTIONS = {
  httpOnly: false, // Needs to be accessible from client-side JS
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 60 * 60 * 24 * 365, // 1 year
  path: "/",
};

/**
 * Get theme from cookies (server-side)
 */
export async function getTheme(): Promise<Theme | null> {
  try {
    const cookieStore = await cookies();
    const theme = cookieStore.get(THEME_COOKIE_NAME)?.value as Theme | undefined;
    return theme || null;
  } catch (error) {
    // If cookies() fails (e.g., in edge runtime or during build), return null
    console.error("Failed to get theme from cookies:", error);
    return null;
  }
}

/**
 * Set theme in cookies (server-side)
 */
export async function setTheme(theme: Theme): Promise<void> {
  try {
    const cookieStore = await cookies();
    cookieStore.set(THEME_COOKIE_NAME, theme, THEME_COOKIE_OPTIONS);
  } catch (error) {
    // If cookies() fails, log error but don't throw
    console.error("Failed to set theme in cookies:", error);
  }
}


