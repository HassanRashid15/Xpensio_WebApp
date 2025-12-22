import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";

export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only superadmins can view all active subscriptions
    if (currentUser.role !== "superadmin") {
      return NextResponse.json(
        { error: "Forbidden: Only superadmins can view all subscriptions" },
        { status: 403 }
      );
    }

    await connectToDatabase();

    // Find all users with active subscriptions (excluding superadmins)
    const usersWithSubscriptions = await User.find({
      role: { $ne: "superadmin" }, // Exclude superadmins
      subscriptionPlan: { $exists: true, $ne: null },
      subscriptionStatus: { $in: ["active", "trial"] },
    })
      .select("firstName lastName email role subscriptionPlan subscriptionStatus subscriptionStartedAt subscriptionExpiresAt")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      subscriptions: usersWithSubscriptions.map((user) => ({
        _id: user._id.toString(),
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        subscriptionPlan: user.subscriptionPlan,
        subscriptionStatus: user.subscriptionStatus,
        subscriptionStartedAt: user.subscriptionStartedAt,
        subscriptionExpiresAt: user.subscriptionExpiresAt,
      })),
    });
  } catch (error) {
    console.error("Get active subscriptions error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}


