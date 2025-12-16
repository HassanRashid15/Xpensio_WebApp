import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import { generateToken, AUTH_COOKIE_OPTIONS } from "@/lib/auth";
import { checkRateLimit, resetRateLimit, getClientIdentifier } from "@/lib/rate-limit";
import jwt from "jsonwebtoken";

export async function POST(request: NextRequest) {
  try {
    const clientIp = getClientIdentifier(request);
    const { email, password } = await request.json();

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Check rate limit by IP + email combination
    const rateLimitKey = `login:${clientIp}:${email.toLowerCase()}`;
    const rateLimit = checkRateLimit(rateLimitKey);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { 
          error: rateLimit.message || "Too many login attempts",
          isLocked: true,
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

    // Connect to database
    await connectToDatabase();

    // Find user and include password for comparison
    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+password +loginAttempts +lockUntil"
    );

    if (!user) {
      return NextResponse.json(
        { 
          error: "Invalid email or password",
          attemptsRemaining: rateLimit.remaining,
        },
        { status: 401 }
      );
    }

    // Check if account is locked in database
    if (user.lockUntil && user.lockUntil > new Date()) {
      const lockRemaining = Math.ceil((user.lockUntil.getTime() - Date.now()) / 60000);
      return NextResponse.json(
        { 
          error: `Account is locked. Please try again in ${lockRemaining} minutes.`,
          isLocked: true,
        },
        { status: 423 }
      );
    }

    // Check if account is active (defaults to true for existing users without this field)
    if (user.isActive === false) {
      return NextResponse.json(
        { 
          error: "This account has been deactivated. Please contact support for assistance.",
        },
        { status: 403 }
      );
    }

    // Check if user is verified
    if (!user.isVerified) {
      return NextResponse.json(
        { 
          error: "Please verify your email before logging in",
          requiresVerification: true,
          email: user.email 
        },
        { status: 403 }
      );
    }

    // Compare passwords
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      // Increment login attempts
      const attempts = (user.loginAttempts || 0) + 1;
      const updateData: { loginAttempts: number; lockUntil?: Date } = { loginAttempts: attempts };
      
      // Lock account after 5 failed attempts
      if (attempts >= 5) {
        updateData.lockUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
        await User.findByIdAndUpdate(user._id, updateData);
        return NextResponse.json(
          { 
            error: "Too many failed attempts. Account locked for 15 minutes.",
            isLocked: true,
          },
          { status: 423 }
        );
      }
      
      await User.findByIdAndUpdate(user._id, updateData);
      
      return NextResponse.json(
        { 
          error: "Invalid email or password",
          attemptsRemaining: 5 - attempts,
        },
        { status: 401 }
      );
    }

    // Check if 2FA is enabled
    const userWith2FA = await User.findById(user._id).select("+twoFactorEnabled");
    
    if (userWith2FA?.twoFactorEnabled) {
      // Reset attempts and rate limit
      await User.findByIdAndUpdate(user._id, {
        loginAttempts: 0,
        lockUntil: null,
      });
      resetRateLimit(rateLimitKey);

      // Generate temporary token for 2FA verification (expires in 5 minutes)
      const tempToken = jwt.sign(
        {
          userId: user._id.toString(),
          email: user.email,
          purpose: "2fa_verification",
        },
        process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production",
        { expiresIn: "5m" }
      );

      // Return response requiring 2FA verification
      return NextResponse.json(
        {
          message: "2FA verification required",
          requiresTwoFactor: true,
          email: user.email,
          tempToken: tempToken,
        },
        { status: 200 }
      );
    }

    // Successful login - reset attempts and rate limit
    await User.findByIdAndUpdate(user._id, {
      loginAttempts: 0,
      lockUntil: null,
      lastLogin: new Date(),
    });
    resetRateLimit(rateLimitKey);

    // Generate JWT token
    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    // Create response with user data (excluding password)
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
          subscriptionPlan: user.subscriptionPlan || null,
          subscriptionStatus: user.subscriptionStatus || null,
          subscriptionExpiresAt: user.subscriptionExpiresAt
            ? user.subscriptionExpiresAt.toISOString()
            : undefined,
          subscriptionStartedAt: user.subscriptionStartedAt
            ? user.subscriptionStartedAt.toISOString()
            : undefined,
        },
      },
      { status: 200 }
    );

    // Set auth cookie
    response.cookies.set("auth_token", token, AUTH_COOKIE_OPTIONS);

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
