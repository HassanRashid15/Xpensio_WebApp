import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "View your financial overview, track expenses, income, budgets, and recent transactions",
};

import { requireSubscription } from "@/lib/route-protection";

export default async function Dashboard() {
  // Require active subscription (redirects to pricing if not subscribed)
  await requireSubscription();

  // Redirect all users to admin dashboard
  redirect("/admin");
}


