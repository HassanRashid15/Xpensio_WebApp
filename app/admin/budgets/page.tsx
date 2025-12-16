import type { Metadata } from "next";
import { checkFeature } from "@/lib/route-protection";
import { FEATURES } from "@/lib/features";
import AdminBudgetsPage from "@/views/admin/AdminBudgetsPage";
import PageLockOverlay from "@/components/PageLockOverlay";

export const metadata: Metadata = {
  title: "Admin - Budgets Management",
  description: "Manage all budget records across the platform",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminBudgets() {
  // Check feature access (allows page to show with lock overlay)
  const { hasAccess } = await checkFeature(FEATURES.BASIC_BUDGET);

  return (
    <>
      <AdminBudgetsPage />
      {!hasAccess && <PageLockOverlay featureName="Budget Management" />}
    </>
  );
}



