import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Notification from "@/models/Notification";

// POST - Create a test notification
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || !isAdmin(currentUser)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await connectToDatabase();

    // Create a test notification
    const testNotification = await Notification.create({
      userId: null, // System-wide notification
      type: "system",
      priority: "high",
      title: "Test Notification",
      message: "This is a test notification to verify the notification system is working correctly.",
      link: "/admin",
      metadata: {
        test: true,
        createdAt: new Date().toISOString(),
      },
      isRead: false,
    });

    return NextResponse.json({
      message: "Test notification created successfully",
      notification: testNotification,
    });
  } catch (error: any) {
    console.error("Error creating test notification:", error);
    return NextResponse.json(
      { error: "Failed to create test notification", details: error.message },
      { status: 500 }
    );
  }
}










