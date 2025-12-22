import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Expense from "@/models/Expense";
import Income from "@/models/Income";
import Budget from "@/models/Budget";

// GET - Get admin financial reports
export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!isAdmin(currentUser)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const month = searchParams.get("month");
    const year = searchParams.get("year");

    const now = new Date();
    const targetMonth = month ? parseInt(month) : now.getMonth() + 1;
    const targetYear = year ? parseInt(year) : now.getFullYear();

    const startDate = new Date(targetYear, targetMonth - 1, 1);
    const endDate = new Date(targetYear, targetMonth, 0, 23, 59, 59);

    // Get all expenses and income for the period
    const expenses = await Expense.find({
      date: { $gte: startDate, $lte: endDate },
    }).lean();

    const income = await Income.find({
      date: { $gte: startDate, $lte: endDate },
    }).lean();

    const budgets = await Budget.find({
      month: targetMonth,
      year: targetYear,
      isActive: true,
    }).lean();

    // Calculate totals
    const totalIncome = income.reduce((sum, i) => sum + i.amount, 0);
    const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
    const netBalance = totalIncome - totalExpense;
    const monthlySavings = totalIncome - totalExpense;
    const savingsRate = totalIncome > 0 ? (monthlySavings / totalIncome) * 100 : 0;

    // Calculate income by source
    const incomeBySource: { [key: string]: number } = {};
    income.forEach((inc) => {
      incomeBySource[inc.category] = (incomeBySource[inc.category] || 0) + inc.amount;
    });

    // Calculate expenses by category
    const expenseByCategory: { [key: string]: number } = {};
    expenses.forEach((exp) => {
      expenseByCategory[exp.category] = (expenseByCategory[exp.category] || 0) + exp.amount;
    });

    // Get top income source
    const topIncomeSources = Object.entries(incomeBySource)
      .map(([source, amount]) => ({ source, amount }))
      .sort((a, b) => b.amount - a.amount);
    const highestIncomeSource = topIncomeSources[0] || { source: "N/A", amount: 0 };

    // Calculate average monthly income (if we have multiple months of data)
    const averageMonthlyIncome = totalIncome; // Simplified for single month

    // Calculate percentage spent
    const percentageSpent = totalIncome > 0 ? (totalExpense / totalIncome) * 100 : 0;

    // Calculate cash flow
    const cashFlow = netBalance;

    const report = {
      totalIncome,
      totalExpense,
      netBalance,
      monthlyIncome: totalIncome,
      monthlyExpense: totalExpense,
      monthlySavings,
      incomeBySource,
      expenseByCategory,
      percentageSpent,
      savingsRate,
      averageMonthlyIncome,
      highestIncomeSource,
      cashFlow,
      month: targetMonth,
      year: targetYear,
    };

    return NextResponse.json(report, { status: 200 });
  } catch (error) {
    console.error("Admin reports error:", error);
    return NextResponse.json(
      { error: "Failed to fetch admin reports" },
      { status: 500 }
    );
  }
}



