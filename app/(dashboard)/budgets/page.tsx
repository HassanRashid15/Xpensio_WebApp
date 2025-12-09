import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import BudgetsPage from "@/views/BudgetsPage";

export const metadata: Metadata = {
  title: "Budgets",
  description: "Create and manage your budgets",
};

export default async function Budgets() {
  const currentUser = await getCurrentUser();

  // Redirect if not authenticated
  if (!currentUser) {
    redirect("/auth/login");
  }

  return <BudgetsPage />;
}


