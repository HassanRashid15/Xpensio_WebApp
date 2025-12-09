import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import { generateToken, AUTH_COOKIE_OPTIONS } from "@/lib/auth";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const { token, email } = await request.json();

    if (!token || !email) {
      return NextResponse.json(
        { error: "Token and email are required" },
        { status: 400 }
      );
    }

    // Security: Rate limiting to prevent brute force token attempts
    const clientIp = getClientIdentifier(request);
    const rateLimitKey = `2fa-reset-verify:${clientIp}:${email.toLowerCase()}`;
    const rateLimit = checkRateLimit(rateLimitKey);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { 
          error: rateLimit.message || "Too many verification attempts. Please try again later.",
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

    // Hash the token to compare with stored hash
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // Find user with reset token
    const user = await User.findOne({
      email: email.toLowerCase(),
      twoFactorResetToken: hashedToken,
      twoFactorResetExpires: { $gt: new Date() },
    }).select("+twoFactorResetToken +twoFactorResetExpires");

    if (!user) {
      // Security: Log failed reset attempt (for security monitoring)
      console.log(`[2FA Reset Failed] Email: ${email}, IP: ${clientIp}, Reason: Invalid/expired token, Time: ${new Date().toISOString()}`);
      
      return NextResponse.json(
        { error: "Invalid or expired reset token" },
        { status: 400 }
      );
    }

    // Security: Verify token format (basic validation)
    if (token.length !== 64 || !/^[a-f0-9]+$/i.test(token)) {
      console.log(`[2FA Reset Failed] Email: ${email}, IP: ${clientIp}, Reason: Invalid token format, Time: ${new Date().toISOString()}`);
      
      return NextResponse.json(
        { error: "Invalid token format" },
        { status: 400 }
      );
    }

    // Security: Log successful reset (for auditing)
    console.log(`[2FA Reset Success] User: ${user.email}, IP: ${clientIp}, Time: ${new Date().toISOString()}`);

    // Disable 2FA and clear related data
    user.twoFactorEnabled = false;
    user.twoFactorSecret = undefined;
    user.twoFactorBackupCodes = undefined;
    user.twoFactorResetToken = undefined;
    user.twoFactorResetExpires = undefined;
    await user.save();

    // Generate JWT token for automatic login
    const jwtToken = generateToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    // Update last login
    await User.findByIdAndUpdate(user._id, {
      lastLogin: new Date(),
    });

    // Create response with user data
    const response = NextResponse.json(
      {
        message: "2FA reset successfully. You can now set up 2FA again from your settings.",
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          name: `${user.firstName} ${user.lastName}`,
          email: user.email,
          role: user.role,
        },
      },
      { status: 200 }
    );

    // Set auth cookie
    response.cookies.set("auth_token", jwtToken, AUTH_COOKIE_OPTIONS);

    return response;
  } catch (error) {
    console.error("2FA reset error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

