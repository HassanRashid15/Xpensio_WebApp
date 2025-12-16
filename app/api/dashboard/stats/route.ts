import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Expense from "@/models/Expense";
import Income from "@/models/Income";
import Budget from "@/models/Budget";

export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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

    // Get ALL expenses and income for lifetime calculations
    const allExpenses = await Expense.find({
      userId: currentUser.userId,
    }).lean();

    const allIncome = await Income.find({
      userId: currentUser.userId,
    }).lean();

    // Get monthly expenses and income
    const expenses = allExpenses.filter(
      (e) => new Date(e.date) >= startDate && new Date(e.date) <= endDate
    );

    const income = allIncome.filter(
      (i) => new Date(i.date) >= startDate && new Date(i.date) <= endDate
    );

    // Get budgets
    const budgets = await Budget.find({
      userId: currentUser.userId,
      month: targetMonth,
      year: targetYear,
      isActive: true,
    }).lean();

    // ========== FORMULA CALCULATIONS ==========

    // 1. Total Income (Lifetime)
    const totalIncome = allIncome.reduce((sum, i) => sum + i.amount, 0);

    // 2. Total Expense (Lifetime)
    const totalExpense = allExpenses.reduce((sum, e) => sum + e.amount, 0);

    // 3. Net Balance (Lifetime)
    const netBalance = totalIncome - totalExpense;

    // 4. Monthly Income
    const monthlyIncome = income.reduce((sum, i) => sum + i.amount, 0);

    // 5. Monthly Expense
    const monthlyExpense = expenses.reduce((sum, e) => sum + e.amount, 0);

    // 6. Monthly Savings
    const monthlySavings = monthlyIncome - monthlyExpense;

    // 7. Income by Source (using category as source)
    const incomeBySource: { [key: string]: number } = {};
    allIncome.forEach((inc) => {
      incomeBySource[inc.category] = (incomeBySource[inc.category] || 0) + inc.amount;
    });

    // 8. Expense by Category
    const expenseByCategory: { [key: string]: number } = {};
    allExpenses.forEach((expense) => {
      expenseByCategory[expense.category] =
        (expenseByCategory[expense.category] || 0) + expense.amount;
    });

    // 9. Balance Trend - Daily balance for the month
    const dailyBalance: Array<{ date: string; balance: number }> = [];
    const daysInMonth = new Date(targetYear, targetMonth, 0).getDate();
    
    for (let day = 1; day <= daysInMonth; day++) {
      const currentDate = new Date(targetYear, targetMonth - 1, day);
      const dayStart = new Date(currentDate.setHours(0, 0, 0, 0));
      const dayEnd = new Date(currentDate.setHours(23, 59, 59, 999));
      
      const dayIncome = allIncome
        .filter((i) => {
          const iDate = new Date(i.date);
          return iDate >= dayStart && iDate <= dayEnd;
        })
        .reduce((sum, i) => sum + i.amount, 0);
      
      const dayExpense = allExpenses
        .filter((e) => {
          const eDate = new Date(e.date);
          return eDate >= dayStart && eDate <= dayEnd;
        })
        .reduce((sum, e) => sum + e.amount, 0);
      
      const cumulativeIncome = allIncome
        .filter((i) => new Date(i.date) <= dayEnd)
        .reduce((sum, i) => sum + i.amount, 0);
      
      const cumulativeExpense = allExpenses
        .filter((e) => new Date(e.date) <= dayEnd)
        .reduce((sum, e) => sum + e.amount, 0);
      
      dailyBalance.push({
        date: dayStart.toISOString().split("T")[0],
        balance: cumulativeIncome - cumulativeExpense,
      });
    }

    // Monthly Trend (last 12 months)
    const monthlyTrend: Array<{ month: number; year: number; income: number; expense: number; balance: number }> = [];
    for (let i = 11; i >= 0; i--) {
      const trendDate = new Date(targetYear, targetMonth - 1 - i, 1);
      const trendMonth = trendDate.getMonth() + 1;
      const trendYear = trendDate.getFullYear();
      const trendStart = new Date(trendYear, trendMonth - 1, 1);
      const trendEnd = new Date(trendYear, trendMonth, 0, 23, 59, 59);
      
      const trendIncome = allIncome
        .filter((i) => {
          const iDate = new Date(i.date);
          return iDate >= trendStart && iDate <= trendEnd;
        })
        .reduce((sum, i) => sum + i.amount, 0);
      
      const trendExpense = allExpenses
        .filter((e) => {
          const eDate = new Date(e.date);
          return eDate >= trendStart && eDate <= trendEnd;
        })
        .reduce((sum, e) => sum + e.amount, 0);
      
      monthlyTrend.push({
        month: trendMonth,
        year: trendYear,
        income: trendIncome,
        expense: trendExpense,
        balance: trendIncome - trendExpense,
      });
    }

    // 10. Remaining Budget
    const remainingBudget = budgets.map((budget) => {
      const categoryExpenses = expenses
        .filter((e) => e.category === budget.category)
        .reduce((sum, e) => sum + e.amount, 0);
      
      return {
        ...budget,
        currentSpent: categoryExpenses,
        remaining: budget.monthlyLimit - categoryExpenses,
        percentage: (categoryExpenses / budget.monthlyLimit) * 100,
        isOverBudget: categoryExpenses > budget.monthlyLimit,
        shouldAlert: (categoryExpenses / budget.monthlyLimit) * 100 >= (budget.alertThreshold || 80),
      };
    });

    // 11. Percentage of Income Spent
    const percentageSpent = totalIncome > 0 ? (totalExpense / totalIncome) * 100 : 0;

    // 12. Savings Rate
    const savingsRate = totalIncome > 0 ? (netBalance / totalIncome) * 100 : 0;

    // 13. Average Monthly Income
    const firstIncomeDate = allIncome.length > 0
      ? Math.min(...allIncome.map((i) => new Date(i.date).getTime()))
      : now.getTime();
    const monthsDiff = Math.max(
      1,
      Math.ceil((now.getTime() - firstIncomeDate) / (1000 * 60 * 60 * 24 * 30))
    );
    const averageMonthlyIncome = totalIncome / monthsDiff;

    // 14. Highest Income Source
    const highestIncomeSource = Object.keys(incomeBySource).reduce(
      (a, b) => (incomeBySource[a] > incomeBySource[b] ? a : b),
      Object.keys(incomeBySource)[0] || ""
    );

    // 15. Cash Flow
    const cashFlow = totalIncome - totalExpense;

    // 16. Advanced Analytics - Category Spending Trends (last 6 months)
    const categoryTrends: { [category: string]: Array<{ month: number; year: number; amount: number }> } = {};
    const topCategories = Object.entries(expenseByCategory)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([cat]) => cat);

    for (let i = 5; i >= 0; i--) {
      const trendDate = new Date(targetYear, targetMonth - 1 - i, 1);
      const trendMonth = trendDate.getMonth() + 1;
      const trendYear = trendDate.getFullYear();
      const trendStart = new Date(trendYear, trendMonth - 1, 1);
      const trendEnd = new Date(trendYear, trendMonth, 0, 23, 59, 59);

      topCategories.forEach((category) => {
        if (!categoryTrends[category]) {
          categoryTrends[category] = [];
        }
        const categoryExpenses = allExpenses
          .filter((e) => {
            const eDate = new Date(e.date);
            return e.category === category && eDate >= trendStart && eDate <= trendEnd;
          })
          .reduce((sum, e) => sum + e.amount, 0);
        
        categoryTrends[category].push({
          month: trendMonth,
          year: trendYear,
          amount: categoryExpenses,
        });
      });
    }

    // 17. Financial Health Score (0-100)
    // Based on: savings rate, budget adherence, spending consistency
    let healthScore = 0;
    if (savingsRate > 0) healthScore += 40; // Good savings
    if (savingsRate > 20) healthScore += 20; // Excellent savings
    if (savingsRate < 0) healthScore -= 20; // Negative savings
    
    // Budget adherence
    const budgetsOverLimit = remainingBudget.filter((b) => b.isOverBudget).length;
    const totalBudgets = remainingBudget.length;
    if (totalBudgets > 0) {
      const budgetAdherence = ((totalBudgets - budgetsOverLimit) / totalBudgets) * 100;
      healthScore += (budgetAdherence / 100) * 30;
    } else {
      healthScore += 15; // No budgets set, neutral score
    }
    
    // Spending consistency (lower variance = better)
    if (monthlyTrend.length >= 3) {
      const expenses = monthlyTrend.map((t) => t.expense);
      const avgExpense = expenses.reduce((a, b) => a + b, 0) / expenses.length;
      const variance = expenses.reduce((sum, exp) => sum + Math.pow(exp - avgExpense, 2), 0) / expenses.length;
      const stdDev = Math.sqrt(variance);
      const coefficientOfVariation = avgExpense > 0 ? (stdDev / avgExpense) * 100 : 0;
      
      if (coefficientOfVariation < 20) healthScore += 10; // Very consistent
      else if (coefficientOfVariation < 40) healthScore += 5; // Moderately consistent
    }
    
    healthScore = Math.max(0, Math.min(100, Math.round(healthScore)));

    // 18. Top Spending Categories (with percentage)
    const topSpendingCategories = Object.entries(expenseByCategory)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: totalExpense > 0 ? (amount / totalExpense) * 100 : 0,
      }));

    // 19. Income vs Expense Ratio
    const incomeExpenseRatio = totalExpense > 0 ? totalIncome / totalExpense : 0;

    // 20. Projected Monthly Savings (based on average)
    const projectedMonthlySavings = averageMonthlyIncome - (totalExpense / monthsDiff);

    // Recent transactions (last 10)
    const recentExpenses = expenses
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5)
      .map((e) => ({ ...e, type: "expense" }));

    const recentIncome = income
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5)
      .map((i) => ({ ...i, type: "income" }));

    const recentTransactions = [...recentExpenses, ...recentIncome]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);

    return NextResponse.json({
      // Basic Stats
      totalIncome,
      totalExpense,
      netBalance,
      monthlyIncome,
      monthlyExpense,
      monthlySavings,
      
      // Breakdowns
      incomeBySource,
      expenseByCategory,
      
      // Trends
      dailyBalance,
      monthlyTrend,
      
      // Budgets
      remainingBudget,
      
      // Analytics
      percentageSpent: Math.round(percentageSpent * 100) / 100,
      savingsRate: Math.round(savingsRate * 100) / 100,
      averageMonthlyIncome: Math.round(averageMonthlyIncome * 100) / 100,
      highestIncomeSource: {
        source: highestIncomeSource,
        amount: incomeBySource[highestIncomeSource] || 0,
      },
      cashFlow,
      
      // Advanced Analytics (Growth Plan)
      categoryTrends,
      financialHealthScore: healthScore,
      topSpendingCategories,
      incomeExpenseRatio: Math.round(incomeExpenseRatio * 100) / 100,
      projectedMonthlySavings: Math.round(projectedMonthlySavings * 100) / 100,
      
      // Recent
      recentTransactions,
      
      // Metadata
      month: targetMonth,
      year: targetYear,
      monthsTracked: monthsDiff,
    });
  } catch (error) {
    console.error("Get dashboard stats error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}


