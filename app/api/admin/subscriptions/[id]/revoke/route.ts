import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only superadmins can revoke subscriptions
    if (currentUser.role !== "superadmin") {
      return NextResponse.json(
        { error: "Forbidden: Only superadmins can revoke subscriptions" },
        { status: 403 }
      );
    }

    await connectToDatabase();
    const { id } = await params;

    // Find the user whose subscription to revoke
    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Revoke subscription by clearing subscription fields
    user.subscriptionPlan = null;
    user.subscriptionStatus = null;
    user.subscriptionExpiresAt = undefined;
    user.subscriptionStartedAt = undefined;

    await user.save();

    return NextResponse.json({
      message: `Subscription revoked successfully for ${user.firstName} ${user.lastName}`,
      user: {
        id: user._id.toString(),
        name: `${user.firstName} ${user.lastName}`,
        email: user.email,
        subscriptionPlan: null,
        subscriptionStatus: null,
      },
    });
  } catch (error) {
    console.error("Revoke subscription error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}


