"use client";

import { useAuth } from "@/contexts/AuthContext";
import { hasFeature, hasActiveSubscription, FEATURES, UserSubscription, getRequiredPlan, getPlanDisplayName } from "@/lib/features";

/**
 * Hook to check feature access and subscription status
 */
export function useFeatures() {
  const { user } = useAuth();

  const subscription: UserSubscription | null = user
    ? {
        plan: (user as any).subscriptionPlan || null,
        status: (user as any).subscriptionStatus || null,
        expiresAt: (user as any).subscriptionExpiresAt
          ? new Date((user as any).subscriptionExpiresAt)
          : undefined,
        startedAt: (user as any).subscriptionStartedAt
          ? new Date((user as any).subscriptionStartedAt)
          : undefined,
      }
    : null;

  const checkFeature = (feature: string): boolean => {
    return hasFeature(feature, subscription, user?.role);
  };

  const isSubscribed = hasActiveSubscription(subscription);

  return {
    // Feature checks
    hasFeature: checkFeature,
    isSubscribed,
    
    // Subscription info
    subscription,
    plan: subscription?.plan || null,
    planDisplayName: getPlanDisplayName(subscription?.plan || null),
    
    // Feature constants
    FEATURES,
    
    // Utilities
    getRequiredPlan,
    getPlanDisplayName,
  };
}


