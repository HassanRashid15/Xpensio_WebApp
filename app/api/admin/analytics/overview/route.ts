import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import Expense from "@/models/Expense";
import Income from "@/models/Income";
import Budget from "@/models/Budget";

// GET - Get system-wide analytics overview
export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await connectToDatabase();

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    // User statistics (exclude deactivated accounts)
    const activeUserQuery = { isActive: { $ne: false } };
    const [
      totalUsers,
      verifiedUsers,
      adminUsers,
      activeUsers,
      newUsersThisMonth,
      newUsersLastMonth,
    ] = await Promise.all([
      User.countDocuments(activeUserQuery),
      User.countDocuments({ ...activeUserQuery, isVerified: true }),
      User.countDocuments({ ...activeUserQuery, role: "admin" }),
      User.countDocuments({ ...activeUserQuery, lastLogin: { $gte: thirtyDaysAgo } }),
      User.countDocuments({ ...activeUserQuery, createdAt: { $gte: thisMonthStart } }),
      User.countDocuments({
        ...activeUserQuery,
        createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd },
      }),
    ]);

    // Financial statistics
    const [
      totalExpensesResult,
      totalIncomeResult,
      monthlyExpensesResult,
      monthlyIncomeResult,
      expenseCount,
      incomeCount,
    ] = await Promise.all([
      Expense.aggregate([
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Income.aggregate([
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Expense.aggregate([
        {
          $match: {
            date: { $gte: thisMonthStart },
          },
        },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Income.aggregate([
        {
          $match: {
            date: { $gte: thisMonthStart },
          },
        },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Expense.countDocuments(),
      Income.countDocuments(),
    ]);

    const totalExpenses = totalExpensesResult[0]?.total || 0;
    const totalIncome = totalIncomeResult[0]?.total || 0;
    const monthlyExpenses = monthlyExpensesResult[0]?.total || 0;
    const monthlyIncome = monthlyIncomeResult[0]?.total || 0;

    // Budget statistics
    const totalBudgets = await Budget.countDocuments({ isActive: true });

    // Category analysis
    const topExpenseCategories = await Expense.aggregate([
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
      { $limit: 5 },
    ]);

    const topIncomeSources = await Income.aggregate([
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
      { $limit: 5 },
    ]);

    // User growth calculation
    const userGrowthRate =
      newUsersLastMonth > 0
        ? ((newUsersThisMonth - newUsersLastMonth) / newUsersLastMonth) * 100
        : newUsersThisMonth > 0
        ? 100
        : 0;

    return NextResponse.json({
      users: {
        total: totalUsers,
        verified: verifiedUsers,
        admins: adminUsers,
        active: activeUsers,
        newThisMonth: newUsersThisMonth,
        newLastMonth: newUsersLastMonth,
        growthRate: Math.round(userGrowthRate * 100) / 100,
      },
      financial: {
        totalExpenses,
        totalIncome,
        netBalance: totalIncome - totalExpenses,
        monthlyExpenses,
        monthlyIncome,
        monthlyNetBalance: monthlyIncome - monthlyExpenses,
        totalTransactions: expenseCount + incomeCount,
        averageTransactionValue:
          expenseCount + incomeCount > 0
            ? (totalExpenses + totalIncome) / (expenseCount + incomeCount)
            : 0,
      },
      budgets: {
        totalActive: totalBudgets,
      },
      categories: {
        topExpenseCategories: topExpenseCategories.map((cat) => ({
          category: cat._id,
          total: cat.total,
          count: cat.count,
        })),
        topIncomeSources: topIncomeSources.map((src) => ({
          source: src._id,
          total: src.total,
          count: src.count,
        })),
      },
    });
  } catch (error) {
    console.error("Get analytics overview error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}






