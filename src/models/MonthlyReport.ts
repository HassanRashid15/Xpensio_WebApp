import mongoose, { Schema, Document, Model } from "mongoose";

export interface IMonthlyReport extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  month: number;
  year: number;
  reportData: {
    totalIncome: number;
    totalExpense: number;
    netBalance: number;
    savingsRate: number;
    topExpenseCategories: Array<{ category: string; amount: number }>;
    topIncomeSources: Array<{ source: string; amount: number }>;
    budgetStatus: Array<{
      category: string;
      limit: number;
      spent: number;
      percentage: number;
    }>;
  };
  sentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const MonthlyReportSchema = new Schema<IMonthlyReport>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    year: {
      type: Number,
      required: true,
    },
    reportData: {
      totalIncome: { type: Number, default: 0 },
      totalExpense: { type: Number, default: 0 },
      netBalance: { type: Number, default: 0 },
      savingsRate: { type: Number, default: 0 },
      topExpenseCategories: [
        {
          category: String,
          amount: Number,
        },
      ],
      topIncomeSources: [
        {
          source: String,
          amount: Number,
        },
      ],
      budgetStatus: [
        {
          category: String,
          limit: Number,
          spent: Number,
          percentage: Number,
        },
      ],
    },
    sentAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
MonthlyReportSchema.index({ userId: 1, year: 1, month: 1 }, { unique: true });

const MonthlyReport: Model<IMonthlyReport> =
  mongoose.models.MonthlyReport ||
  mongoose.model<IMonthlyReport>("MonthlyReport", MonthlyReportSchema);

export default MonthlyReport;



