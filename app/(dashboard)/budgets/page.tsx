import type { Metadata } from "next";
import { checkSubscription } from "@/lib/route-protection";
import BudgetsPage from "@/views/BudgetsPage";
import PageLockOverlay from "@/components/PageLockOverlay";

export const metadata: Metadata = {
  title: "Budgets",
  description: "Create and manage your budgets",
};

export default async function Budgets() {
  // Check subscription status (allows page to show with lock overlay)
  const { hasSubscription } = await checkSubscription();

  return (
    <>
      <BudgetsPage />
      {!hasSubscription && <PageLockOverlay featureName="Budget Planning" />}
    </>
  );
}


