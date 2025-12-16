import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Notification from "@/models/Notification";
import mongoose from "mongoose";

// POST - Mark all notifications as read
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || !isAdmin(currentUser)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await connectToDatabase();

    const userObjectId = new mongoose.Types.ObjectId(currentUser.userId);
    const result = await Notification.updateMany(
      {
        $or: [
          { userId: null }, // System-wide
          { userId: userObjectId }, // User-specific
        ],
        isRead: false,
      },
      {
        $set: {
          isRead: true,
          readAt: new Date(),
        },
      }
    );

    return NextResponse.json({
      message: "All notifications marked as read",
      updatedCount: result.modifiedCount,
    });
  } catch (error: any) {
    console.error("Error marking notifications as read:", error);
    return NextResponse.json(
      { error: "Failed to mark notifications as read", details: error.message },
      { status: 500 }
    );
  }
}

