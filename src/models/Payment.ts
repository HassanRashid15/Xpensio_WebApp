import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPayment extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  subscriptionId?: mongoose.Types.ObjectId;
  planId: "starter" | "growth";
  amount: number;
  currency: string;
  paymentMethod: "jazzcash" | "easypaisa" | "bank" | "card" | "stripe";
  status: "pending" | "processing" | "completed" | "failed" | "refunded";
  transactionId?: string;
  gatewayTransactionId?: string;
  receiptUrl?: string;
  gatewayResponse?: any;
  failureReason?: string;
  metadata?: {
    cardLast4?: string;
    cardBrand?: string;
    bankName?: string;
    accountNumber?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    subscriptionId: {
      type: Schema.Types.ObjectId,
      ref: "Subscription",
      index: true,
    },
    planId: {
      type: String,
      enum: ["starter", "growth"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: "PKR",
    },
    paymentMethod: {
      type: String,
      enum: ["jazzcash", "easypaisa", "bank", "card", "stripe"],
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed", "refunded"],
      default: "pending",
      index: true,
    },
    transactionId: {
      type: String,
      index: true,
    },
    gatewayTransactionId: {
      type: String,
      index: true,
    },
    receiptUrl: {
      type: String,
    },
    gatewayResponse: {
      type: Schema.Types.Mixed,
    },
    failureReason: {
      type: String,
    },
    metadata: {
      cardLast4: String,
      cardBrand: String,
      bankName: String,
      accountNumber: String,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent model overwrite during hot reloading
if (mongoose.models.Payment) {
  delete mongoose.models.Payment;
}

const Payment: Model<IPayment> = mongoose.model<IPayment>("Payment", PaymentSchema);

export default Payment;



