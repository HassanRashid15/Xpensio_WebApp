"use client";

import React, { ReactNode, useState } from "react";
import { useFeatures } from "@/hooks/useFeatures";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Lock, Sparkles } from "lucide-react";
import Link from "next/link";

interface PremiumFeatureProps {
  feature: string;
  children: ReactNode;
  fallback?: ReactNode;
  showUpgradeDialog?: boolean;
  requiredPlan?: "starter" | "growth";
}

/**
 * Component that conditionally renders content based on feature access
 */
export function PremiumFeature({
  feature,
  children,
  fallback,
  showUpgradeDialog = true,
  requiredPlan,
}: PremiumFeatureProps) {
  const { hasFeature, plan, planDisplayName, getRequiredPlan } = useFeatures();
  const router = useRouter();
  const [showDialog, setShowDialog] = useState(false);

  const hasAccess = hasFeature(feature);
  const requiredPlanForFeature = requiredPlan || getRequiredPlan(feature);

  if (hasAccess) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  const defaultFallback = (
    <div className="relative">
      <div className="opacity-50 pointer-events-none">{children}</div>
      <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm rounded-lg">
        <Button
          variant="outline"
          onClick={() => (showUpgradeDialog ? setShowDialog(true) : router.push("/pricing"))}
          className="flex items-center gap-2"
        >
          <Lock className="h-4 w-4" />
          {plan ? "Upgrade Plan" : "Subscribe to Access"}
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {defaultFallback}
      {showUpgradeDialog && (
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Premium Feature
              </DialogTitle>
              <DialogDescription>
                This feature is available in the{" "}
                <span className="font-semibold">
                  {requiredPlanForFeature === "growth" ? "Growth" : "Starter"}
                </span>{" "}
                plan or higher.
                {plan && (
                  <span>
                    {" "}
                    You are currently on the <span className="font-semibold">{planDisplayName}</span> plan.
                  </span>
                )}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Upgrade your plan to unlock this feature and many more.
              </p>
              <div className="flex gap-2">
                <Button asChild className="flex-1">
                  <Link href="/pricing">View Plans</Link>
                </Button>
                <Button variant="outline" onClick={() => setShowDialog(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}

/**
 * Badge component to indicate premium features
 */
export function PremiumBadge({ feature, className }: { feature: string; className?: string }) {
  const { hasFeature, getRequiredPlan } = useFeatures();
  const requiredPlan = getRequiredPlan(feature);

  if (hasFeature(feature)) {
    return null;
  }

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary ${className}`}
    >
      <Lock className="h-3 w-3" />
      {requiredPlan === "growth" ? "Growth" : "Premium"}
    </span>
  );
}


