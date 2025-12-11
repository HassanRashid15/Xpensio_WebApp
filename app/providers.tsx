"use client";

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import type { Theme } from "@/app/actions/theme";

export function Providers({ children, initialTheme }: { children: React.ReactNode; initialTheme?: Theme | null }) {
  const [queryClient] = useState(() => new QueryClient());

  // Prevent body from getting padding-right/margin-right when dialogs/dropdowns open
  useEffect(() => {
    const preventRightSpacing = () => {
      const body = document.body;
      // Force remove any padding-right or margin-right
      if (body.style.paddingRight) {
        body.style.setProperty("padding-right", "0px", "important");
      }
      if (body.style.marginRight) {
        body.style.setProperty("margin-right", "0px", "important");
      }
    };

    // Run immediately
    preventRightSpacing();

    // Monitor for changes with higher priority
    const observer = new MutationObserver(() => {
      preventRightSpacing();
    });
    
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["style", "data-scroll-locked"],
      attributeOldValue: false,
    });

    // Also check more frequently to catch Radix UI's changes
    const interval = setInterval(preventRightSpacing, 50);

    // Listen for when data-scroll-locked is added/removed
    const handleAttributeChange = () => {
      setTimeout(preventRightSpacing, 0);
    };

    const attrObserver = new MutationObserver(handleAttributeChange);
    attrObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ["data-scroll-locked"],
    });

    return () => {
      observer.disconnect();
      attrObserver.disconnect();
      clearInterval(interval);
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider initialTheme={initialTheme}>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            {children}
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}






