import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import ForgotPasswordPage from "@/views/auth/ForgotPasswordPage";

export const metadata: Metadata = {
  title: "Forgot Password",
  description: "Reset your Xpensio account password",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ForgotPassword() {
  const currentUser = await getCurrentUser();

  // Redirect if already logged in
  if (currentUser) {
    if (currentUser.role === "admin") {
      redirect("/admin");
    } else {
      redirect("/dashboard");
    }
  }

  return <ForgotPasswordPage />;
}

