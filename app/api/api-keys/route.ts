import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import ApiKey from "@/models/ApiKey";

// GET - Get user's API keys
export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    const apiKeys = await ApiKey.find({
      userId: currentUser.userId,
    })
      .select("-key")
      .lean();

    return NextResponse.json({ apiKeys }, { status: 200 });
  } catch (error) {
    console.error("Get API keys error:", error);
    return NextResponse.json(
      { error: "Failed to fetch API keys" },
      { status: 500 }
    );
  }
}

// POST - Create a new API key
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, permissions, expiresInDays, teamId } = body;

    if (!name) {
      return NextResponse.json(
        { error: "API key name is required" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const apiKey = new ApiKey({
      userId: currentUser.userId,
      teamId: teamId || undefined,
      name,
      permissions: permissions || [
        "read:expenses",
        "read:income",
        "read:budgets",
      ],
      expiresAt: expiresInDays
        ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)
        : undefined,
      isActive: true,
    });

    // Generate and return the key (only shown once)
    const generatedKey = apiKey.generateKey();
    await apiKey.save();

    return NextResponse.json(
      {
        apiKey: {
          _id: apiKey._id,
          name: apiKey.name,
          keyPrefix: apiKey.keyPrefix,
          permissions: apiKey.permissions,
          expiresAt: apiKey.expiresAt,
        },
        key: generatedKey, // Only returned on creation
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create API key error:", error);
    return NextResponse.json(
      { error: "Failed to create API key" },
      { status: 500 }
    );
  }
}



