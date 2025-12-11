import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Expense from "@/models/Expense";
import User from "@/models/User";

// GET - Get all expense records across all users (admin only)
export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const month = searchParams.get("month");
    const year = searchParams.get("year");
    const category = searchParams.get("category");
    const limit = parseInt(searchParams.get("limit") || "1000");

    const query: any = {}; // No userId filter - get all users' expenses

    if (month && year) {
      const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
      const endDate = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59, 999);
      query.date = { $gte: startDate, $lte: endDate };
    }

    if (category) {
      query.category = category;
    }

    const expenseRecords = await Expense.find(query)
      .sort({ date: -1 })
      .limit(limit)
      .lean();

    // Get unique user IDs
    const userIds = [...new Set(expenseRecords.map((expense) => expense.userId.toString()))];

    // Fetch all users in one query
    const users = await User.find({ _id: { $in: userIds } })
      .select("firstName lastName email")
      .lean();

    // Create a map for quick lookup
    const userMap = new Map(
      users.map((user) => [
        user._id.toString(),
        {
          name: `${user.firstName} ${user.lastName}`,
          email: user.email,
        },
      ])
    );

    // Populate user information
    const expensesWithUsers = expenseRecords.map((expense) => ({
      ...expense,
      user: userMap.get(expense.userId.toString()) || null,
    }));

    return NextResponse.json({ expenses: expensesWithUsers });
  } catch (error) {
    console.error("Get admin expenses error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

