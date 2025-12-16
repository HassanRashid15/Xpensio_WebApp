import type { Metadata } from "next";
import { checkFeature } from "@/lib/route-protection";
import { FEATURES } from "@/lib/features";
import AdminExpensesPage from "@/views/admin/AdminExpensesPage";
import PageLockOverlay from "@/components/PageLockOverlay";

export const metadata: Metadata = {
  title: "Admin - Expenses Management",
  description: "Manage all expense records across the platform",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminExpenses() {
  // Check feature access (allows page to show with lock overlay)
  const { hasAccess } = await checkFeature(FEATURES.EXPENSE_TRACKING);

  return (
    <>
      <AdminExpensesPage />
      {!hasAccess && <PageLockOverlay featureName="Expense Management" />}
    </>
  );
}



