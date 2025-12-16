import type { Metadata } from "next";
import { checkFeature } from "@/lib/route-protection";
import { FEATURES } from "@/lib/features";
import AdminReportsPage from "@/views/admin/AdminReportsPage";
import PageLockOverlay from "@/components/PageLockOverlay";

export const metadata: Metadata = {
  title: "Admin - Financial Reports",
  description: "View comprehensive financial reports across the platform",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminReports() {
  // Check feature access (allows page to show with lock overlay)
  const { hasAccess } = await checkFeature(FEATURES.BASIC_REPORTS);

  return (
    <>
      <AdminReportsPage />
      {!hasAccess && <PageLockOverlay featureName="Financial Reports" />}
    </>
  );
}



