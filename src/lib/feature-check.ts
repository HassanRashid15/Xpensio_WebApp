import { getCurrentUser } from "./auth";
import connectToDatabase from "./mongodb";
import User from "@/models/User";
import { hasFeature as checkFeature, UserSubscription } from "./features";

/**
 * Server-side utility to check if current user has access to a feature
 */
export async function hasFeature(feature: string): Promise<boolean> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return false;
    }

    // Superadmins have access to all features
    if (currentUser.role === "superadmin") {
      return true;
    }

    await connectToDatabase();
    const user = await User.findById(currentUser.userId);

    if (!user) {
      return false;
    }

    const subscription: UserSubscription = {
      plan: user.subscriptionPlan || null,
      status: user.subscriptionStatus || null,
      expiresAt: user.subscriptionExpiresAt || undefined,
      startedAt: user.subscriptionStartedAt || undefined,
    };

    return checkFeature(feature, subscription, user.role);
  } catch (error) {
    console.error("Error checking feature access:", error);
    return false;
  }
}

/**
 * Get user's subscription information (server-side)
 */
export async function getUserSubscription(): Promise<UserSubscription | null> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return null;
    }

    await connectToDatabase();
    const user = await User.findById(currentUser.userId);

    if (!user) {
      return null;
    }

    return {
      plan: user.subscriptionPlan || null,
      status: user.subscriptionStatus || null,
      expiresAt: user.subscriptionExpiresAt || undefined,
      startedAt: user.subscriptionStartedAt || undefined,
    };
  } catch (error) {
    console.error("Error getting user subscription:", error);
    return null;
  }
}


