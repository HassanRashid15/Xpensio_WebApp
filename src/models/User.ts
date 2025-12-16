import mongoose, { Schema, Document, Model } from "mongoose";
import bcrypt from "bcryptjs";

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: "admin" | "user" | "HR" | "superadmin";
  isVerified: boolean;
  verificationCode?: string;
  verificationCodeExpires?: Date;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  loginAttempts: number;
  lockUntil?: Date;
  lastLogin?: Date;
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  twoFactorBackupCodes?: string[];
  twoFactorResetToken?: string;
  twoFactorResetExpires?: Date;
  isActive: boolean;
  subscriptionPlan?: "starter" | "growth" | null;
  subscriptionStatus?: "active" | "inactive" | "expired" | "trial" | null;
  subscriptionExpiresAt?: Date;
  subscriptionStartedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
  isLocked(): boolean;
  hasActiveSubscription(): boolean;
  hasFeature(feature: string): boolean;
}

const UserSchema = new Schema<IUser>(
  {
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
      minlength: [1, "First name must be at least 1 character"],
      maxlength: [50, "First name cannot exceed 50 characters"],
    },
    lastName: {
      type: String,
      required: [true, "Last name is required"],
      trim: true,
      minlength: [1, "Last name must be at least 1 character"],
      maxlength: [50, "Last name cannot exceed 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false,
    },
    role: {
      type: String,
      enum: ["admin", "user", "HR", "superadmin"],
      default: "admin",
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    verificationCode: {
      type: String,
      select: false,
    },
    verificationCodeExpires: {
      type: Date,
      select: false,
    },
    resetPasswordToken: {
      type: String,
      select: false,
    },
    resetPasswordExpires: {
      type: Date,
      select: false,
    },
    loginAttempts: {
      type: Number,
      default: 0,
      select: false,
    },
    lockUntil: {
      type: Date,
      select: false,
    },
    lastLogin: {
      type: Date,
    },
    twoFactorEnabled: {
      type: Boolean,
      default: false,
    },
    twoFactorSecret: {
      type: String,
      select: false,
    },
    twoFactorBackupCodes: {
      type: [String],
      select: false,
    },
    twoFactorResetToken: {
      type: String,
      select: false,
    },
    twoFactorResetExpires: {
      type: Date,
      select: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    subscriptionPlan: {
      type: String,
      enum: ["starter", "growth", null],
      default: null,
    },
    subscriptionStatus: {
      type: String,
      enum: ["active", "inactive", "expired", "trial", null],
      default: null,
    },
    subscriptionExpiresAt: {
      type: Date,
    },
    subscriptionStartedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
UserSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password method
UserSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

// Check if account is locked
UserSchema.methods.isLocked = function (): boolean {
  return !!(this.lockUntil && this.lockUntil > new Date());
};

// Check if user has active subscription
UserSchema.methods.hasActiveSubscription = function (): boolean {
  if (!this.subscriptionPlan || !this.subscriptionStatus) {
    return false;
  }
  if (this.subscriptionStatus === "active" || this.subscriptionStatus === "trial") {
    if (this.subscriptionExpiresAt) {
      return this.subscriptionExpiresAt > new Date();
    }
    return true;
  }
  return false;
};

// Check if user has access to a specific feature
UserSchema.methods.hasFeature = function (feature: string): boolean {
  // Superadmins have access to all features
  if (this.role === "superadmin") {
    return true;
  }

  if (!this.hasActiveSubscription()) {
    return false;
  }

  const plan = this.subscriptionPlan;
  
  // Feature definitions
  const features: Record<string, ("starter" | "growth")[]> = {
    // Starter features
    "expense_tracking": ["starter", "growth"],
    "income_tracking": ["starter", "growth"],
    "basic_budget": ["starter", "growth"],
    "dashboard": ["starter", "growth"],
    "basic_reports": ["starter", "growth"],
    "csv_export": ["starter", "growth"],
    "payment_methods": ["starter", "growth"],
    "monthly_yearly_filter": ["starter", "growth"],
    
    // Growth features (premium)
    "advanced_analytics": ["growth"],
    "visual_charts": ["growth"],
    "automated_reports": ["growth"],
    "receipt_upload": ["growth"],
    "expense_tags": ["growth"],
    "budget_alerts": ["growth"],
    "category_analysis": ["growth"],
    "income_breakdown": ["growth"],
    "pdf_excel_export": ["growth"],
    "custom_reports": ["growth"],
    "savings_rate": ["growth"],
    "cash_flow_tracking": ["growth"],
    "monthly_reports": ["growth"],
  };

  const allowedPlans = features[feature];
  if (!allowedPlans) {
    // Unknown feature - deny by default
    return false;
  }

  return allowedPlans.includes(plan as "starter" | "growth");
};

// Virtual for checking if locked
UserSchema.virtual("isAccountLocked").get(function () {
  return !!(this.lockUntil && this.lockUntil > new Date());
});

// Prevent model overwrite during hot reloading
// Delete the model if it exists to force recompilation with new schema
if (mongoose.models.User) {
  delete mongoose.models.User;
}

const User: Model<IUser> = mongoose.model<IUser>("User", UserSchema);

export default User;
