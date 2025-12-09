import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import ReportsPage from "@/views/ReportsPage";

export const metadata: Metadata = {
  title: "Reports",
  description: "View financial reports and analytics",
};

export default async function Reports() {
  const currentUser = await getCurrentUser();

  // Redirect if not authenticated
  if (!currentUser) {
    redirect("/auth/login");
  }

  return <ReportsPage />;
}


