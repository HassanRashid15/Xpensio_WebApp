import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Branding from "@/models/Branding";

// GET - Get user's branding
export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    const branding = await Branding.findOne({
      userId: currentUser.userId,
      isActive: true,
    }).lean();

    return NextResponse.json({ branding: branding || null }, { status: 200 });
  } catch (error) {
    console.error("Get branding error:", error);
    return NextResponse.json(
      { error: "Failed to fetch branding" },
      { status: 500 }
    );
  }
}

// POST - Create or update branding
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      logoUrl,
      primaryColor,
      secondaryColor,
      companyName,
      customDomain,
      emailSignature,
    } = body;

    await connectToDatabase();

    // Deactivate existing branding
    await Branding.updateMany(
      { userId: currentUser.userId },
      { isActive: false }
    );

    // Create new branding
    const branding = await Branding.create({
      userId: currentUser.userId,
      logoUrl,
      primaryColor: primaryColor || "#4ade80",
      secondaryColor: secondaryColor || "#22c55e",
      companyName,
      customDomain,
      emailSignature,
      isActive: true,
    });

    return NextResponse.json({ branding }, { status: 201 });
  } catch (error) {
    console.error("Create branding error:", error);
    return NextResponse.json(
      { error: "Failed to create branding" },
      { status: 500 }
    );
  }
}



