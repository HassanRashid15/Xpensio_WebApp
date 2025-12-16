"use client";

import { createContext, useContext, useState, useEffect, useRef, ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";

interface User {
  id: string;
  firstName?: string;
  lastName?: string;
  name: string; // Full name (firstName + lastName) for backward compatibility
  email: string;
  role: "admin" | "user" | "HR" | "superadmin";
  subscriptionPlan?: "starter" | "growth" | null;
  subscriptionStatus?: "active" | "inactive" | "expired" | "trial" | null;
  subscriptionExpiresAt?: string;
  subscriptionStartedAt?: string;
}

interface LoginResult {
  success: boolean;
  error?: string;
  requiresVerification?: boolean;
  requiresTwoFactor?: boolean;
  email?: string;
  user?: User;
  isLocked?: boolean;
  attemptsRemaining?: number;
  retryAfter?: number;
  tempToken?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Routes that require authentication
const PROTECTED_ROUTES = ["/admin", "/profile"];

// Routes only for unauthenticated users
const AUTH_ROUTES = ["/auth/login", "/auth/register", "/auth/verify", "/auth/forgot-password", "/auth/reset-password"];

// Routes that require admin role
const ADMIN_ROUTES = ["/admin"];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const hasCheckedAuth = useRef(false);

  // Check authentication status on mount
  useEffect(() => {
    // Only check auth once on mount to avoid unnecessary requests
    // Note: Browser console may show 401 errors when not logged in - this is expected
    if (!hasCheckedAuth.current) {
      hasCheckedAuth.current = true;
      refreshUser();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Route protection logic
  useEffect(() => {
    if (isLoading) return;

    const isProtectedRoute = PROTECTED_ROUTES.some(route => pathname?.startsWith(route));
    const isAuthRoute = AUTH_ROUTES.some(route => pathname?.startsWith(route));
    const isAdminRoute = ADMIN_ROUTES.some(route => pathname?.startsWith(route));

    // If user is authenticated and tries to access auth routes (login, register, etc.)
    if (user && isAuthRoute) {
      // Redirect all users to admin dashboard (use replace to avoid adding to history)
      router.replace("/admin");
      return;
    }

    // If user is not authenticated and tries to access protected routes
    if (!user && isProtectedRoute) {
      router.replace("/auth/login");
      return;
    }

    // If non-admin user tries to access admin routes, allow access (all users use admin dashboard)
    // No redirect needed

    // If user is not authenticated and tries to access admin routes
    if (!user && isAdminRoute) {
      router.replace("/auth/login");
      return;
    }
  }, [user, isLoading, pathname, router]);

  const refreshUser = async () => {
    try {
      const response = await fetch("/api/auth/me", {
        credentials: "include", // Ensure cookies are sent
      });
      
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      } else {
        // 401 and 404 are expected when there's no auth token or user doesn't exist
        // Note: Browser dev tools will still show these in the console - this is normal
        // and cannot be suppressed. The application handles these errors gracefully.
        if (response.status !== 401 && response.status !== 404) {
          console.error("Failed to fetch user:", response.status, response.statusText);
        }
        setUser(null);
      }
    } catch (error) {
      // Silently handle expected network errors
      if (error instanceof TypeError && error.message.includes("fetch")) {
        // Network error during navigation - silently handle
        setUser(null);
      } else {
        // Only log truly unexpected errors
        console.error("Failed to fetch user:", error);
        setUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<LoginResult> => {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include", // Ensure cookies are sent and received
      });

      const data = await response.json();

      // Don't log expected 401 errors (invalid credentials)
      if (!response.ok && response.status !== 401 && response.status !== 403 && response.status !== 429 && response.status !== 423) {
        console.error("Login error:", response.status, data);
      }

      if (response.ok) {
        // Check if 2FA is required
        if (data.requiresTwoFactor) {
          return {
            success: false,
            requiresTwoFactor: true,
            email: data.email,
            tempToken: data.tempToken,
          };
        }
        setUser(data.user);
        return { success: true, user: data.user };
      } else if (response.status === 403 && data.requiresVerification) {
        return { 
          success: false, 
          error: data.error, 
          requiresVerification: true, 
          email: data.email 
        };
      } else if (response.status === 429 || response.status === 423) {
        return { 
          success: false, 
          error: data.error,
          isLocked: true,
          retryAfter: data.retryAfter,
        };
      } else {
        return { 
          success: false, 
          error: data.error,
          attemptsRemaining: data.attemptsRemaining,
        };
      }
    } catch (error) {
      console.error("Login error:", error);
      return { success: false, error: "An unexpected error occurred" };
    }
  };

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", { 
        method: "POST",
        credentials: "include", // Ensure cookies are sent
      });
      setUser(null);
      router.push("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
