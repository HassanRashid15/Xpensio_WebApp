import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITeam extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  ownerId: mongoose.Types.ObjectId;
  members: Array<{
    userId: mongoose.Types.ObjectId;
    role: "owner" | "admin" | "member";
    joinedAt: Date;
  }>;
  settings: {
    allowMemberExpenseCreation: boolean;
    allowMemberIncomeCreation: boolean;
    requireApprovalForExpenses: boolean;
    requireApprovalForIncome: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

const TeamSchema = new Schema<ITeam>(
  {
    name: {
      type: String,
      required: [true, "Team name is required"],
      trim: true,
      maxlength: [100, "Team name cannot exceed 100 characters"],
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    members: [
      {
        userId: {
          type: Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        role: {
          type: String,
          enum: ["owner", "admin", "member"],
          default: "member",
        },
        joinedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    settings: {
      allowMemberExpenseCreation: {
        type: Boolean,
        default: true,
      },
      allowMemberIncomeCreation: {
        type: Boolean,
        default: true,
      },
      requireApprovalForExpenses: {
        type: Boolean,
        default: false,
      },
      requireApprovalForIncome: {
        type: Boolean,
        default: false,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
TeamSchema.index({ ownerId: 1 });
TeamSchema.index({ "members.userId": 1 });

const Team: Model<ITeam> =
  mongoose.models.Team || mongoose.model<ITeam>("Team", TeamSchema);

export default Team;



