import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import UserSettings from "@/views/UserSettings";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage your account settings and security preferences",
};

export default async function SettingsPage() {
  const currentUser = await getCurrentUser();

  // Redirect if not authenticated
  if (!currentUser) {
    redirect("/auth/login");
  }

  return <UserSettings />;
}


