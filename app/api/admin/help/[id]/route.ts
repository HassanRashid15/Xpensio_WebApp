import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Help from "@/models/Help";

// GET - Get single help article (admin only)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await connectToDatabase();
    const { id } = await params;

    const helpArticle = await Help.findById(id)
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email")
      .lean();

    if (!helpArticle) {
      return NextResponse.json(
        { error: "Help article not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ helpArticle });
  } catch (error) {
    console.error("Get help article error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// PUT - Update help article (admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    const { title, content, category, order, isActive } = body;

    await connectToDatabase();
    const { id } = await params;

    const updateData: any = {
      updatedBy: currentUser.userId,
    };

    if (title !== undefined) updateData.title = title.trim();
    if (content !== undefined) updateData.content = content.trim();
    if (category !== undefined) updateData.category = category.trim();
    if (order !== undefined) updateData.order = order;
    if (isActive !== undefined) updateData.isActive = isActive;

    const helpArticle = await Help.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    })
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email")
      .lean();

    if (!helpArticle) {
      return NextResponse.json(
        { error: "Help article not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Help article updated successfully",
      helpArticle,
    });
  } catch (error) {
    console.error("Update help article error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE - Delete help article (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await connectToDatabase();
    const { id } = await params;

    const helpArticle = await Help.findByIdAndDelete(id);

    if (!helpArticle) {
      return NextResponse.json(
        { error: "Help article not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Help article deleted successfully",
    });
  } catch (error) {
    console.error("Delete help article error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}















