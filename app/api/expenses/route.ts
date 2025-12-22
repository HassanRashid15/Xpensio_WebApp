import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Expense from "@/models/Expense";
import { checkBudgetAlerts } from "@/lib/budget-alerts";

// GET - Get all expenses for the user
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

    const expenses = await Expense.find(query)
      .sort({ date: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json({ expenses });
  } catch (error) {
    console.error("Get expenses error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST - Create a new expense
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { amount, description, category, tags, receiptUrl, date, paymentMethod } = body;

    if (!amount || !description || !category) {
      return NextResponse.json(
        { error: "Amount, description, and category are required" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const expenseDate = date ? new Date(date) : new Date();
    
    const expense = await Expense.create({
      userId: currentUser.userId,
      amount: parseFloat(amount),
      description,
      category,
      tags: tags || [],
      receiptUrl,
      date: expenseDate,
      paymentMethod,
    });

    // Check budget alerts (non-blocking)
    checkBudgetAlerts(currentUser.userId, category, expenseDate).catch((err) => {
      console.error("Budget alert check failed:", err);
    });

    return NextResponse.json({ expense }, { status: 201 });
  } catch (error) {
    console.error("Create expense error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

















