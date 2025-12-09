import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AnalyticsPage from "@/views/admin/AnalyticsPage";

export const metadata: Metadata = {
  title: "System Analytics",
  description: "Comprehensive analytics across all users",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminAnalytics() {
  const currentUser = await getCurrentUser();

  // Redirect if not authenticated
  if (!currentUser) {
    redirect("/auth/login");
  }

  // Redirect if not admin
  if (currentUser.role !== "admin") {
    redirect("/dashboard");
  }

  return <AnalyticsPage />;
}

