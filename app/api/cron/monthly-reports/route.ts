import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import Expense from "@/models/Expense";
import Income from "@/models/Income";
import Budget from "@/models/Budget";
import MonthlyReport from "@/models/MonthlyReport";
import { sendEmail } from "@/lib/email";

// This endpoint should be called by a cron job (e.g., Vercel Cron, GitHub Actions, etc.)
// Example: Call this endpoint on the 1st of every month at 9 AM
export async function GET(request: NextRequest) {
  try {
    // Verify cron secret (for security)
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    const now = new Date();
    const lastMonth = now.getMonth() === 0 ? 12 : now.getMonth();
    const lastMonthYear = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();

    // Get all active users
    const users = await User.find({ isActive: true, isVerified: true }).lean();

    const results = [];

    for (const user of users) {
      try {
        const startDate = new Date(lastMonthYear, lastMonth - 1, 1);
        const endDate = new Date(lastMonthYear, lastMonth, 0, 23, 59, 59);

        // Fetch data
        const expenses = await Expense.find({
          userId: user._id,
          date: { $gte: startDate, $lte: endDate },
        }).lean();

        const income = await Income.find({
          userId: user._id,
          date: { $gte: startDate, $lte: endDate },
        }).lean();

        const budgets = await Budget.find({
          userId: user._id,
          month: lastMonth,
          year: lastMonthYear,
          isActive: true,
        }).lean();

        // Calculate statistics
        const totalIncome = income.reduce((sum, i) => sum + i.amount, 0);
        const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
        const netBalance = totalIncome - totalExpense;
        const savingsRate = totalIncome > 0 ? (netBalance / totalIncome) * 100 : 0;

        // Top expense categories
        const expenseByCategory: { [key: string]: number } = {};
        expenses.forEach((exp) => {
          expenseByCategory[exp.category] =
            (expenseByCategory[exp.category] || 0) + exp.amount;
        });
        const topExpenseCategories = Object.entries(expenseByCategory)
          .map(([category, amount]) => ({ category, amount }))
          .sort((a, b) => b.amount - a.amount)
          .slice(0, 5);

        // Top income sources
        const incomeBySource: { [key: string]: number } = {};
        income.forEach((inc) => {
          incomeBySource[inc.category] =
            (incomeBySource[inc.category] || 0) + inc.amount;
        });
        const topIncomeSources = Object.entries(incomeBySource)
          .map(([source, amount]) => ({ source, amount }))
          .sort((a, b) => b.amount - a.amount)
          .slice(0, 5);

        // Budget status
        const budgetStatus = budgets.map((budget) => ({
          category: budget.category,
          limit: budget.monthlyLimit,
          spent: budget.currentSpent,
          percentage: (budget.currentSpent / budget.monthlyLimit) * 100,
        }));

        const reportData = {
          totalIncome,
          totalExpense,
          netBalance,
          savingsRate,
          topExpenseCategories,
          topIncomeSources,
          budgetStatus,
        };

        // Save report
        await MonthlyReport.findOneAndUpdate(
          {
            userId: user._id,
            month: lastMonth,
            year: lastMonthYear,
          },
          {
            userId: user._id,
            month: lastMonth,
            year: lastMonthYear,
            reportData,
            sentAt: new Date(),
          },
          { upsert: true, new: true }
        );

        // Send email
        const monthNames = [
          "January",
          "February",
          "March",
          "April",
          "May",
          "June",
          "July",
          "August",
          "September",
          "October",
          "November",
          "December",
        ];

        const htmlContent = `
          <h2>Monthly Financial Report - ${monthNames[lastMonth - 1]} ${lastMonthYear}</h2>
          <h3>Summary</h3>
          <p>Total Income: $${totalIncome.toFixed(2)}</p>
          <p>Total Expenses: $${totalExpense.toFixed(2)}</p>
          <p>Net Balance: $${netBalance.toFixed(2)}</p>
          <p>Savings Rate: ${savingsRate.toFixed(2)}%</p>
          <h3>Top Expense Categories</h3>
          <ul>
            ${topExpenseCategories
              .map(
                (cat) =>
                  `<li>${cat.category}: $${cat.amount.toFixed(2)}</li>`
              )
              .join("")}
          </ul>
          <h3>Top Income Sources</h3>
          <ul>
            ${topIncomeSources
              .map(
                (src) =>
                  `<li>${src.source}: $${src.amount.toFixed(2)}</li>`
              )
              .join("")}
          </ul>
        `;

        await sendEmail({
          to: user.email,
          subject: `Monthly Financial Report - ${monthNames[lastMonth - 1]} ${lastMonthYear}`,
          htmlContent,
        });

        results.push({ userId: user._id.toString(), status: "success" });
      } catch (error) {
        console.error(`Failed to generate report for user ${user._id}:`, error);
        results.push({
          userId: user._id.toString(),
          status: "error",
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }

    return NextResponse.json({
      message: "Monthly reports generated",
      processed: results.length,
      results,
    });
  } catch (error) {
    console.error("Cron job error:", error);
    return NextResponse.json(
      { error: "Failed to generate monthly reports" },
      { status: 500 }
    );
  }
}



