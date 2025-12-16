import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Approval from "@/models/Approval";
import Expense from "@/models/Expense";
import Income from "@/models/Income";
import Budget from "@/models/Budget";
import User from "@/models/User";

// POST - Approve an approval request (superadmin only)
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
    approval.status = "approved";
    approval.reviewedBy = currentUser.userId as any;
    approval.reviewedAt = new Date();

    await approval.save();

    // Process the approval based on type
    if (approval.type === "user" && approval.metadata?.action) {
      try {
        const { action, userId } = approval.metadata;
        
        if (!userId) {
          throw new Error("User ID is required for user approval");
        }

        const userToProcess = await User.findById(userId);
        if (!userToProcess) {
          throw new Error("User not found");
        }

        switch (action) {
          case "delete":
            // Delete all related data first
            await Promise.all([
              Expense.deleteMany({ userId: userToProcess._id }),
              Income.deleteMany({ userId: userToProcess._id }),
              Budget.deleteMany({ userId: userToProcess._id }),
            ]);
            // Permanently delete the user account
            await User.findByIdAndDelete(userToProcess._id);
            break;
          
          case "deactivate":
            // Delete all related data first
            await Promise.all([
              Expense.deleteMany({ userId: userToProcess._id }),
              Income.deleteMany({ userId: userToProcess._id }),
              Budget.deleteMany({ userId: userToProcess._id }),
            ]);
            // Permanently delete the user account (deactivation = deletion in this case)
            await User.findByIdAndDelete(userToProcess._id);
            break;
          
          default:
            // For other user actions (e.g., role change)
            if (approval.metadata.updates) {
              await User.findByIdAndUpdate(userId, {
                $set: approval.metadata.updates,
              });
            }
            break;
        }
      } catch (entityError) {
        console.error("Error processing approved user action:", entityError);
        // Revert approval status if processing fails
        approval.status = "pending";
        await approval.save();
        return NextResponse.json(
          { error: `Failed to process approval: ${entityError instanceof Error ? entityError.message : "Unknown error"}` },
          { status: 500 }
        );
      }
    } else if (approval.type === "subscription") {
      // Handle subscription approval (new subscription or plan change)
      try {
        const { planId, userId, receiptUrl, isPlanChange, isUpgrade, isDowngrade, priceDifference } = approval.metadata || {};
        
        if (!planId || !userId) {
          throw new Error("Plan ID and User ID are required for subscription approval");
        }

        if (!["starter", "growth"].includes(planId)) {
          throw new Error("Invalid plan ID");
        }

        const userToActivate = await User.findById(userId);
        if (!userToActivate) {
          throw new Error("User not found");
        }

        const now = new Date();

        if (isPlanChange) {
          // Handle plan change (upgrade or downgrade)
          const currentPlan = userToActivate.subscriptionPlan;
          
          if (currentPlan === planId) {
            throw new Error("User is already on this plan");
          }

          // Update to new plan
          userToActivate.subscriptionPlan = planId as "starter" | "growth";
          
          // Keep existing subscription dates for plan changes
          // Don't reset subscription period when changing plans
          if (!userToActivate.subscriptionStartedAt) {
            userToActivate.subscriptionStartedAt = now;
          }
          
          // Extend expiry if needed, or keep existing
          // If subscription is expired or will expire soon, extend it
          if (!userToActivate.subscriptionExpiresAt || userToActivate.subscriptionExpiresAt <= now) {
            const subscriptionExpiresAt = new Date(now);
            subscriptionExpiresAt.setDate(subscriptionExpiresAt.getDate() + 30);
            userToActivate.subscriptionExpiresAt = subscriptionExpiresAt;
          }

          // Keep status (active or trial) - set to active if not set
          if (!userToActivate.subscriptionStatus) {
            userToActivate.subscriptionStatus = "active";
          }

          console.log(`Plan change approved: ${currentPlan} → ${planId} (${isUpgrade ? 'Upgrade' : 'Downgrade'}, PKR ${priceDifference})`);
        } else {
          // Handle new subscription
          if (userToActivate.hasActiveSubscription()) {
            throw new Error("User already has an active subscription. Use plan change instead.");
          }

          // Calculate subscription dates (30-day monthly subscription)
          const subscriptionExpiresAt = new Date(now);
          subscriptionExpiresAt.setDate(subscriptionExpiresAt.getDate() + 30);

          // Activate new subscription
          userToActivate.subscriptionPlan = planId as "starter" | "growth";
          userToActivate.subscriptionStatus = "active";
          userToActivate.subscriptionStartedAt = now;
          userToActivate.subscriptionExpiresAt = subscriptionExpiresAt;

          console.log(`New subscription approved: ${planId} plan`);
        }

        await userToActivate.save();

        // Store payment record (optional - you can create a Payment record here)
        // The receipt URL is already stored in approval.metadata.receiptUrl
      } catch (subscriptionError) {
        console.error("Error processing subscription approval:", subscriptionError);
        // Revert approval status if processing fails
        approval.status = "pending";
        await approval.save();
        return NextResponse.json(
          { error: `Failed to ${approval.metadata?.isPlanChange ? 'change plan' : 'activate subscription'}: ${subscriptionError instanceof Error ? subscriptionError.message : "Unknown error"}` },
          { status: 500 }
        );
      }
    } else if (approval.metadata?.entityId && approval.metadata?.entityType) {
      try {
        const entityId = approval.metadata.entityId;
        const entityType = approval.metadata.entityType;

        switch (entityType) {
          case "expense":
            // If there's a related expense, you can update it here
            // For example, mark it as approved or activate it
            await Expense.findByIdAndUpdate(entityId, {
              $set: { isApproved: true },
            });
            break;
          case "income":
            await Income.findByIdAndUpdate(entityId, {
              $set: { isApproved: true },
            });
            break;
          case "budget":
            await Budget.findByIdAndUpdate(entityId, {
              $set: { isApproved: true },
            });
            break;
          case "user":
            // If approving a user-related request (e.g., role change)
            if (approval.metadata.userId) {
              await User.findByIdAndUpdate(approval.metadata.userId, {
                $set: approval.metadata.updates || {},
              });
            }
            break;
        }
      } catch (entityError) {
        console.error("Error processing approved entity:", entityError);
        // Don't fail the approval if entity update fails
      }
    }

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
      metadata: updatedApproval!.metadata || {},
    };

    return NextResponse.json({
      approval: formattedApproval,
      message: "Approval request approved successfully",
    });
  } catch (error) {
    console.error("Approve error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

