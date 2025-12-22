import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Approval from "@/models/Approval";
import User from "@/models/User";

// Currency conversion: 1 USD = 280 PKR
const USD_TO_PKR_RATE = 280;

function usdToPkr(usd: number): number {
  return Math.round(usd * USD_TO_PKR_RATE);
}

// POST - Submit subscription request for super admin approval
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      planId,
      planName,
      planPriceUsd, // USD price from frontend
      amount, // Amount in PKR
      currentPlanId,
      currentPlanPriceUsd, // USD price from frontend
      isPlanChange,
      isUpgrade,
      isDowngrade,
      priceDifferenceUsd,
      priceDifferencePkr,
      switchingFeePkr,
      notes,
      receiptUrl,
    } = body;

    // Validate planId
    if (!planId || !["starter", "growth"].includes(planId)) {
      return NextResponse.json(
        { error: "Invalid plan. Must be 'starter' or 'growth'" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Get user
    const user = await User.findById(currentUser.userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const hasActiveSubscription = user.hasActiveSubscription();
    const userCurrentPlan = user.subscriptionPlan;

    // Plan prices in USD (from frontend or fallback to conversion)
    const PLAN_PRICES_USD = {
      starter: 25,
      growth: 50,
    };

    // Plan prices in PKR (converted from USD)
    const PLAN_PRICES_PKR = {
      starter: usdToPkr(PLAN_PRICES_USD.starter),
      growth: usdToPkr(PLAN_PRICES_USD.growth),
    };

    // Use USD prices from frontend if provided, otherwise use defaults
    const newPlanPriceUsd = planPriceUsd || PLAN_PRICES_USD[planId as keyof typeof PLAN_PRICES_USD];
    const newPlanPricePkr = usdToPkr(newPlanPriceUsd);
    
    // Get current plan prices
    const currentPlanPriceUsdServer = currentPlanPriceUsd || 
      (userCurrentPlan ? PLAN_PRICES_USD[userCurrentPlan as keyof typeof PLAN_PRICES_USD] : 0);
    const currentPlanPricePkrServer = usdToPkr(currentPlanPriceUsdServer);

    // Switching fee (extra charge for changing plans) - in PKR
    const SWITCHING_FEE_PKR = switchingFeePkr || 10; // PKR 10

    // Check if this is a plan change
    const isChangingPlan = hasActiveSubscription && userCurrentPlan && userCurrentPlan !== planId;
    
    // Calculate upgrade/downgrade on server side
    const calculatedIsUpgrade = isChangingPlan && newPlanPriceUsd > currentPlanPriceUsdServer;
    const calculatedIsDowngrade = isChangingPlan && newPlanPriceUsd < currentPlanPriceUsdServer;
    
    // For plan changes: full new plan price + switching fee
    // For new subscriptions: just the plan price
    const totalAmountPkr = isChangingPlan ? newPlanPricePkr + SWITCHING_FEE_PKR : newPlanPricePkr;
    const totalAmountUsd = totalAmountPkr / USD_TO_PKR_RATE;

    // Validate receipt requirement
    // Receipt required for: new subscriptions, upgrades
    // Receipt optional for: downgrades
    if (!receiptUrl && (!isChangingPlan || calculatedIsUpgrade)) {
      return NextResponse.json(
        { error: "Payment receipt is required" },
        { status: 400 }
      );
    }

    // If changing to same plan, reject
    if (isChangingPlan && userCurrentPlan === planId) {
      return NextResponse.json(
        {
          error: "You are already on this plan",
          currentPlan: userCurrentPlan,
        },
        { status: 400 }
      );
    }

    // Check if user has pending subscription request
    const existingRequest = await Approval.findOne({
      type: "subscription",
      requestedBy: currentUser.userId,
      status: "pending",
    });

    if (existingRequest) {
      return NextResponse.json(
        {
          error: "You already have a pending subscription request. Please wait for approval.",
          requestId: existingRequest._id.toString(),
        },
        { status: 400 }
      );
    }

    // Calculate price differences
    const calculatedPriceDifferenceUsd = Math.abs(newPlanPriceUsd - currentPlanPriceUsdServer);
    const calculatedPriceDifferencePkr = Math.abs(newPlanPricePkr - currentPlanPricePkrServer);
    const switchingFee = isChangingPlan ? SWITCHING_FEE_PKR : 0;

    // Create subscription approval request
    const title = isChangingPlan
      ? `Plan Change Request: ${userCurrentPlan === 'starter' ? 'Starter' : 'Growth'} → ${planName}`
      : `Subscription Request: ${planName} Plan`;

    const description = isChangingPlan
      ? `User requests to ${calculatedIsUpgrade ? 'upgrade' : 'downgrade'} from ${userCurrentPlan} plan to ${planName} plan (${planId}). New plan price: $${newPlanPriceUsd.toFixed(2)} (PKR ${newPlanPricePkr}). Switching fee: PKR ${switchingFee}. Total: $${totalAmountUsd.toFixed(2)} (PKR ${totalAmountPkr}).${amount ? ` Amount paid: PKR ${amount}.` : ''}${notes ? ` Notes: ${notes}` : ''}`
      : `User requests subscription to ${planName} plan (${planId}). Price: $${newPlanPriceUsd.toFixed(2)} (PKR ${newPlanPricePkr}).${amount ? ` Amount: PKR ${amount}.` : ''}${notes ? ` Notes: ${notes}` : ''}`;

    const approval = await Approval.create({
      type: "subscription",
      status: "pending",
      title,
      description,
      amount: amount ? parseFloat(amount) : totalAmountPkr, // Store in PKR
      requestedBy: currentUser.userId,
      metadata: {
        planId,
        planName,
        currentPlanId: userCurrentPlan || null,
        isPlanChange: isChangingPlan,
        isUpgrade: calculatedIsUpgrade,
        isDowngrade: calculatedIsDowngrade,
        priceDifferenceUsd: calculatedPriceDifferenceUsd,
        priceDifferencePkr: calculatedPriceDifferencePkr,
        switchingFee,
        currentPlanPriceUsd: currentPlanPriceUsdServer,
        currentPlanPricePkr: currentPlanPricePkrServer,
        newPlanPriceUsd,
        newPlanPricePkr,
        totalAmountUsd,
        totalAmountPkr,
        amount: amount ? parseFloat(amount) : totalAmountPkr,
        notes: notes || null,
        receiptUrl: receiptUrl || null,
        userId: currentUser.userId,
      },
    });

    // Populate the approval for response
    const populatedApproval = await Approval.findById(approval._id)
      .populate("requestedBy", "firstName lastName email name")
      .lean();

    return NextResponse.json(
      {
        message: "Subscription request submitted successfully. Super admin will review it soon.",
        approval: {
          _id: populatedApproval!._id.toString(),
          type: populatedApproval!.type,
          status: populatedApproval!.status,
          title: populatedApproval!.title,
          createdAt: populatedApproval!.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Subscription request error:", error);
    return NextResponse.json(
      { error: "Failed to submit subscription request" },
      { status: 500 }
    );
  }
}



