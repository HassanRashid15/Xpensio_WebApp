import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Budget from "@/models/Budget";
import Expense from "@/models/Expense";

// GET - Get all budgets for the user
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

    const query: any = { userId: currentUser.userId };

    if (month && year) {
      query.month = parseInt(month);
      query.year = parseInt(year);
    }
    // If no month/year provided, show all budgets (no date filter)

    const budgets = await Budget.find(query).sort({ category: 1 }).lean();

    // Calculate currentSpent for each budget from actual expenses
    const budgetsWithSpending = await Promise.all(
      budgets.map(async (budget) => {
        const startDate = new Date(budget.year, budget.month - 1, 1);
        const endDate = new Date(budget.year, budget.month, 0, 23, 59, 59);
        
        const expenses = await Expense.find({
          userId: currentUser.userId,
          category: budget.category,
          date: { $gte: startDate, $lte: endDate },
        }).lean();

        const currentSpent = expenses.reduce((sum, e) => sum + e.amount, 0);

        // Update budget if currentSpent has changed
        if (currentSpent !== budget.currentSpent) {
          await Budget.findByIdAndUpdate(budget._id, { currentSpent });
        }

        return {
          ...budget,
          currentSpent,
        };
      })
    );

    return NextResponse.json({ budgets: budgetsWithSpending });
  } catch (error) {
    console.error("Get budgets error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST - Create a new budget
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { category, monthlyLimit, month, year, alertThreshold } = body;

    if (!category || !monthlyLimit || !month || !year) {
      return NextResponse.json(
        { error: "Category, monthly limit, month, and year are required" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Check if budget already exists for this category, month, and year
    const existingBudget = await Budget.findOne({
      userId: currentUser.userId,
      category,
      month: parseInt(month),
      year: parseInt(year),
    });

    if (existingBudget) {
      return NextResponse.json(
        { error: "Budget already exists for this category, month, and year" },
        { status: 400 }
      );
    }

    const budget = await Budget.create({
      userId: currentUser.userId,
      category,
      monthlyLimit: parseFloat(monthlyLimit),
      month: parseInt(month),
      year: parseInt(year),
      alertThreshold: alertThreshold || 80,
      currentSpent: 0,
    });

    return NextResponse.json({ budget }, { status: 201 });
  } catch (error) {
    console.error("Create budget error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}


