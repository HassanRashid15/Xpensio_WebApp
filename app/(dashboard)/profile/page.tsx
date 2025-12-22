import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import ProfilePage from "@/views/ProfilePage";

export const metadata: Metadata = {
  title: "Profile",
  description: "View and manage your profile information",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function Profile() {
  const currentUser = await getCurrentUser();

  // Redirect if not authenticated
  if (!currentUser) {
    redirect("/auth/login");
  }

  return <ProfilePage />;
}















