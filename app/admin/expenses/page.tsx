import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AdminExpensesPage from "@/views/admin/AdminExpensesPage";

export const metadata: Metadata = {
  title: "Admin - Expenses Management",
  description: "Manage all expense records across the platform",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminExpenses() {
  const currentUser = await getCurrentUser();

  // Redirect if not authenticated
  if (!currentUser) {
    redirect("/auth/login");
  }

  // Redirect if not admin
  if (currentUser.role !== "admin") {
    redirect("/dashboard");
  }

  return <AdminExpensesPage />;
}

