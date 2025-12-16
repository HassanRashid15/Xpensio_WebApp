import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import Expense from "@/models/Expense";
import Income from "@/models/Income";
import Budget from "@/models/Budget";

// GET - Get system-wide analytics overview or specific admin's analytics (superadmin only)
export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!isAdmin(currentUser)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    // Only superadmin can view specific admin's analytics
    const isViewingSpecificAdmin = userId && currentUser.role === "superadmin";
    const targetUserId = isViewingSpecificAdmin ? userId : null;

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    // User statistics - only show platform-wide stats, not user-specific
    // When viewing specific admin, set user stats to 0 or 1 (for the selected admin)
    let totalUsers, verifiedUsers, adminUsers, activeUsers, newUsersThisMonth, newUsersLastMonth;
    
    if (targetUserId) {
      // Viewing specific admin - get that user's info
      const targetUser = await User.findById(targetUserId).lean();
      totalUsers = targetUser ? 1 : 0;
      verifiedUsers = targetUser?.isVerified ? 1 : 0;
      adminUsers = (targetUser?.role === "admin" || targetUser?.role === "superadmin") ? 1 : 0;
      activeUsers = targetUser?.lastLogin && new Date(targetUser.lastLogin) >= thirtyDaysAgo ? 1 : 0;
      newUsersThisMonth = targetUser?.createdAt && new Date(targetUser.createdAt) >= thisMonthStart ? 1 : 0;
      newUsersLastMonth = targetUser?.createdAt && 
        new Date(targetUser.createdAt) >= lastMonthStart && 
        new Date(targetUser.createdAt) <= lastMonthEnd ? 1 : 0;
    } else {
      // Platform-wide stats
      const activeUserQuery = { isActive: { $ne: false } };
      [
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
    }

    // Financial statistics - filter by userId if viewing specific admin
    const expenseMatch = targetUserId ? { userId: targetUserId } : {};
    const incomeMatch = targetUserId ? { userId: targetUserId } : {};
    
    const [
      totalExpensesResult,
      totalIncomeResult,
      monthlyExpensesResult,
      monthlyIncomeResult,
      expenseCount,
      incomeCount,
    ] = await Promise.all([
      Expense.aggregate([
        { $match: expenseMatch },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Income.aggregate([
        { $match: incomeMatch },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Expense.aggregate([
        {
          $match: {
            ...expenseMatch,
            date: { $gte: thisMonthStart },
          },
        },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Income.aggregate([
        {
          $match: {
            ...incomeMatch,
            date: { $gte: thisMonthStart },
          },
        },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Expense.countDocuments(expenseMatch),
      Income.countDocuments(incomeMatch),
    ]);

    const totalExpenses = totalExpensesResult[0]?.total || 0;
    const totalIncome = totalIncomeResult[0]?.total || 0;
    const monthlyExpenses = monthlyExpensesResult[0]?.total || 0;
    const monthlyIncome = monthlyIncomeResult[0]?.total || 0;

    // Budget statistics - filter by userId if viewing specific admin
    const budgetMatch = targetUserId 
      ? { userId: targetUserId, isActive: true }
      : { isActive: true };
    const totalBudgets = await Budget.countDocuments(budgetMatch);

    // Category analysis - filter by userId if viewing specific admin
    const topExpenseCategories = await Expense.aggregate([
      ...(targetUserId ? [{ $match: { userId: targetUserId } }] : []),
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
      ...(targetUserId ? [{ $match: { userId: targetUserId } }] : []),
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






