import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import { sendEmail, generateVerificationCode, getVerificationEmailHtml } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { firstName, lastName, email, password } = body;

    // Validate input - check for existence and non-empty strings
    if (!firstName || typeof firstName !== 'string' || firstName.trim().length === 0) {
      return NextResponse.json(
        { error: "First name is required and cannot be empty" },
        { status: 400 }
      );
    }

    if (!lastName || typeof lastName !== 'string' || lastName.trim().length === 0) {
      return NextResponse.json(
        { error: "Last name is required and cannot be empty" },
        { status: 400 }
      );
    }

    if (!email || typeof email !== 'string' || email.trim().length === 0) {
      return NextResponse.json(
        { error: "Email is required and cannot be empty" },
        { status: 400 }
      );
    }

    if (!password || typeof password !== 'string' || password.length === 0) {
      return NextResponse.json(
        { error: "Password is required and cannot be empty" },
        { status: 400 }
      );
    }

    // Trim the values
    const trimmedFirstName = firstName.trim();
    const trimmedLastName = lastName.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    // Connect to database
    await connectToDatabase();

    // Check if user already exists
    const existingUser = await User.findOne({ email: trimmedEmail });
    if (existingUser) {
      if (!existingUser.isVerified) {
        // User exists but not verified - resend verification code
        const verificationCode = generateVerificationCode();
        const verificationCodeExpires = new Date(Date.now() + 60 * 1000); // 1 minute

        await User.findByIdAndUpdate(existingUser._id, {
          verificationCode,
          verificationCodeExpires,
          firstName: trimmedFirstName, // Update firstName in case it changed
          lastName: trimmedLastName, // Update lastName in case it changed
          password, // This will trigger the pre-save hook
        });

        // Send verification email
        const fullName = `${trimmedFirstName} ${trimmedLastName}`;
        await sendEmail({
          to: trimmedEmail,
          subject: "Verify Your Xpensio Account",
          htmlContent: getVerificationEmailHtml(fullName, verificationCode),
        });

        return NextResponse.json(
          {
            message: "Verification code sent to your email",
            email: trimmedEmail,
            requiresVerification: true,
          },
          { status: 200 }
        );
      }
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 }
      );
    }

    // Generate verification code
    const verificationCode = generateVerificationCode();
    const verificationCodeExpires = new Date(Date.now() + 60 * 1000); // 1 minute

    // Create new user (unverified) - Set role to admin by default
    const user = await User.create({
      firstName: trimmedFirstName,
      lastName: trimmedLastName,
      email: trimmedEmail,
      password,
      role: "admin",
      isVerified: false,
      verificationCode,
      verificationCodeExpires,
    });

    // Send verification email
    try {
      const fullName = `${trimmedFirstName} ${trimmedLastName}`;
      await sendEmail({
        to: trimmedEmail,
        subject: "Verify Your Xpensio Account",
        htmlContent: getVerificationEmailHtml(fullName, verificationCode),
      });
    } catch (emailError) {
      console.error("Failed to send verification email:", emailError);
      // Don't fail registration if email fails, user can request resend
    }

    return NextResponse.json(
      {
        message: "Registration successful. Please check your email for verification code.",
        email: user.email,
        requiresVerification: true,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Registration error:", error);

    // Handle Mongoose validation errors
    if (error.name === "ValidationError") {
      const validationErrors = Object.values(error.errors || {}).map((err: any) => err.message);
      return NextResponse.json(
        { 
          error: "Validation failed",
          details: validationErrors.join(", ")
        },
        { status: 400 }
      );
    }

    // Handle duplicate key errors (email already exists)
    if (error.code === 11000) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error", details: error.message },
      { status: 500 }
    );
  }
}
