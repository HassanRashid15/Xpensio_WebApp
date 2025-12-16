import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Approval from "@/models/Approval";
import User from "@/models/User";

// GET - Get all approvals (superadmin only)
export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "superadmin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status");
    const type = searchParams.get("type");
    const userId = searchParams.get("userId"); // Filter by requestedBy userId

    const query: any = {};

    // Filter by requestedBy if userId is provided (superadmin viewing specific admin's approvals)
    if (userId && userId !== "all") {
      query.requestedBy = userId;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (status && status !== "all") {
      query.status = status;
    }

    if (type && type !== "all") {
      query.type = type;
    }

    const skip = (page - 1) * limit;

    const [approvals, total] = await Promise.all([
      Approval.find(query)
        .populate("requestedBy", "firstName lastName email name")
        .populate("reviewedBy", "firstName lastName name")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Approval.countDocuments(query),
    ]);

    // Format the approvals to match the frontend interface
    const now = new Date();
    const formattedApprovals = approvals.map((approval: any) => {
      const expiresAt = approval.expiresAt ? new Date(approval.expiresAt) : null;
      const isExpired = expiresAt && expiresAt < now && approval.status === "pending";
      const hoursRemaining = expiresAt && !isExpired 
        ? Math.max(0, Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60)))
        : null;

      return {
        _id: approval._id.toString(),
        type: approval.type,
        status: approval.status,
        title: approval.title,
        description: approval.description,
        amount: approval.amount,
        requestedBy: {
          _id: approval.requestedBy?._id?.toString() || "",
          name: approval.requestedBy
            ? `${approval.requestedBy.firstName || ""} ${approval.requestedBy.lastName || ""}`.trim() || approval.requestedBy.name || approval.requestedBy.email
            : "Unknown",
          email: approval.requestedBy?.email || "",
        },
        createdAt: approval.createdAt,
        reviewedAt: approval.reviewedAt,
        reviewedBy: approval.reviewedBy
          ? {
              _id: approval.reviewedBy._id.toString(),
              name: `${approval.reviewedBy.firstName || ""} ${approval.reviewedBy.lastName || ""}`.trim() || approval.reviewedBy.name || "Unknown",
            }
          : undefined,
        expiresAt: expiresAt ? expiresAt.toISOString() : null,
        isExpired,
        hoursRemaining,
        rejectionReason: approval.rejectionReason || null,
        metadata: {
          ...(approval.metadata || {}),
          rejectionReason: approval.rejectionReason || approval.metadata?.rejectionReason || null,
        },
      };
    });

    return NextResponse.json({
      approvals: formattedApprovals,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get approvals error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

