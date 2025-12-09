import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import { setupTwoFactor } from "@/lib/two-factor";

export async function POST(request: NextRequest) {
  try {
    // Get current user
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectToDatabase();
    const user = await User.findById(currentUser.userId);

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // If 2FA is already enabled, return error
    if (user.twoFactorEnabled) {
      return NextResponse.json(
        { error: "2FA is already enabled. Disable it first to set up a new one." },
        { status: 400 }
      );
    }

    // Setup 2FA
    const twoFactorData = await setupTwoFactor(user.email, "Xpensio");

    // Store secret and backup codes (not enabled yet - user needs to verify first)
    user.twoFactorSecret = twoFactorData.secret;
    user.twoFactorBackupCodes = twoFactorData.backupCodes;
    await user.save();

    return NextResponse.json({
      secret: twoFactorData.secret,
      qrCodeUrl: twoFactorData.qrCodeUrl,
      backupCodes: twoFactorData.backupCodes,
      message: "Scan the QR code with your authenticator app and verify to enable 2FA",
    });
  } catch (error) {
    console.error("2FA setup error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

