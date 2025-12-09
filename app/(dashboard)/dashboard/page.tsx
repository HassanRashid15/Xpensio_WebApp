import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import DashboardPage from "@/views/DashboardPage";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "View your financial overview, track expenses, income, budgets, and recent transactions",
};

export default async function Dashboard() {
  const currentUser = await getCurrentUser();

  // Redirect if not authenticated
  if (!currentUser) {
    redirect("/auth/login");
  }

  return <DashboardPage />;
}


