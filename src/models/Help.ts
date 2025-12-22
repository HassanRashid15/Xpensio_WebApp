import mongoose, { Schema, Document, Model } from "mongoose";

export interface IHelp extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  content: string;
  category: string;
  order: number;
  isActive: boolean;
  createdBy: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const HelpSchema = new Schema<IHelp>(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    content: {
      type: String,
      required: [true, "Content is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
      default: "General",
    },
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
HelpSchema.index({ category: 1, order: 1, isActive: 1 });

// Prevent model overwrite during hot reloading
const Help: Model<IHelp> =
  mongoose.models.Help || mongoose.model<IHelp>("Help", HelpSchema);

export default Help;















