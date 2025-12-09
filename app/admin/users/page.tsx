import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import UsersPage from "@/views/admin/UsersPage";

export const metadata: Metadata = {
  title: "User Management",
  description: "Manage all users in the system",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminUsers() {
  const currentUser = await getCurrentUser();

  // Redirect if not authenticated
  if (!currentUser) {
    redirect("/auth/login");
  }

  // Redirect if not admin
  if (currentUser.role !== "admin") {
    redirect("/dashboard");
  }

  return <UsersPage />;
}

