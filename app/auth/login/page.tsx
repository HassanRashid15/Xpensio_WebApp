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

  // Redirect if already logged in
  if (currentUser) {
    if (currentUser.role === "admin") {
      redirect("/admin");
    } else {
      redirect("/dashboard");
    }
  }

  return <LoginPage />;
}

