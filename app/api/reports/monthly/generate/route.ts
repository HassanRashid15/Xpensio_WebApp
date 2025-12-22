import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Expense from "@/models/Expense";
import Income from "@/models/Income";
import Budget from "@/models/Budget";
import MonthlyReport from "@/models/MonthlyReport";
import { sendEmail } from "@/lib/email";
import { hasFeature } from "@/lib/feature-check";
import { FEATURES } from "@/lib/features";

// POST - Generate and send monthly report
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user has access to monthly reports feature
    const hasAccess = await hasFeature(FEATURES.MONTHLY_REPORTS);
    if (!hasAccess) {
      return NextResponse.json(
        { 
          error: "Monthly reports are available in the Growth plan. Please upgrade to access this feature.",
          requiresUpgrade: true,
          requiredPlan: "growth"
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { month, year } = body;

    const now = new Date();
    const targetMonth = month || now.getMonth() + 1;
    const targetYear = year || now.getFullYear();

    await connectToDatabase();

    const startDate = new Date(targetYear, targetMonth - 1, 1);
    const endDate = new Date(targetYear, targetMonth, 0, 23, 59, 59);

    // Fetch data
    const expenses = await Expense.find({
      userId: currentUser.userId,
      date: { $gte: startDate, $lte: endDate },
    }).lean();

    const income = await Income.find({
      userId: currentUser.userId,
      date: { $gte: startDate, $lte: endDate },
    }).lean();

    const budgets = await Budget.find({
      userId: currentUser.userId,
      month: targetMonth,
      year: targetYear,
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
    const report = await MonthlyReport.findOneAndUpdate(
      {
        userId: currentUser.userId,
        month: targetMonth,
        year: targetYear,
      },
      {
        userId: currentUser.userId,
        month: targetMonth,
        year: targetYear,
        reportData,
        sentAt: new Date(),
      },
      { upsert: true, new: true }
    );

    // Send email (optional - can be triggered manually or scheduled)
    const sendEmailParam = body.sendEmail !== false;
    if (sendEmailParam) {
      try {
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
          <h2>Monthly Financial Report - ${monthNames[targetMonth - 1]} ${targetYear}</h2>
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
          to: currentUser.email,
          subject: `Monthly Financial Report - ${monthNames[targetMonth - 1]} ${targetYear}`,
          htmlContent,
        });
      } catch (emailError) {
        console.error("Failed to send email:", emailError);
        // Don't fail the request if email fails
      }
    }

    return NextResponse.json({ report }, { status: 200 });
  } catch (error) {
    console.error("Generate monthly report error:", error);
    return NextResponse.json(
      { error: "Failed to generate monthly report" },
      { status: 500 }
    );
  }
}



