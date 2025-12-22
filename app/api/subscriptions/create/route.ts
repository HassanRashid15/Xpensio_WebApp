import { NextRequest, NextResponse } from "next/server";

// This route is deprecated - use /api/subscriptions/request instead
export async function POST(request: NextRequest) {
  return NextResponse.json(
    { error: "This endpoint is deprecated. Please use /api/subscriptions/request instead." },
    { status: 410 }
  );
}


