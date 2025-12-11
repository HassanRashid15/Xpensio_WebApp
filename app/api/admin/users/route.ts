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
    const isActive = searchParams.get("isActive");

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

    // By default, exclude deactivated accounts unless explicitly requested
    if (isActive !== null && isActive !== undefined) {
      if (isActive === "true") {
        // Active: isActive is true OR isActive doesn't exist (defaults to active)
        // Use $ne: false to match true or undefined
        query.isActive = { $ne: false };
      } else {
        // Inactive: isActive is explicitly false
        query.isActive = false;
      }
    } else {
      // Default: exclude deactivated accounts (only show active accounts)
      query.isActive = { $ne: false };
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

// POST - Create a new user (admin only)
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    const { firstName, lastName, email, password, role } = body;

    // Validate input
    if (!firstName || typeof firstName !== "string" || firstName.trim().length === 0) {
      return NextResponse.json(
        { error: "First name is required" },
        { status: 400 }
      );
    }

    if (!lastName || typeof lastName !== "string" || lastName.trim().length === 0) {
      return NextResponse.json(
        { error: "Last name is required" },
        { status: 400 }
      );
    }

    if (!email || typeof email !== "string" || email.trim().length === 0) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    if (!password || typeof password !== "string" || password.length === 0) {
      return NextResponse.json(
        { error: "Password is required" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    // Validate role - only admin allowed for new users
    const userRole = role || "admin";
    if (userRole !== "admin") {
      return NextResponse.json(
        { error: "Role must be 'admin' for new users" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 }
      );
    }

    // Create new user (automatically verified)
    const user = await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: userRole,
      isVerified: true, // Automatically verified when created by admin
    });

    return NextResponse.json(
      {
        user: {
          _id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified,
        },
        message: "User created successfully",
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Create user error:", error);
    if (error.code === 11000) {
      return NextResponse.json(
        { error: "Email already exists" },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}


