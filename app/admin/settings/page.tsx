import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AdminSettings from "@/views/admin/AdminSettings";

export const metadata: Metadata = {
  title: "Admin Settings",
  description: "Manage your admin account settings and security preferences",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function Settings() {
  const currentUser = await getCurrentUser();

  // Redirect if not authenticated
  if (!currentUser) {
    redirect("/auth/login");
  }

  // Redirect if not admin
  if (currentUser.role !== "admin") {
    redirect("/dashboard");
  }

  return <AdminSettings />;
}

