import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import { verifyTwoFactorToken, verifyBackupCode } from "@/lib/two-factor";

export async function POST(request: NextRequest) {
  try {
    const { token, useBackupCode } = await request.json();

    // Get current user
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectToDatabase();
    const user = await User.findById(currentUser.userId).select("+twoFactorSecret +twoFactorBackupCodes");

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    if (!user.twoFactorEnabled) {
      return NextResponse.json(
        { error: "2FA is not enabled" },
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

    // Disable 2FA
    user.twoFactorEnabled = false;
    user.twoFactorSecret = undefined;
    user.twoFactorBackupCodes = undefined;
    await user.save();

    return NextResponse.json({
      message: "2FA disabled successfully",
      enabled: false,
    });
  } catch (error) {
    console.error("2FA disable error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

















