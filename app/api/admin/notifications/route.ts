import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Notification, { NotificationType, NotificationPriority } from "@/models/Notification";
import mongoose from "mongoose";
import { triggerNotification } from "@/lib/pusher";

// GET - Get all notifications for current admin user
export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || !isAdmin(currentUser)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const type = searchParams.get("type") as NotificationType | null;
    const priority = searchParams.get("priority") as NotificationPriority | null;
    const isRead = searchParams.get("isRead");
    const unreadOnly = searchParams.get("unreadOnly") === "true";

    // Build query: system-wide notifications (userId: null) OR user-specific notifications
    const userObjectId = new mongoose.Types.ObjectId(currentUser.userId);
    const query: any = {
      $or: [
        { userId: null }, // System-wide notifications
        { userId: userObjectId }, // User-specific notifications
      ],
    };

    if (type) {
      query.type = type;
    }

    if (priority) {
      query.priority = priority;
    }

    if (unreadOnly) {
      query.isRead = false;
    } else if (isRead !== null && isRead !== undefined) {
      query.isRead = isRead === "true";
    }

    const skip = (page - 1) * limit;

    const [notifications, total] = await Promise.all([
      Notification.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Notification.countDocuments(query),
    ]);

    // Get unread count
    const unreadCount = await Notification.countDocuments({
      ...query,
      isRead: false,
    });

    return NextResponse.json({
      notifications,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      unreadCount,
    });
  } catch (error: any) {
    console.error("Error fetching notifications:", error);
    return NextResponse.json(
      { error: "Failed to fetch notifications", details: error.message },
      { status: 500 }
    );
  }
}

// POST - Create a new notification (admin only)
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || !isAdmin(currentUser)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await connectToDatabase();

    const body = await request.json();
    const { userId, type, priority, title, message, link, metadata } = body;

    if (!type || !title || !message) {
      return NextResponse.json(
        { error: "Type, title, and message are required" },
        { status: 400 }
      );
    }

    const notification = await Notification.create({
      userId: userId || null, // null for system-wide
      type: type as NotificationType,
      priority: (priority || "medium") as NotificationPriority,
      title,
      message,
      link: link || undefined,
      metadata: metadata || {},
      isRead: false,
    });

    // Trigger Pusher event for real-time update
    const notificationData = {
      _id: notification._id.toString(),
      type: notification.type,
      priority: notification.priority,
      title: notification.title,
      message: notification.message,
      link: notification.link,
      isRead: notification.isRead,
      createdAt: notification.createdAt.toISOString(),
      metadata: notification.metadata,
    };

    await triggerNotification(userId || null, notificationData);

    return NextResponse.json(notification, { status: 201 });
  } catch (error: any) {
    console.error("Error creating notification:", error);
    return NextResponse.json(
      { error: "Failed to create notification", details: error.message },
      { status: 500 }
    );
  }
}

