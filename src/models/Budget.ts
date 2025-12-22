import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBudget extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  category: string;
  monthlyLimit: number;
  currentSpent: number;
  month: number; // 1-12
  year: number;
  alertThreshold?: number; // Percentage (e.g., 80 means alert at 80%)
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BudgetSchema = new Schema<IBudget>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },
    monthlyLimit: {
      type: Number,
      required: [true, "Monthly limit is required"],
      min: [0, "Monthly limit must be greater than or equal to 0"],
    },
    currentSpent: {
      type: Number,
      default: 0,
      min: [0, "Current spent cannot be negative"],
    },
    month: {
      type: Number,
      required: true,
      min: [1, "Month must be between 1 and 12"],
      max: [12, "Month must be between 1 and 12"],
    },
    year: {
      type: Number,
      required: true,
      min: [2020, "Year must be valid"],
    },
    alertThreshold: {
      type: Number,
      default: 80,
      min: [0, "Alert threshold must be between 0 and 100"],
      max: [100, "Alert threshold must be between 0 and 100"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
BudgetSchema.index({ userId: 1, year: 1, month: 1 });
BudgetSchema.index({ userId: 1, category: 1, year: 1, month: 1 });

const Budget: Model<IBudget> =
  mongoose.models.Budget || mongoose.model<IBudget>("Budget", BudgetSchema);

export default Budget;

















