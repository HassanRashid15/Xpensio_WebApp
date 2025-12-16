import type { Metadata } from "next";
import { checkFeature } from "@/lib/route-protection";
import { FEATURES } from "@/lib/features";
import AdminIncomePage from "@/views/admin/AdminIncomePage";
import PageLockOverlay from "@/components/PageLockOverlay";

export const metadata: Metadata = {
  title: "Admin - Income Management",
  description: "Manage all income records across the platform",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminIncome() {
  // Check feature access (allows page to show with lock overlay)
  const { hasAccess } = await checkFeature(FEATURES.INCOME_TRACKING);

  return (
    <>
      <AdminIncomePage />
      {!hasAccess && <PageLockOverlay featureName="Income Management" />}
    </>
  );
}



