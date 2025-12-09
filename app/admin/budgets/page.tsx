import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AdminBudgetsPage from "@/views/admin/AdminBudgetsPage";

export const metadata: Metadata = {
  title: "Admin - Budgets Management",
  description: "Manage all budget records across the platform",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminBudgets() {
  const currentUser = await getCurrentUser();

  // Redirect if not authenticated
  if (!currentUser) {
    redirect("/auth/login");
  }

  // Redirect if not admin
  if (currentUser.role !== "admin") {
    redirect("/dashboard");
  }

  return <AdminBudgetsPage />;
}

