import mongoose, { Schema, Document, Model } from "mongoose";

export type ApprovalType = "expense" | "income" | "budget" | "user" | "subscription" | "other";
export type ApprovalStatus = "pending" | "approved" | "rejected";

export interface IApproval extends Document {
  _id: mongoose.Types.ObjectId;
  type: ApprovalType;
  status: ApprovalStatus;
  title: string;
  description: string;
  amount?: number;
  requestedBy: mongoose.Types.ObjectId;
  reviewedBy?: mongoose.Types.ObjectId;
  reviewedAt?: Date;
  rejectionReason?: string;
  expiresAt?: Date; // Expiration date for time-sensitive approvals (e.g., 24 hours)
  metadata?: Record<string, any>; // Additional data (e.g., related entity ID, etc.)
  createdAt: Date;
  updatedAt: Date;
}

const ApprovalSchema = new Schema<IApproval>(
  {
    type: {
      type: String,
      enum: ["expense", "income", "budget", "user", "subscription", "other"],
      required: [true, "Approval type is required"],
      index: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },
    amount: {
      type: Number,
      min: [0, "Amount must be greater than or equal to 0"],
    },
    requestedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Requester is required"],
      index: true,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    reviewedAt: {
      type: Date,
    },
    rejectionReason: {
      type: String,
      trim: true,
      maxlength: [500, "Rejection reason cannot exceed 500 characters"],
    },
    expiresAt: {
      type: Date,
      index: true,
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
ApprovalSchema.index({ status: 1, createdAt: -1 });
ApprovalSchema.index({ type: 1, status: 1 });
ApprovalSchema.index({ requestedBy: 1, status: 1 });
ApprovalSchema.index({ reviewedBy: 1 });
ApprovalSchema.index({ expiresAt: 1, status: 1 }); // For finding expired pending approvals

// Prevent model overwrite during hot reloading
if (mongoose.models.Approval) {
  delete mongoose.models.Approval;
}

const Approval: Model<IApproval> = mongoose.model<IApproval>("Approval", ApprovalSchema);

export default Approval;

