import Pusher from "pusher";

// Server-side Pusher instance
export const pusherServer = new Pusher({
  appId: process.env.PUSHER_APP_ID!,
  key: process.env.PUSHER_KEY!,
  secret: process.env.PUSHER_SECRET!,
  cluster: process.env.PUSHER_CLUSTER || "us2",
  useTLS: true,
});

/**
 * Trigger a notification event to Pusher
 */
export async function triggerNotification(
  userId: string | null, // null for system-wide notifications
  notification: {
    _id: string;
    type: string;
    priority: string;
    title: string;
    message: string;
    link?: string;
    isRead: boolean;
    createdAt: string;
    metadata?: Record<string, any>;
  }
) {
  try {
    if (userId) {
      // User-specific notification
      await pusherServer.trigger(`user-${userId}`, "new-notification", {
        notification,
        unreadCount: 1, // Will be recalculated on client
      });
    } else {
      // System-wide notification (for all admins)
      await pusherServer.trigger("admin-notifications", "new-notification", {
        notification,
        unreadCount: 1, // Will be recalculated on client
      });
    }
  } catch (error) {
    console.error("Error triggering Pusher notification:", error);
    // Don't throw - notification is still saved in DB
  }
}

/**
 * Trigger notification update (read/unread status change)
 */
export async function triggerNotificationUpdate(
  userId: string | null,
  notificationId: string,
  isRead: boolean,
  unreadCount: number
) {
  try {
    if (userId) {
      await pusherServer.trigger(`user-${userId}`, "notification-updated", {
        notificationId,
        isRead,
        unreadCount,
      });
    } else {
      await pusherServer.trigger("admin-notifications", "notification-updated", {
        notificationId,
        isRead,
        unreadCount,
      });
    }
  } catch (error) {
    console.error("Error triggering Pusher notification update:", error);
  }
}










