import mongoose, { Schema, Document, Model } from "mongoose";
import crypto from "crypto";

export interface IApiKey extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  teamId?: mongoose.Types.ObjectId;
  name: string;
  key: string; // Hashed key
  keyPrefix: string; // First 8 characters for display
  permissions: string[];
  lastUsed?: Date;
  expiresAt?: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  generateKey(): string;
  verifyKey(candidateKey: string): boolean;
}

const ApiKeySchema = new Schema<IApiKey>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    teamId: {
      type: Schema.Types.ObjectId,
      ref: "Team",
      index: true,
    },
    name: {
      type: String,
      required: [true, "API key name is required"],
      trim: true,
      maxlength: [100, "API key name cannot exceed 100 characters"],
    },
    key: {
      type: String,
      required: true,
    },
    keyPrefix: {
      type: String,
      required: true,
    },
    permissions: {
      type: [String],
      default: ["read:expenses", "read:income", "read:budgets"],
    },
    lastUsed: {
      type: Date,
    },
    expiresAt: {
      type: Date,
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

// Generate API key
ApiKeySchema.methods.generateKey = function (): string {
  const key = `xp_${crypto.randomBytes(32).toString("hex")}`;
  this.key = crypto.createHash("sha256").update(key).digest("hex");
  this.keyPrefix = key.substring(0, 8);
  return key;
};

// Verify API key
ApiKeySchema.methods.verifyKey = function (candidateKey: string): boolean {
  const hash = crypto.createHash("sha256").update(candidateKey).digest("hex");
  return hash === this.key;
};

// Indexes
ApiKeySchema.index({ userId: 1, isActive: 1 });
ApiKeySchema.index({ keyPrefix: 1 });

const ApiKey: Model<IApiKey> =
  mongoose.models.ApiKey || mongoose.model<IApiKey>("ApiKey", ApiKeySchema);

export default ApiKey;

