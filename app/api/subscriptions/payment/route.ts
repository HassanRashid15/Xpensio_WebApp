import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import Payment from "@/models/Payment";
import { processPayment } from "@/lib/payments";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

// Plan pricing in PKR
const PLAN_PRICES = {
  starter: 29,
  growth: 79,
};

// POST - Process payment and activate subscription
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const planId = formData.get("planId") as string;
    const paymentMethod = formData.get("paymentMethod") as string;
    const transactionId = formData.get("transactionId") as string;
    const receipt = formData.get("receipt") as File | null;
    const cardNumber = formData.get("cardNumber") as string;
    const cardExpiry = formData.get("cardExpiry") as string;
    const cardCvv = formData.get("cardCvv") as string;
    const cardName = formData.get("cardName") as string;

    // Validate planId
    if (!planId || !["starter", "growth"].includes(planId)) {
      return NextResponse.json(
        { error: "Invalid plan. Must be 'starter' or 'growth'" },
        { status: 400 }
      );
    }

    // Validate payment method
    const validPaymentMethods = ["jazzcash", "easypaisa", "bank", "card"];
    if (!paymentMethod || !validPaymentMethods.includes(paymentMethod)) {
      return NextResponse.json(
        { error: "Invalid payment method" },
        { status: 400 }
      );
    }

    // For non-card payments, require transaction ID
    if (paymentMethod !== "card" && !transactionId) {
      return NextResponse.json(
        { error: "Transaction ID is required for this payment method" },
        { status: 400 }
      );
    }

    // For card payments, validate card details
    if (paymentMethod === "card") {
      if (!cardNumber || !cardExpiry || !cardCvv || !cardName) {
        return NextResponse.json(
          { error: "All card details are required" },
          { status: 400 }
        );
      }
    }

    await connectToDatabase();

    // Find the user
    const user = await User.findById(currentUser.userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get plan price
    const amount = PLAN_PRICES[planId as keyof typeof PLAN_PRICES];

    // Handle receipt upload if provided
    let receiptUrl: string | undefined;
    if (receipt && receipt.size > 0) {
      try {
        // Create uploads directory if it doesn't exist
        const uploadsDir = join(process.cwd(), "public", "uploads", "payments");
        if (!existsSync(uploadsDir)) {
          await mkdir(uploadsDir, { recursive: true });
        }

        // Generate unique filename
        const timestamp = Date.now();
        const randomString = Math.random().toString(36).substring(2, 15);
        const fileExtension = receipt.name.split(".").pop() || "pdf";
        const fileName = `${currentUser.userId}_${timestamp}_${randomString}.${fileExtension}`;
        const filePath = join(uploadsDir, fileName);

        // Save file
        const bytes = await receipt.arrayBuffer();
        const buffer = Buffer.from(bytes);
        await writeFile(filePath, buffer);

        receiptUrl = `/uploads/payments/${fileName}`;
      } catch (error) {
        console.error("Receipt upload error:", error);
        // Continue without receipt if upload fails
      }
    }

    // Process payment through gateway
    const paymentResult = await processPayment({
      amount,
      currency: "PKR",
      paymentMethod: paymentMethod === "card" ? "stripe" : (paymentMethod as any),
      planId: planId as "starter" | "growth",
      userId: currentUser.userId,
      userEmail: user.email,
      transactionId,
      cardDetails: paymentMethod === "card" ? {
        number: cardNumber,
        expiry: cardExpiry,
        cvv: cardCvv,
        name: cardName,
      } : undefined,
      metadata: {
        receiptUrl,
      },
    });

    // Create payment record
    const payment = await Payment.create({
      userId: user._id,
      planId: planId as "starter" | "growth",
      amount,
      currency: "PKR",
      paymentMethod: paymentMethod === "card" ? "stripe" : (paymentMethod as any),
      status: paymentResult.status,
      transactionId: paymentResult.transactionId || transactionId,
      gatewayTransactionId: paymentResult.gatewayTransactionId,
      receiptUrl,
      gatewayResponse: paymentResult.metadata,
      metadata: paymentMethod === "card" ? {
        cardLast4: cardNumber.slice(-4),
        cardBrand: "visa", // Would be determined from card number in production
      } : undefined,
    });

    // Calculate subscription dates
    const now = new Date();
    const trialExpiresAt = new Date(now);
    trialExpiresAt.setDate(trialExpiresAt.getDate() + 14);

    // Determine subscription status based on payment result
    let subscriptionStatus: "active" | "inactive" | "expired" | "trial" | null;
    if (paymentResult.status === "completed") {
      subscriptionStatus = "trial"; // Start with trial
    } else if (paymentResult.status === "pending") {
      subscriptionStatus = "trial"; // Still start trial, but payment pending
    } else {
      subscriptionStatus = null; // Payment failed
    }

    // Only update subscription if payment was successful or pending
    if (paymentResult.success) {
      // Update user subscription
      user.subscriptionPlan = planId as "starter" | "growth";
      user.subscriptionStatus = subscriptionStatus;
      user.subscriptionStartedAt = now;
      user.subscriptionExpiresAt = trialExpiresAt;
      await user.save();

      // Update payment with subscription reference
      payment.subscriptionId = user._id;
      await payment.save();
    }

    // Return response
    if (!paymentResult.success) {
      return NextResponse.json(
        {
          error: paymentResult.error || "Payment processing failed",
          paymentId: payment._id.toString(),
          status: paymentResult.status,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        subscriptionId: user._id.toString(),
        paymentId: payment._id.toString(),
        planId: user.subscriptionPlan,
        status: user.subscriptionStatus,
        startedAt: user.subscriptionStartedAt,
        expiresAt: user.subscriptionExpiresAt,
        message: paymentResult.message || "Payment processed successfully. Your subscription is now active!",
        paymentMethod,
        transactionId: paymentResult.transactionId || transactionId,
        paymentStatus: paymentResult.status,
        requiresVerification: paymentResult.status === "pending",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Payment processing error:", error);
    return NextResponse.json(
      { error: "Failed to process payment" },
      { status: 500 }
    );
  }
}



