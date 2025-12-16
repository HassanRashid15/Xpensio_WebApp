import Notification, { NotificationType, NotificationPriority } from "@/models/Notification";
import connectToDatabase from "@/lib/mongodb";
import { triggerNotification } from "@/lib/pusher";

interface CreateNotificationOptions {
  userId?: string | null; // null for system-wide notifications
  type: NotificationType;
  priority?: NotificationPriority;
  title: string;
  message: string;
  link?: string;
  metadata?: Record<string, any>;
}

/**
 * Create a notification
 * @param options Notification options
 * @returns Created notification
 */
export async function createNotification(options: CreateNotificationOptions) {
  try {
    await connectToDatabase();

    const notification = await Notification.create({
      userId: options.userId || null,
      type: options.type,
      priority: options.priority || "medium",
      title: options.title,
      message: options.message,
      link: options.link,
      metadata: options.metadata || {},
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

    await triggerNotification(options.userId || null, notificationData);

    return notification;
  } catch (error) {
    console.error("Error creating notification:", error);
    throw error;
  }
}

/**
 * Create a system notification (for all admins)
 */
export async function createSystemNotification(
  type: NotificationType,
  title: string,
  message: string,
  priority: NotificationPriority = "medium",
  link?: string,
  metadata?: Record<string, any>
) {
  return createNotification({
    userId: null, // System-wide
    type,
    priority,
    title,
    message,
    link,
    metadata,
  });
}

/**
 * Create a user-specific notification
 */
export async function createUserNotification(
  userId: string,
  type: NotificationType,
  title: string,
  message: string,
  priority: NotificationPriority = "medium",
  link?: string,
  metadata?: Record<string, any>
) {
  return createNotification({
    userId,
    type,
    priority,
    title,
    message,
    link,
    metadata,
  });
}

/**
 * Helper functions for common notification types
 */
export const NotificationHelpers = {
  // User registration notification
  async userRegistered(userId: string, userName: string, userEmail: string) {
    return createSystemNotification(
      "user_registration",
      "New User Registered",
      `${userName} (${userEmail}) has registered`,
      "medium",
      `/admin/users`,
      { userId, userName, userEmail }
    );
  },

  // Account locked notification
  async accountLocked(userId: string, userName: string, userEmail: string) {
    return createSystemNotification(
      "account_locked",
      "Account Locked",
      `Account for ${userName} (${userEmail}) has been locked due to multiple failed login attempts`,
      "high",
      `/admin/users`,
      { userId, userName, userEmail }
    );
  },

  // Budget alert notification
  async budgetExceeded(
    userId: string,
    userName: string,
    category: string,
    amount: number,
    limit: number
  ) {
    return createSystemNotification(
      "budget_alert",
      "Budget Exceeded",
      `${userName} has exceeded their budget for ${category}. Spent: $${amount.toFixed(2)} / Limit: $${limit.toFixed(2)}`,
      "high",
      `/admin/budgets`,
      { userId, userName, category, amount, limit }
    );
  },

  // Budget threshold alert (e.g., 80% reached)
  async budgetThresholdReached(
    userId: string,
    userName: string,
    category: string,
    percentage: number,
    amount: number,
    limit: number
  ) {
    return createSystemNotification(
      "budget_alert",
      "Budget Threshold Reached",
      `${userName} has reached ${percentage}% of their budget for ${category}. Spent: $${amount.toFixed(2)} / Limit: $${limit.toFixed(2)}`,
      "medium",
      `/admin/budgets`,
      { userId, userName, category, percentage, amount, limit }
    );
  },

  // Security alert
  async securityAlert(title: string, message: string, metadata?: Record<string, any>) {
    return createSystemNotification(
      "security",
      title,
      message,
      "high",
      undefined,
      metadata
    );
  },

  // Error notification
  async systemError(error: string, details?: Record<string, any>) {
    return createSystemNotification(
      "error",
      "System Error",
      error,
      "urgent",
      undefined,
      details
    );
  },

  // Financial alert
  async financialAlert(title: string, message: string, metadata?: Record<string, any>) {
    return createSystemNotification(
      "financial",
      title,
      message,
      "medium",
      undefined,
      metadata
    );
  },

  // User activity notification
  async userActivity(activity: string, userId: string, userName: string, metadata?: Record<string, any>) {
    return createSystemNotification(
      "user_activity",
      "User Activity",
      `${userName}: ${activity}`,
      "low",
      `/admin/users`,
      { userId, userName, ...metadata }
    );
  },
};

