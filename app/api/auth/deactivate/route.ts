import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import Expense from "@/models/Expense";
import Income from "@/models/Income";
import Budget from "@/models/Budget";
import Approval from "@/models/Approval";

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectToDatabase();
    const userId = currentUser.userId;

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Check if the user is an admin or superadmin
    const isAdminUser = user.role === "admin" || user.role === "superadmin" || user.role === "HR";
    
    if (isAdminUser) {
      // Create an approval request for superadmin instead of deleting immediately
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24); // 24 hours from now

      const approval = new Approval({
        type: "user",
        status: "pending",
        title: `Deactivate ${user.role} Account`,
        description: `${user.firstName} ${user.lastName} (${user.email}) requested to deactivate their own ${user.role} account.`,
        requestedBy: userId,
        expiresAt: expiresAt,
        metadata: {
          action: "deactivate",
          userId: user._id.toString(),
          userEmail: user.email,
          userName: `${user.firstName} ${user.lastName}`,
          userRole: user.role,
          isSelfDeactivation: true,
        },
      });

      await approval.save();

      return NextResponse.json({
        message: "Approval request created. Superadmin will review within 24 hours.",
        approvalId: approval._id.toString(),
        requiresApproval: true,
      });
    }

    // For non-admin users, delete immediately
    // Delete all related data first
    await Promise.all([
      Expense.deleteMany({ userId }),
      Income.deleteMany({ userId }),
      Budget.deleteMany({ userId }),
    ]);

    // Permanently delete the user account
    await User.findByIdAndDelete(userId);

    // Clear the auth cookie to log out the user
    const response = NextResponse.json({
      message: "Account deleted permanently",
    });

    response.cookies.set("auth_token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 0, // Expire immediately
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Delete account error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}


