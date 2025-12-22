import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import ApprovalsPage from "@/views/admin/ApprovalsPage";

export const metadata: Metadata = {
  title: "Admin - Approvals",
  description: "Review and manage approval requests across the platform",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminApprovals() {
  const currentUser = await getCurrentUser();

  // Redirect if not authenticated
  if (!currentUser) {
    redirect("/auth/login");
  }

  // Redirect if not superadmin
  if (currentUser.role !== "superadmin") {
    redirect("/admin");
  }

  return <ApprovalsPage />;
}



