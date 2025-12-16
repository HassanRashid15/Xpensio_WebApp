import type { Metadata } from "next";
import { checkSubscription } from "@/lib/route-protection";
import IncomePage from "@/views/IncomePage";
import PageLockOverlay from "@/components/PageLockOverlay";

export const metadata: Metadata = {
  title: "Income",
  description: "Track and manage your income",
};

export default async function Income() {
  // Check subscription status (allows page to show with lock overlay)
  const { hasSubscription } = await checkSubscription();

  return (
    <>
      <IncomePage />
      {!hasSubscription && <PageLockOverlay featureName="Income Tracking" />}
    </>
  );
}


