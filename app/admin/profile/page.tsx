import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import ProfilePage from "@/views/ProfilePage";

export const metadata: Metadata = {
  title: "Admin Profile",
  description: "View and manage your admin profile information",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminProfile() {
  const currentUser = await getCurrentUser();

  // Redirect if not authenticated
  if (!currentUser) {
    redirect("/auth/login");
  }

  // Redirect if not admin or superadmin
  if (!isAdmin(currentUser)) {
    redirect("/admin");
  }

  return <ProfilePage />;
}

