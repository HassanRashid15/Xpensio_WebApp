/**
 * Feature definitions and utilities for plan-based feature gating
 */

export type PlanType = "starter" | "growth" | null;
export type SubscriptionStatus = "active" | "inactive" | "expired" | "trial" | null;

export interface UserSubscription {
  plan: PlanType;
  status: SubscriptionStatus;
  expiresAt?: Date;
  startedAt?: Date;
}

/**
 * Feature definitions mapped to allowed plans
 */
export const FEATURES = {
  // Starter features
  EXPENSE_TRACKING: "expense_tracking",
  INCOME_TRACKING: "income_tracking",
  BASIC_BUDGET: "basic_budget",
  DASHBOARD: "dashboard",
  BASIC_REPORTS: "basic_reports",
  CSV_EXPORT: "csv_export",
  PAYMENT_METHODS: "payment_methods",
  MONTHLY_YEARLY_FILTER: "monthly_yearly_filter",
  
  // Growth features (premium)
  ADVANCED_ANALYTICS: "advanced_analytics",
  VISUAL_CHARTS: "visual_charts",
  AUTOMATED_REPORTS: "automated_reports",
  RECEIPT_UPLOAD: "receipt_upload",
  EXPENSE_TAGS: "expense_tags",
  BUDGET_ALERTS: "budget_alerts",
  CATEGORY_ANALYSIS: "category_analysis",
  INCOME_BREAKDOWN: "income_breakdown",
  PDF_EXCEL_EXPORT: "pdf_excel_export",
  CUSTOM_REPORTS: "custom_reports",
  SAVINGS_RATE: "savings_rate",
  CASH_FLOW_TRACKING: "cash_flow_tracking",
  MONTHLY_REPORTS: "monthly_reports",
} as const;

/**
 * Feature to plan mapping
 */
const FEATURE_PLANS: Record<string, PlanType[]> = {
  [FEATURES.EXPENSE_TRACKING]: ["starter", "growth"],
  [FEATURES.INCOME_TRACKING]: ["starter", "growth"],
  [FEATURES.BASIC_BUDGET]: ["starter", "growth"],
  [FEATURES.DASHBOARD]: ["starter", "growth"],
  [FEATURES.BASIC_REPORTS]: ["starter", "growth"],
  [FEATURES.CSV_EXPORT]: ["starter", "growth"],
  [FEATURES.PAYMENT_METHODS]: ["starter", "growth"],
  [FEATURES.MONTHLY_YEARLY_FILTER]: ["starter", "growth"],
  
  // Growth-only features
  [FEATURES.ADVANCED_ANALYTICS]: ["growth"],
  [FEATURES.VISUAL_CHARTS]: ["growth"],
  [FEATURES.AUTOMATED_REPORTS]: ["growth"],
  [FEATURES.RECEIPT_UPLOAD]: ["growth"],
  [FEATURES.EXPENSE_TAGS]: ["growth"],
  [FEATURES.BUDGET_ALERTS]: ["growth"],
  [FEATURES.CATEGORY_ANALYSIS]: ["growth"],
  [FEATURES.INCOME_BREAKDOWN]: ["growth"],
  [FEATURES.PDF_EXCEL_EXPORT]: ["growth"],
  [FEATURES.CUSTOM_REPORTS]: ["growth"],
  [FEATURES.SAVINGS_RATE]: ["growth"],
  [FEATURES.CASH_FLOW_TRACKING]: ["growth"],
  [FEATURES.MONTHLY_REPORTS]: ["growth"],
};

/**
 * Check if user has active subscription
 */
export function hasActiveSubscription(subscription: UserSubscription | null): boolean {
  if (!subscription || !subscription.plan || !subscription.status) {
    return false;
  }
  
  if (subscription.status === "active" || subscription.status === "trial") {
    if (subscription.expiresAt) {
      return subscription.expiresAt > new Date();
    }
    return true;
  }
  
  return false;
}

/**
 * Check if user has access to a specific feature
 */
export function hasFeature(
  feature: string,
  subscription: UserSubscription | null,
  userRole?: string
): boolean {
  // Superadmins have access to all features
  if (userRole === "superadmin") {
    return true;
  }

  if (!hasActiveSubscription(subscription)) {
    return false;
  }

  const allowedPlans = FEATURE_PLANS[feature];
  if (!allowedPlans) {
    // Unknown feature - deny by default
    return false;
  }

  return allowedPlans.includes(subscription.plan as PlanType);
}

/**
 * Get plan display name
 */
export function getPlanDisplayName(plan: PlanType): string {
  switch (plan) {
    case "starter":
      return "Starter";
    case "growth":
      return "Growth";
    default:
      return "Free";
  }
}

/**
 * Get feature display name
 */
export function getFeatureDisplayName(feature: string): string {
  const featureNames: Record<string, string> = {
    [FEATURES.ADVANCED_ANALYTICS]: "Advanced Analytics",
    [FEATURES.VISUAL_CHARTS]: "Visual Charts",
    [FEATURES.AUTOMATED_REPORTS]: "Automated Reports",
    [FEATURES.RECEIPT_UPLOAD]: "Receipt Upload",
    [FEATURES.EXPENSE_TAGS]: "Expense Tags",
    [FEATURES.BUDGET_ALERTS]: "Budget Alerts",
    [FEATURES.CATEGORY_ANALYSIS]: "Category Analysis",
    [FEATURES.INCOME_BREAKDOWN]: "Income Breakdown",
    [FEATURES.PDF_EXCEL_EXPORT]: "PDF & Excel Export",
    [FEATURES.CUSTOM_REPORTS]: "Custom Reports",
    [FEATURES.SAVINGS_RATE]: "Savings Rate Tracking",
    [FEATURES.CASH_FLOW_TRACKING]: "Cash Flow Tracking",
    [FEATURES.MONTHLY_REPORTS]: "Monthly Reports",
  };
  
  return featureNames[feature] || feature;
}

/**
 * Get minimum plan required for a feature
 */
export function getRequiredPlan(feature: string): PlanType {
  const allowedPlans = FEATURE_PLANS[feature];
  if (!allowedPlans || allowedPlans.length === 0) {
    return null;
  }
  
  // Return the lowest tier plan that has access
  if (allowedPlans.includes("starter")) {
    return "starter";
  }
  if (allowedPlans.includes("growth")) {
    return "growth";
  }
  
  return null;
}


