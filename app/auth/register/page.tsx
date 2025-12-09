import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import RegisterPage from "@/views/auth/RegisterPage";

export const metadata: Metadata = {
  title: "Sign Up",
  description: "Create your free Xpensio account and start managing your finances today",
};

export default async function Register() {
  const currentUser = await getCurrentUser();

  // Redirect if already logged in
  if (currentUser) {
    if (currentUser.role === "admin") {
      redirect("/admin");
    } else {
      redirect("/dashboard");
    }
  }

  return <RegisterPage />;
}

