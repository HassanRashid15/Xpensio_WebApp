import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import Payment from "@/models/Payment";
import User from "@/models/User";
import crypto from "crypto";

/**
 * JazzCash Payment Callback Handler
 * 
 * This endpoint receives the payment response from JazzCash after user completes payment
 * JazzCash will redirect user here with payment status
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    // JazzCash response parameters
    const pp_ResponseCode = formData.get("pp_ResponseCode") as string;
    const pp_ResponseMessage = formData.get("pp_ResponseMessage") as string;
    const pp_TxnRefNo = formData.get("pp_TxnRefNo") as string;
    const pp_SecureHash = formData.get("pp_SecureHash") as string;
    const pp_Amount = formData.get("pp_Amount") as string;
    const pp_TxnCurrency = formData.get("pp_TxnCurrency") as string;
    const pp_BillReference = formData.get("pp_BillReference") as string;
    const ppmpf_1 = formData.get("ppmpf_1") as string; // User email
    const ppmpf_2 = formData.get("ppmpf_2") as string; // User ID
    const ppmpf_3 = formData.get("ppmpf_3") as string; // Plan ID

    // Verify secure hash
    const JAZZCASH_INTEGRITY_SALT = process.env.JAZZCASH_INTEGRITY_SALT;
    if (!JAZZCASH_INTEGRITY_SALT) {
      console.error("JazzCash Integrity Salt not configured");
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/subscription/success?error=configuration`
      );
    }

    // Verify hash (JazzCash sends hash for verification)
    // Format: pp_ResponseCode|pp_TxnRefNo|pp_Amount|pp_TxnCurrency|pp_BillReference|IntegritySalt
    const hashString = [
      pp_ResponseCode,
      pp_TxnRefNo,
      pp_Amount,
      pp_TxnCurrency,
      pp_BillReference,
      JAZZCASH_INTEGRITY_SALT,
    ].join("&");

    const calculatedHash = crypto
      .createHash("sha256")
      .update(hashString)
      .digest("hex")
      .toUpperCase();

    // Verify hash matches
    if (calculatedHash !== pp_SecureHash) {
      console.error("JazzCash hash verification failed");
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/subscription/success?error=verification_failed`
      );
    }

    await connectToDatabase();

    // Find payment record
    const payment = await Payment.findOne({ gatewayTransactionId: pp_TxnRefNo });
    if (!payment) {
      console.error("Payment record not found:", pp_TxnRefNo);
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/subscription/success?error=payment_not_found`
      );
    }

    // Check payment status
    const isSuccess = pp_ResponseCode === "000" || pp_ResponseCode === "121";
    
    if (isSuccess) {
      // Payment successful
      payment.status = "completed";
      payment.gatewayResponse = {
        responseCode: pp_ResponseCode,
        responseMessage: pp_ResponseMessage,
        amount: pp_Amount,
        currency: pp_TxnCurrency,
      };
      await payment.save();

      // Activate user subscription
      const user = await User.findById(ppmpf_2 || payment.userId);
      if (user) {
        const now = new Date();
        const trialExpiresAt = new Date(now);
        trialExpiresAt.setDate(trialExpiresAt.getDate() + 14);

        user.subscriptionPlan = (ppmpf_3 || payment.planId) as "starter" | "growth";
        user.subscriptionStatus = "trial";
        user.subscriptionStartedAt = now;
        user.subscriptionExpiresAt = trialExpiresAt;
        await user.save();
      }

      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/subscription/success?subscriptionId=${user?._id || payment.userId}`
      );
    } else {
      // Payment failed
      payment.status = "failed";
      payment.failureReason = pp_ResponseMessage;
      payment.gatewayResponse = {
        responseCode: pp_ResponseCode,
        responseMessage: pp_ResponseMessage,
      };
      await payment.save();

      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/subscription/checkout?error=${encodeURIComponent(pp_ResponseMessage)}&planId=${ppmpf_3}`
      );
    }
  } catch (error) {
    console.error("JazzCash callback error:", error);
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/subscription/success?error=processing_failed`
    );
  }
}

// Also handle GET requests (some gateways use GET for redirects)
export async function GET(request: NextRequest) {
  // Convert GET query params to form data format and call POST handler
  const searchParams = request.nextUrl.searchParams;
  const formData = new FormData();
  
  searchParams.forEach((value, key) => {
    formData.append(key, value);
  });

  // Create a new request with form data for POST handler
  const newRequest = new NextRequest(request.url, {
    method: "POST",
    body: formData,
  });

  return POST(newRequest);
}



