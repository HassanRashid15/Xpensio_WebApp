import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Notification from "@/models/Notification";
import mongoose from "mongoose";
import { triggerNotificationUpdate } from "@/lib/pusher";

// GET - Get single notification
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

    const userObjectId = new mongoose.Types.ObjectId(currentUser.userId);
    const notification = await Notification.findOne({
      _id: id,
      $or: [
        { userId: null }, // System-wide
        { userId: userObjectId }, // User-specific
      ],
    });

    if (!notification) {
      return NextResponse.json({ error: "Notification not found" }, { status: 404 });
    }

    return NextResponse.json(notification);
  } catch (error: any) {
    console.error("Error fetching notification:", error);
    return NextResponse.json(
      { error: "Failed to fetch notification", details: error.message },
      { status: 500 }
    );
  }
}

// PUT - Update notification (mark as read/unread)
export async function PUT(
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

    const body = await request.json();
    const { isRead } = body;

    const updateData: any = {};
    if (isRead !== undefined) {
      updateData.isRead = isRead;
      if (isRead) {
        updateData.readAt = new Date();
      } else {
        updateData.readAt = null;
      }
    }

    const userObjectId = new mongoose.Types.ObjectId(currentUser.userId);
    const notification = await Notification.findOneAndUpdate(
      {
        _id: id,
        $or: [
          { userId: null },
          { userId: userObjectId },
        ],
      },
      updateData,
      { new: true }
    );

    if (!notification) {
      return NextResponse.json({ error: "Notification not found" }, { status: 404 });
    }

    // Get updated unread count
    const unreadCount = await Notification.countDocuments({
      $or: [
        { userId: null },
        { userId: userObjectId },
      ],
      isRead: false,
    });

    // Trigger Pusher event for real-time update
    await triggerNotificationUpdate(
      notification.userId ? notification.userId.toString() : null,
      notification._id.toString(),
      notification.isRead,
      unreadCount
    );

    return NextResponse.json(notification);
  } catch (error: any) {
    console.error("Error updating notification:", error);
    return NextResponse.json(
      { error: "Failed to update notification", details: error.message },
      { status: 500 }
    );
  }
}

// DELETE - Delete notification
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

    const userObjectId = new mongoose.Types.ObjectId(currentUser.userId);
    const notification = await Notification.findOneAndDelete({
      _id: id,
      $or: [
        { userId: null },
        { userId: userObjectId },
      ],
    });

    if (!notification) {
      return NextResponse.json({ error: "Notification not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Notification deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting notification:", error);
    return NextResponse.json(
      { error: "Failed to delete notification", details: error.message },
      { status: 500 }
    );
  }
}

