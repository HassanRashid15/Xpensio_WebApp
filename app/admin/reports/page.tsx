import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AdminReportsPage from "@/views/admin/AdminReportsPage";

export const metadata: Metadata = {
  title: "Admin - Financial Reports",
  description: "View comprehensive financial reports across the platform",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminReports() {
  const currentUser = await getCurrentUser();

  // Redirect if not authenticated
  if (!currentUser) {
    redirect("/auth/login");
  }

  // Redirect if not admin
  if (currentUser.role !== "admin") {
    redirect("/dashboard");
  }

  return <AdminReportsPage />;
}

