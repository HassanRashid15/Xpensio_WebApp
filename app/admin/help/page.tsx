import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import HelpPage from "@/views/admin/HelpPage";

export const metadata: Metadata = {
  title: "Help Management",
  description: "Manage help articles and documentation",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminHelp() {
  const currentUser = await getCurrentUser();

  // Redirect if not authenticated
  if (!currentUser) {
    redirect("/auth/login");
  }

  // Redirect if not admin
  if (currentUser.role !== "admin") {
    redirect("/dashboard");
  }

  return <HelpPage />;
}



