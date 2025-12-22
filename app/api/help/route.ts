import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import Help from "@/models/Help";

// GET - Get active help articles (public, but filtered)
export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");

    const query: any = { isActive: true };
    if (category) {
      query.category = category;
    }

    const helpArticles = await Help.find(query)
      .select("-createdBy -updatedBy")
      .sort({ order: 1, createdAt: -1 })
      .lean();

    return NextResponse.json({ helpArticles });
  } catch (error) {
    console.error("Get help articles error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}















