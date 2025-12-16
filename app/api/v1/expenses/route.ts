import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import Expense from "@/models/Expense";
import ApiKey from "@/models/ApiKey";

// Verify API key
async function verifyApiKey(request: NextRequest): Promise<{
  valid: boolean;
  userId?: string;
  permissions?: string[];
}> {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { valid: false };
  }

  const apiKey = authHeader.substring(7);

  await connectToDatabase();

  const keys = await ApiKey.find({ isActive: true }).lean();
  for (const keyDoc of keys) {
    const apiKeyModel = new ApiKey(keyDoc);
    if (apiKeyModel.verifyKey(apiKey)) {
      // Update last used
      await ApiKey.findByIdAndUpdate(keyDoc._id, { lastUsed: new Date() });
      return {
        valid: true,
        userId: keyDoc.userId.toString(),
        permissions: keyDoc.permissions,
      };
    }
  }

  return { valid: false };
}

// GET - Get expenses via API
export async function GET(request: NextRequest) {
  try {
    const auth = await verifyApiKey(request);
    if (!auth.valid || !auth.permissions?.includes("read:expenses")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const month = searchParams.get("month");
    const year = searchParams.get("year");
    const limit = parseInt(searchParams.get("limit") || "100");

    await connectToDatabase();

    const query: any = { userId: auth.userId };

    if (month && year) {
      const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
      const endDate = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59);
      query.date = { $gte: startDate, $lte: endDate };
    }

    const expenses = await Expense.find(query)
      .sort({ date: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json({ expenses }, { status: 200 });
  } catch (error) {
    console.error("API get expenses error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

