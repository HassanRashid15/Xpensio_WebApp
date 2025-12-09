import { NextRequest, NextResponse } from "next/server";
import { sendEmail, generateVerificationCode, getVerificationEmailHtml } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    const testCode = generateVerificationCode();
    
    console.log("=== TEST EMAIL ===");
    console.log("Sending to:", email);
    console.log("Test code:", testCode);
    console.log("Sender email:", process.env.BREVO_SENDER_EMAIL);
    console.log("Brevo API key exists:", !!process.env.BREVO_API_KEY);
    console.log("==================");

    const result = await sendEmail({
      to: email,
      subject: "Test Email from Xpensio",
      htmlContent: getVerificationEmailHtml("Test User", testCode),
    });

    return NextResponse.json({
      success: true,
      message: "Test email sent successfully!",
      code: testCode,
      result,
    });
  } catch (error) {
    console.error("Test email error:", error);
    return NextResponse.json(
      { 
        error: "Failed to send email", 
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: "Email Test API",
    usage: "POST /api/test-email with body: { email: 'your@email.com' }",
    env: {
      BREVO_API_KEY_EXISTS: !!process.env.BREVO_API_KEY,
      BREVO_SENDER_EMAIL: process.env.BREVO_SENDER_EMAIL || "NOT SET",
    }
  });
}

