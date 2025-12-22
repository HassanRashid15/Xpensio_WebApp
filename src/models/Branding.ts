import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBranding extends Document {
  _id: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId; // For user-level branding
  teamId?: mongoose.Types.ObjectId; // For team-level branding
  logoUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  companyName?: string;
  customDomain?: string;
  emailSignature?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BrandingSchema = new Schema<IBranding>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    teamId: {
      type: Schema.Types.ObjectId,
      ref: "Team",
      index: true,
    },
    logoUrl: {
      type: String,
      trim: true,
    },
    primaryColor: {
      type: String,
      default: "#4ade80",
      match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Invalid color format"],
    },
    secondaryColor: {
      type: String,
      default: "#22c55e",
      match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Invalid color format"],
    },
    companyName: {
      type: String,
      trim: true,
      maxlength: [100, "Company name cannot exceed 100 characters"],
    },
    customDomain: {
      type: String,
      trim: true,
      lowercase: true,
    },
    emailSignature: {
      type: String,
      maxlength: [500, "Email signature cannot exceed 500 characters"],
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

// Indexes
BrandingSchema.index({ userId: 1, isActive: 1 });
BrandingSchema.index({ teamId: 1, isActive: 1 });

const Branding: Model<IBranding> =
  mongoose.models.Branding || mongoose.model<IBranding>("Branding", BrandingSchema);

export default Branding;



