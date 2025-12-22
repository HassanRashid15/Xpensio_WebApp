import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Approval from "@/models/Approval";

// POST - Reject an approval request (superadmin only)
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "superadmin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await connectToDatabase();
    const { id } = await params;

    const body = await request.json();
    const { rejectionReason } = body;

    const approval = await Approval.findById(id).populate("requestedBy");

    if (!approval) {
      return NextResponse.json({ error: "Approval not found" }, { status: 404 });
    }

    if (approval.status !== "pending") {
      return NextResponse.json(
        { error: "Approval request has already been processed" },
        { status: 400 }
      );
    }

    // Update approval status
    approval.status = "rejected";
    approval.reviewedBy = currentUser.userId as any;
    approval.reviewedAt = new Date();
    if (rejectionReason) {
      approval.rejectionReason = rejectionReason;
      // Also store in metadata for easy access
      if (!approval.metadata) {
        approval.metadata = {};
      }
      approval.metadata.rejectionReason = rejectionReason;
    }

    await approval.save();

    // Populate the updated approval for response
    const updatedApproval = await Approval.findById(id)
      .populate("requestedBy", "firstName lastName email name")
      .populate("reviewedBy", "firstName lastName name")
      .lean();

    const formattedApproval = {
      _id: updatedApproval!._id.toString(),
      type: updatedApproval!.type,
      status: updatedApproval!.status,
      title: updatedApproval!.title,
      description: updatedApproval!.description,
      amount: updatedApproval!.amount,
      requestedBy: {
        _id: (updatedApproval!.requestedBy as any)?._id?.toString() || "",
        name: (updatedApproval!.requestedBy as any)
          ? `${(updatedApproval!.requestedBy as any).firstName || ""} ${(updatedApproval!.requestedBy as any).lastName || ""}`.trim() || (updatedApproval!.requestedBy as any).name || (updatedApproval!.requestedBy as any).email
          : "Unknown",
        email: (updatedApproval!.requestedBy as any)?.email || "",
      },
      createdAt: updatedApproval!.createdAt,
      reviewedAt: updatedApproval!.reviewedAt,
      reviewedBy: (updatedApproval!.reviewedBy as any)
        ? {
            _id: (updatedApproval!.reviewedBy as any)._id.toString(),
            name: `${(updatedApproval!.reviewedBy as any).firstName || ""} ${(updatedApproval!.reviewedBy as any).lastName || ""}`.trim() || (updatedApproval!.reviewedBy as any).name || "Unknown",
          }
        : undefined,
      rejectionReason: updatedApproval!.rejectionReason,
      metadata: updatedApproval!.metadata || {},
    };

    return NextResponse.json({
      approval: formattedApproval,
      message: "Approval request rejected successfully",
    });
  } catch (error) {
    console.error("Reject error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}



