import type { Metadata } from "next";
import { Suspense } from "react";
import Reset2FAPage from "@/views/auth/Reset2FAPage";

export const metadata: Metadata = {
  title: "Reset Two-Factor Authentication",
  description: "Reset your two-factor authentication",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Reset2FA() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <Reset2FAPage />
    </Suspense>
  );
}

