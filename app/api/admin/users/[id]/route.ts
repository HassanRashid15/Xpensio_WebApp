import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import Approval from "@/models/Approval";

// GET - Get single user details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || !isAdmin(currentUser)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await connectToDatabase();
    const { id } = await params;

    const user = await User.findById(id)
      .select("-password -twoFactorSecret -twoFactorBackupCodes -verificationCode -resetPasswordToken")
      .lean();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Get user error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// PUT - Update user
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || !isAdmin(currentUser)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    const { firstName, lastName, email, role, isVerified } = body;

    await connectToDatabase();
    const { id } = await params;

    const updateData: any = {};
    if (firstName !== undefined) updateData.firstName = firstName.trim();
    if (lastName !== undefined) updateData.lastName = lastName.trim();
    if (email !== undefined) updateData.email = email.toLowerCase();
    if (role !== undefined) updateData.role = role;
    if (isVerified !== undefined) updateData.isVerified = isVerified;

    const user = await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).select("-password -twoFactorSecret -twoFactorBackupCodes");

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (error: any) {
    console.error("Update user error:", error);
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

// DELETE - Delete user
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || !isAdmin(currentUser)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await connectToDatabase();
    const { id } = await params;

    // Prevent deleting yourself
    if (id === currentUser.userId.toString()) {
      return NextResponse.json(
        { error: "Cannot delete your own account" },
        { status: 400 }
      );
    }

    const userToDelete = await User.findById(id);

    if (!userToDelete) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Fetch current user details from database
    const currentUserDetails = await User.findById(currentUser.userId);

    // Check if the user being deleted is an admin or superadmin
    const isAdminUser = userToDelete.role === "admin" || userToDelete.role === "superadmin" || userToDelete.role === "HR";
    
    if (isAdminUser) {
      // Create an approval request for superadmin instead of deleting immediately
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24); // 24 hours from now

      const requestedByName = currentUserDetails 
        ? `${currentUserDetails.firstName || ""} ${currentUserDetails.lastName || ""}`.trim() || currentUserDetails.email
        : currentUser.email || "Admin";

      const approval = new Approval({
        type: "user",
        status: "pending",
        title: `Delete ${userToDelete.role} Account`,
        description: `${requestedByName} requested to delete ${userToDelete.role} account: ${userToDelete.firstName} ${userToDelete.lastName} (${userToDelete.email})`,
        requestedBy: currentUser.userId,
        expiresAt: expiresAt,
        metadata: {
          action: "delete",
          userId: userToDelete._id.toString(),
          userEmail: userToDelete.email,
          userName: `${userToDelete.firstName} ${userToDelete.lastName}`,
          userRole: userToDelete.role,
          requestedByUserId: currentUser.userId.toString(),
          requestedByName: requestedByName,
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
    await User.findByIdAndDelete(id);

    return NextResponse.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Delete user error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}


