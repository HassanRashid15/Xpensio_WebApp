import connectToDatabase from "@/lib/mongodb";
import Budget from "@/models/Budget";
import Expense from "@/models/Expense";
import User from "@/models/User";
import { createUserNotification } from "./notifications";
import { FEATURES } from "./features";

/**
 * Check budget and send alerts if threshold is reached
 */
export async function checkBudgetAlerts(
  userId: string,
  category: string,
  expenseDate: Date
): Promise<void> {
  try {
    await connectToDatabase();

    // Check if user has access to budget alerts feature
    const user = await User.findById(userId);
    if (!user) return;

    // Import hasFeature from feature-check for server-side checking
    const { hasFeature: checkFeature } = await import("./feature-check");
    const hasAccess = await checkFeature(FEATURES.BUDGET_ALERTS);

    if (!hasAccess) {
      return; // User doesn't have access to budget alerts
    }

    const month = expenseDate.getMonth() + 1;
    const year = expenseDate.getFullYear();

    // Find active budget for this category, month, and year
    const budget = await Budget.findOne({
      userId,
      category,
      month,
      year,
      isActive: true,
    });

    if (!budget) {
      return; // No budget set for this category
    }

    // Calculate total spent for this category in the current month
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const expenses = await Expense.find({
      userId,
      category,
      date: { $gte: startDate, $lte: endDate },
    }).lean();

    const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    // Update budget's currentSpent
    budget.currentSpent = totalSpent;
    await budget.save();

    // Calculate percentage
    const percentage = (totalSpent / budget.monthlyLimit) * 100;

    // Check if we should send an alert
    const shouldAlert = percentage >= (budget.alertThreshold || 80);
    const isOverBudget = totalSpent > budget.monthlyLimit;

    // Check if we've already sent an alert for this threshold
    // We'll send alerts at: threshold, threshold+10%, threshold+20%, etc., and when over budget
    const alertThresholds = [
      budget.alertThreshold || 80,
      (budget.alertThreshold || 80) + 10,
      (budget.alertThreshold || 80) + 20,
      100, // Always alert at 100%
    ];

    const currentThreshold = alertThresholds.find(
      (threshold) => percentage >= threshold && percentage < threshold + 5
    );

    if (shouldAlert || isOverBudget) {
      // Check if we've sent a notification recently for this budget (within last hour)
      // This prevents spam notifications
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      
      // For now, we'll send the alert. In production, you might want to track
      // last alert sent time in the budget model or a separate collection

      const priority = isOverBudget ? "high" : percentage >= 90 ? "high" : "medium";
      const title = isOverBudget
        ? "Budget Exceeded!"
        : `Budget Alert: ${category}`;
      const message = isOverBudget
        ? `You've exceeded your budget for ${category}. Spent: $${totalSpent.toFixed(2)} / Limit: $${budget.monthlyLimit.toFixed(2)}`
        : `You've reached ${percentage.toFixed(1)}% of your budget for ${category}. Spent: $${totalSpent.toFixed(2)} / Limit: $${budget.monthlyLimit.toFixed(2)}`;

      await createUserNotification(
        userId,
        "budget_alert",
        title,
        message,
        priority,
        "/budgets",
        {
          category,
          percentage: percentage.toFixed(1),
          amount: totalSpent,
          limit: budget.monthlyLimit,
          isOverBudget,
        }
      );
    }
  } catch (error) {
    console.error("Error checking budget alerts:", error);
    // Don't throw - budget alerts shouldn't break expense creation
  }
}


