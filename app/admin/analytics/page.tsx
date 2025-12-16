import type { Metadata } from "next";
import { checkFeature } from "@/lib/route-protection";
import { FEATURES } from "@/lib/features";
import AnalyticsPage from "@/views/admin/AnalyticsPage";
import PageLockOverlay from "@/components/PageLockOverlay";

export const metadata: Metadata = {
  title: "System Analytics",
  description: "Comprehensive analytics across all users",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminAnalytics() {
  // Check feature access (allows page to show with lock overlay)
  const { hasAccess } = await checkFeature(FEATURES.ADVANCED_ANALYTICS);

  return (
    <>
      <AnalyticsPage />
      {!hasAccess && <PageLockOverlay featureName="Advanced Analytics" requiredPlan="growth" />}
    </>
  );
}

