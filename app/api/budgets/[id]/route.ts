import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Budget from "@/models/Budget";

// PUT - Update a budget
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { category, monthlyLimit, month, year, alertThreshold, isActive } = body;

    await connectToDatabase();
    const { id } = await params;

    const updateData: any = {};
    if (category !== undefined) updateData.category = category;
    if (monthlyLimit !== undefined) updateData.monthlyLimit = parseFloat(monthlyLimit);
    if (month !== undefined) updateData.month = parseInt(month);
    if (year !== undefined) updateData.year = parseInt(year);
    if (alertThreshold !== undefined) updateData.alertThreshold = parseFloat(alertThreshold);
    if (isActive !== undefined) updateData.isActive = isActive;

    const budget = await Budget.findOneAndUpdate(
      { _id: id, userId: currentUser.userId },
      updateData,
      { new: true, runValidators: true }
    );

    if (!budget) {
      return NextResponse.json({ error: "Budget not found" }, { status: 404 });
    }

    return NextResponse.json({ budget });
  } catch (error) {
    console.error("Update budget error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE - Delete a budget
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const { id } = await params;

    const budget = await Budget.findOneAndDelete({
      _id: id,
      userId: currentUser.userId,
    });

    if (!budget) {
      return NextResponse.json({ error: "Budget not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Budget deleted successfully" });
  } catch (error) {
    console.error("Delete budget error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}


