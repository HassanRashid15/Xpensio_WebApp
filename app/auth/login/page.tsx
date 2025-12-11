import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import LoginPage from "@/views/auth/LoginPage";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to your Xpensio account to access your financial dashboard",
};

export default async function Login() {
  const currentUser = await getCurrentUser();

  // Redirect if already logged in - all users go to admin dashboard
  if (currentUser) {
    redirect("/admin");
  }

  return <LoginPage />;
}

