import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";

export async function GET(request: NextRequest) {
  try {
    // Get token from cookie
    const token = request.cookies.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    // Verify token
    const payload = verifyToken(token);
    if (!payload) {
      // Clear the invalid/expired token cookie
      const response = NextResponse.json(
        { error: "Invalid or expired token" },
        { status: 401 }
      );
      
      // Clear the auth cookie
      response.cookies.set("auth_token", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 0, // Expire immediately
        path: "/",
      });
      
      return response;
    }

    // Connect to database and get fresh user data
    await connectToDatabase();
    const user = await User.findById(payload.userId);

    if (!user) {
      // If token is valid but user doesn't exist, treat as unauthorized
      // This can happen if user was deleted but token still exists
      // Clear the cookie since the user no longer exists
      const response = NextResponse.json(
        { error: "User not found" },
        { status: 401 }
      );
      
      // Clear the auth cookie
      response.cookies.set("auth_token", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 0, // Expire immediately
        path: "/",
      });
      
      return response;
    }

    return NextResponse.json({
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        name: `${user.firstName} ${user.lastName}`, // For backward compatibility
        email: user.email,
        role: user.role,
        subscriptionPlan: user.subscriptionPlan || null,
        subscriptionStatus: user.subscriptionStatus || null,
        subscriptionExpiresAt: user.subscriptionExpiresAt
          ? user.subscriptionExpiresAt.toISOString()
          : undefined,
        subscriptionStartedAt: user.subscriptionStartedAt
          ? user.subscriptionStartedAt.toISOString()
          : undefined,
      },
    });
  } catch (error) {
    console.error("Get current user error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

