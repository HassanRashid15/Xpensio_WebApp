import { redirect } from "next/navigation";
import { getCurrentUser } from "./auth";
import connectToDatabase from "./mongodb";
import User from "@/models/User";
import { hasActiveSubscription } from "./features";

/**
 * Check if user has active subscription (server-side)
 * Returns subscription status instead of redirecting
 * Allows pages to show lock overlay instead of blocking access
 */
export async function checkSubscription() {
  const currentUser = await getCurrentUser();
  
  if (!currentUser) {
    redirect("/auth/login");
  }

  // Superadmins have full access
  if (currentUser.role === "superadmin") {
    return { hasSubscription: true, user: currentUser };
  }

  await connectToDatabase();
  const user = await User.findById(currentUser.userId);

  if (!user) {
    redirect("/auth/login");
  }

  // Check if user has active subscription
  const hasSubscription = user.hasActiveSubscription();

  return { hasSubscription, user: currentUser };
}

/**
 * Check if user has access to a specific feature (server-side)
 * Returns access status instead of redirecting
 * Allows pages to show lock overlay instead of blocking access
 */
export async function checkFeature(feature: string) {
  const currentUser = await getCurrentUser();
  
  if (!currentUser) {
    redirect("/auth/login");
  }

  // Superadmins have full access
  if (currentUser.role === "superadmin") {
    return { hasAccess: true, user: currentUser };
  }

  await connectToDatabase();
  const user = await User.findById(currentUser.userId);

  if (!user) {
    redirect("/auth/login");
  }

  // Check if user has access to feature
  const hasAccess = user.hasFeature(feature);

  return { hasAccess, user: currentUser };
}

/**
 * Legacy function - redirects to pricing (for strict protection if needed)
 */
export async function requireSubscription(redirectTo: string = "/pricing") {
  const result = await checkSubscription();
  if (!result.hasSubscription) {
    redirect(redirectTo);
  }
  return result.user;
}

/**
 * Legacy function - redirects to pricing (for strict protection if needed)
 */
export async function requireFeature(
  feature: string,
  redirectTo: string = "/pricing"
) {
  const result = await checkFeature(feature);
  if (!result.hasAccess) {
    redirect(redirectTo);
  }
  return result.user;
}


