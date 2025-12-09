import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import ResetPasswordPage from "@/views/auth/ResetPasswordPage";

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Set a new password for your Xpensio account",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ResetPassword({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; email?: string }>;
}) {
  const params = await searchParams;
  const currentUser = await getCurrentUser();

  // Allow if has valid reset token, otherwise redirect if logged in
  if (currentUser && !params.token) {
    if (currentUser.role === "admin") {
      redirect("/admin");
    } else {
      redirect("/dashboard");
    }
  }

  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <ResetPasswordPage />
    </Suspense>
  );
}

