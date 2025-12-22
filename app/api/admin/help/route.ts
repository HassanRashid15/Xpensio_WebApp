import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Help from "@/models/Help";

// GET - Get all help articles (admin only)
export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const isActive = searchParams.get("isActive");

    const query: any = {};
    if (category) {
      query.category = category;
    }
    if (isActive !== null && isActive !== undefined) {
      query.isActive = isActive === "true";
    }

    const helpArticles = await Help.find(query)
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email")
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

// POST - Create new help article (admin only)
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    const { title, content, category, order, isActive } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const helpArticle = await Help.create({
      title: title.trim(),
      content: content.trim(),
      category: category?.trim() || "General",
      order: order || 0,
      isActive: isActive !== undefined ? isActive : true,
      createdBy: currentUser.userId,
    });

    const populated = await Help.findById(helpArticle._id)
      .populate("createdBy", "name email")
      .lean();

    return NextResponse.json(
      {
        message: "Help article created successfully",
        helpArticle: populated,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Create help article error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}















