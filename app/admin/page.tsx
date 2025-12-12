import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import AdminDashboard from "@/views/admin/AdminDashboard";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description: "Admin dashboard for managing Xpensio application",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function Admin() {
  const currentUser = await getCurrentUser();

  // Redirect if not authenticated
  if (!currentUser) {
    redirect("/auth/login");
  }

  // Redirect if not admin or superadmin
  if (!isAdmin(currentUser)) {
    redirect("/admin");
  }

  return <AdminDashboard />;
}

