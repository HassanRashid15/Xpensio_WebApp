import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import ExpensesPage from "@/views/ExpensesPage";

export const metadata: Metadata = {
  title: "Expenses",
  description: "Manage and track your expenses",
};

export default async function Expenses() {
  const currentUser = await getCurrentUser();

  // Redirect if not authenticated
  if (!currentUser) {
    redirect("/auth/login");
  }

  return <ExpensesPage />;
}


