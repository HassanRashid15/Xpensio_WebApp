import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import Expense from "@/models/Expense";
import Income from "@/models/Income";

// GET - Get all users (admin only)
export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search") || "";
    const role = searchParams.get("role");
    const isVerified = searchParams.get("isVerified");

    const query: any = {};

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    if (role) {
      query.role = role;
    }

    if (isVerified !== null && isVerified !== undefined) {
      query.isVerified = isVerified === "true";
    }

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find(query)
        .select("-password -twoFactorSecret -twoFactorBackupCodes -verificationCode -resetPasswordToken")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query),
    ]);

    // Get user statistics
    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        const [expenseCount, incomeCount, totalExpenses, totalIncome] = await Promise.all([
          Expense.countDocuments({ userId: user._id }),
          Income.countDocuments({ userId: user._id }),
          Expense.aggregate([
            { $match: { userId: user._id } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ]).then((result) => result[0]?.total || 0),
          Income.aggregate([
            { $match: { userId: user._id } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ]).then((result) => result[0]?.total || 0),
        ]);

        return {
          ...user,
          name: `${user.firstName} ${user.lastName}`, // Computed full name for backward compatibility
          stats: {
            expenseCount,
            incomeCount,
            totalExpenses,
            totalIncome,
            netBalance: totalIncome - totalExpenses,
          },
        };
      })
    );

    return NextResponse.json({
      users: usersWithStats,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get users error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}


