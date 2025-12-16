import type { Metadata } from "next";
import { checkSubscription } from "@/lib/route-protection";
import ReportsPage from "@/views/ReportsPage";
import PageLockOverlay from "@/components/PageLockOverlay";

export const metadata: Metadata = {
  title: "Reports",
  description: "View financial reports and analytics",
};

export default async function Reports() {
  // Check subscription status (allows page to show with lock overlay)
  const { hasSubscription } = await checkSubscription();

  return (
    <>
      <ReportsPage />
      {!hasSubscription && <PageLockOverlay featureName="Financial Reports" />}
    </>
  );
}


