import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import { generateToken, AUTH_COOKIE_OPTIONS } from "@/lib/auth";
import { verifyTwoFactorToken, verifyBackupCode } from "@/lib/two-factor";

export async function POST(request: NextRequest) {
  try {
    const { email, token, useBackupCode, tempToken } = await request.json();

    if (!email || !token) {
      return NextResponse.json(
        { error: "Email and verification code are required" },
        { status: 400 }
      );
    }

    // Verify temp token (should be set during initial login)
    if (!tempToken) {
      return NextResponse.json(
        { error: "Invalid session. Please login again." },
        { status: 401 }
      );
    }

    await connectToDatabase();

    // Find user with 2FA enabled
    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+twoFactorSecret +twoFactorBackupCodes"
    );

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    if (!user.twoFactorEnabled) {
      return NextResponse.json(
        { error: "2FA is not enabled for this account" },
        { status: 400 }
      );
    }

    // Verify token or backup code
    let isValid = false;

    if (useBackupCode && user.twoFactorBackupCodes) {
      // Verify backup code
      isValid = verifyBackupCode(user.twoFactorBackupCodes, token);
      if (isValid) {
        // Remove used backup code
        user.twoFactorBackupCodes = user.twoFactorBackupCodes.filter(
          (code: string) => code !== token
        );
        await user.save();
      }
    } else if (user.twoFactorSecret) {
      // Verify 2FA token
      isValid = verifyTwoFactorToken(user.twoFactorSecret, token);
    }

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid verification code" },
        { status: 400 }
      );
    }

    // Successful verification - generate JWT token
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
        message: "Login successful",
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          name: `${user.firstName} ${user.lastName}`, // For backward compatibility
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
    console.error("2FA login verify error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}



