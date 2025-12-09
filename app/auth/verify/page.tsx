import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import VerifyEmailPage from "@/views/auth/VerifyEmailPage";

export const metadata: Metadata = {
  title: "Verify Email",
  description: "Verify your email address to activate your Xpensio account",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function VerifyEmail() {
  const currentUser = await getCurrentUser();

  // Redirect if already logged in (verification status checked in component)
  if (currentUser) {
    if (currentUser.role === "admin") {
      redirect("/admin");
    } else {
      redirect("/dashboard");
    }
  }

  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <VerifyEmailPage />
    </Suspense>
  );
}

