import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Income from "@/models/Income";

// GET - Get all income for the user
export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const month = searchParams.get("month");
    const year = searchParams.get("year");
    const category = searchParams.get("category");
    const limit = parseInt(searchParams.get("limit") || "50");

    const query: any = { userId: currentUser.userId };

    if (month && year) {
      const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
      const endDate = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59);
      query.date = { $gte: startDate, $lte: endDate };
    }

    if (category) {
      query.category = category;
    }

    const income = await Income.find(query)
      .sort({ date: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json({ income });
  } catch (error) {
    console.error("Get income error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST - Create a new income
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { amount, description, category, paymentMethod, date } = body;

    if (!amount || !description || !category || !paymentMethod) {
      return NextResponse.json(
        { error: "Amount, description, category, and payment method are required" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const income = await Income.create({
      userId: currentUser.userId,
      amount: parseFloat(amount),
      description,
      category,
      paymentMethod,
      date: date ? new Date(date) : new Date(),
    });

    return NextResponse.json({ income }, { status: 201 });
  } catch (error) {
    console.error("Create income error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

















