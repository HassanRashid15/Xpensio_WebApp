import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import { sendEmail, get2FAResetEmailHtml } from "@/lib/email";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    // Rate limiting by IP and email to prevent abuse
    const clientIp = getClientIdentifier(request);
    const rateLimitKey = `2fa-reset-request:${clientIp}:${email.toLowerCase()}`;
    const rateLimit = checkRateLimit(rateLimitKey);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { 
          error: rateLimit.message || "Too many reset requests. Please try again later.",
          retryAfter: rateLimit.resetIn,
        },
        { 
          status: 429,
          headers: {
            "Retry-After": String(rateLimit.resetIn),
            "X-RateLimit-Remaining": String(rateLimit.remaining),
          }
        }
      );
    }

    await connectToDatabase();

    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+twoFactorResetToken +twoFactorResetExpires"
    );

    // Always return success to prevent email enumeration
    if (!user) {
      return NextResponse.json(
        { message: "If an account exists with this email and has 2FA enabled, you will receive a reset link." },
        { status: 200 }
      );
    }

    // Check if 2FA is enabled
    if (!user.twoFactorEnabled) {
      return NextResponse.json(
        { message: "If an account exists with this email and has 2FA enabled, you will receive a reset link." },
        { status: 200 }
      );
    }

    // Security: Check if there's a recent reset request (cooldown period)
    // Prevent spam by requiring at least 5 minutes between reset requests
    if (user.twoFactorResetExpires && user.twoFactorResetExpires > new Date()) {
      const cooldownRemaining = Math.ceil((user.twoFactorResetExpires.getTime() - Date.now()) / 1000);
      // If token is still valid, don't send another email
      if (cooldownRemaining > 60) { // More than 1 minute remaining
        return NextResponse.json(
          { 
            message: "A reset email was recently sent. Please check your inbox or wait before requesting another.",
            retryAfter: Math.ceil(cooldownRemaining / 60),
          },
          { status: 200 }
        );
      }
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString("hex");
    const twoFactorResetToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");
    const twoFactorResetExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    // Security: Invalidate any previous reset tokens
    await User.findByIdAndUpdate(user._id, {
      twoFactorResetToken,
      twoFactorResetExpires,
    });

    // Security: Log the reset request attempt (for auditing)
    console.log(`[2FA Reset Request] User: ${user.email}, IP: ${clientIp}, Time: ${new Date().toISOString()}`);

    // Create reset link
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const resetLink = `${baseUrl}/auth/reset-2fa?token=${resetToken}&email=${encodeURIComponent(email)}`;

    // Send 2FA reset email
    try {
      const fullName = `${user.firstName} ${user.lastName}`;
      await sendEmail({
        to: email,
        subject: "Reset Your Two-Factor Authentication",
        htmlContent: get2FAResetEmailHtml(fullName, resetLink),
      });
    } catch (emailError) {
      console.error("Failed to send 2FA reset email:", emailError);
      return NextResponse.json(
        { error: "Failed to send reset email" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "If an account exists with this email and has 2FA enabled, you will receive a reset link." },
      { status: 200 }
    );
  } catch (error) {
    console.error("2FA reset request error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

