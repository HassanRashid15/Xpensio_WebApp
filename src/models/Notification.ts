import mongoose, { Schema, Document, Model } from "mongoose";

export type NotificationType = 
  | "system" 
  | "user_activity" 
  | "budget_alert" 
  | "security" 
  | "financial" 
  | "user_registration"
  | "account_locked"
  | "error";

export type NotificationPriority = "low" | "medium" | "high" | "urgent";

export interface INotification extends Document {
  _id: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId; // null for system-wide notifications
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  link?: string; // Optional link to related page
  isRead: boolean;
  readAt?: Date;
  metadata?: Record<string, any>; // Additional data (e.g., user ID, amount, etc.)
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
      default: null, // null means system-wide notification for all admins
    },
    type: {
      type: String,
      enum: ["system", "user_activity", "budget_alert", "security", "financial", "user_registration", "account_locked", "error"],
      required: true,
      index: true,
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
      index: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    message: {
      type: String,
      required: [true, "Message is required"],
      trim: true,
      maxlength: [1000, "Message cannot exceed 1000 characters"],
    },
    link: {
      type: String,
      trim: true,
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    readAt: {
      type: Date,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
NotificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
NotificationSchema.index({ type: 1, createdAt: -1 });
NotificationSchema.index({ priority: 1, isRead: 1 });
NotificationSchema.index({ createdAt: -1 }); // For system-wide notifications

const Notification: Model<INotification> =
  mongoose.models.Notification || mongoose.model<INotification>("Notification", NotificationSchema);

export default Notification;










