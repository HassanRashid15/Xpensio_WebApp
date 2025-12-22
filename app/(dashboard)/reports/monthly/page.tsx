import { checkFeature } from "@/lib/route-protection";
import { FEATURES } from "@/lib/features";
import MonthlyReportsPage from "@/views/MonthlyReportsPage";
import PageLockOverlay from "@/components/PageLockOverlay";

export default async function Page() {
  // Check feature access (allows page to show with lock overlay)
  const { hasAccess } = await checkFeature(FEATURES.MONTHLY_REPORTS);
  
  return (
    <>
      <MonthlyReportsPage />
      {!hasAccess && <PageLockOverlay featureName="Monthly Reports" requiredPlan="growth" />}
    </>
  );
}



