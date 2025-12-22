import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Team from "@/models/Team";
import mongoose from "mongoose";

// GET - Get user's teams
export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    const teams = await Team.find({
      $or: [
        { ownerId: currentUser.userId },
        { "members.userId": currentUser.userId },
      ],
    })
      .populate("ownerId", "firstName lastName email")
      .populate("members.userId", "firstName lastName email")
      .lean();

    return NextResponse.json({ teams }, { status: 200 });
  } catch (error) {
    console.error("Get teams error:", error);
    return NextResponse.json(
      { error: "Failed to fetch teams" },
      { status: 500 }
    );
  }
}

// POST - Create a new team
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, settings } = body;

    if (!name) {
      return NextResponse.json(
        { error: "Team name is required" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const team = await Team.create({
      name,
      ownerId: new mongoose.Types.ObjectId(currentUser.userId),
      members: [
        {
          userId: new mongoose.Types.ObjectId(currentUser.userId),
          role: "owner",
          joinedAt: new Date(),
        },
      ],
      settings: settings || {
        allowMemberExpenseCreation: true,
        allowMemberIncomeCreation: true,
        requireApprovalForExpenses: false,
        requireApprovalForIncome: false,
      },
    });

    return NextResponse.json({ team }, { status: 201 });
  } catch (error) {
    console.error("Create team error:", error);
    return NextResponse.json(
      { error: "Failed to create team" },
      { status: 500 }
    );
  }
}



