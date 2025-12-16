import type { Metadata } from "next";
import { checkSubscription } from "@/lib/route-protection";
import ExpensesPage from "@/views/ExpensesPage";
import PageLockOverlay from "@/components/PageLockOverlay";

export const metadata: Metadata = {
  title: "Expenses",
  description: "Manage and track your expenses",
};

export default async function Expenses() {
  // Check subscription status (allows page to show with lock overlay)
  const { hasSubscription } = await checkSubscription();

  return (
    <>
      <ExpensesPage />
      {!hasSubscription && <PageLockOverlay featureName="Expense Tracking" />}
    </>
  );
}


