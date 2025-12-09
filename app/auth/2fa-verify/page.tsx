import type { Metadata } from "next";
import { Suspense } from "react";
import TwoFactorVerifyPage from "@/views/auth/TwoFactorVerifyPage";

export const metadata: Metadata = {
  title: "Two-Factor Authentication",
  description: "Verify your two-factor authentication code",
  robots: {
    index: false,
    follow: false,
  },
};

export default function TwoFactorVerify() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <TwoFactorVerifyPage />
    </Suspense>
  );
}

