import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import Budget from "@/models/Budget";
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

// GET - Get budgets via API
export async function GET(request: NextRequest) {
  try {
    const auth = await verifyApiKey(request);
    if (!auth.valid || !auth.permissions?.includes("read:budgets")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const month = searchParams.get("month");
    const year = searchParams.get("year");

    await connectToDatabase();

    const query: any = { userId: auth.userId, isActive: true };

    if (month && year) {
      query.month = parseInt(month);
      query.year = parseInt(year);
    }

    const budgets = await Budget.find(query).lean();

    return NextResponse.json({ budgets }, { status: 200 });
  } catch (error) {
    console.error("API get budgets error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

