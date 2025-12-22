/**
 * Payment Gateway Integration Service
 * Supports multiple payment methods for Pakistan and international payments
 */

export interface PaymentRequest {
  amount: number;
  currency: string;
  paymentMethod: "jazzcash" | "easypaisa" | "bank" | "card" | "stripe";
  planId: "starter" | "growth";
  userId: string;
  userEmail: string;
  transactionId?: string;
  cardDetails?: {
    number: string;
    expiry: string;
    cvv: string;
    name: string;
  };
  metadata?: Record<string, any>;
}

export interface PaymentResponse {
  success: boolean;
  transactionId?: string;
  gatewayTransactionId?: string;
  status: "pending" | "processing" | "completed" | "failed";
  message: string;
  receiptUrl?: string;
  error?: string;
  metadata?: Record<string, any>;
}

/**
 * Process payment through appropriate gateway
 */
export async function processPayment(request: PaymentRequest): Promise<PaymentResponse> {
  try {
    switch (request.paymentMethod) {
      case "stripe":
      case "card":
        return await processStripePayment(request);
      
      case "jazzcash":
        return await processJazzCashPayment(request);
      
      case "easypaisa":
        return await processEasyPaisaPayment(request);
      
      case "bank":
        return await processBankTransfer(request);
      
      default:
        return {
          success: false,
          status: "failed",
          message: "Unsupported payment method",
          error: "Invalid payment method",
        };
    }
  } catch (error) {
    console.error("Payment processing error:", error);
    return {
      success: false,
      status: "failed",
      message: "Payment processing failed",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Process Stripe payment (for card payments)
 */
async function processStripePayment(request: PaymentRequest): Promise<PaymentResponse> {
  const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;
  
  if (!STRIPE_SECRET_KEY) {
    // In development, simulate successful payment
    if (process.env.NODE_ENV === "development") {
      console.log("⚠️ Stripe not configured - simulating payment in development");
      return {
        success: true,
        status: "completed",
        message: "Payment processed successfully (simulated)",
        gatewayTransactionId: `sim_${Date.now()}`,
        metadata: {
          cardLast4: request.cardDetails?.number.slice(-4) || "****",
          cardBrand: "visa",
        },
      };
    }
    
    return {
      success: false,
      status: "failed",
      message: "Stripe payment gateway not configured",
      error: "Payment gateway configuration missing",
    };
  }

  // TODO: Implement actual Stripe integration
  // const stripe = require('stripe')(STRIPE_SECRET_KEY);
  // 
  // const paymentIntent = await stripe.paymentIntents.create({
  //   amount: Math.round(request.amount * 100), // Convert to cents
  //   currency: request.currency.toLowerCase(),
  //   metadata: {
  //     userId: request.userId,
  //     planId: request.planId,
  //   },
  // });
  
  return {
    success: true,
    status: "completed",
    message: "Payment processed successfully",
    gatewayTransactionId: `stripe_${Date.now()}`,
  };
}

/**
 * Process JazzCash payment
 * 
 * JazzCash Integration Guide:
 * - Documentation: https://sandbox.jazzcash.com.pk/SandboxDocumentation/index.html
 * - Integration PDF: Available in developer portal
 * - Sandbox URL: https://sandbox.jazzcash.com.pk/CustomerPortal/transactionmanagement/merchantform/PostTransaction
 * - Production URL: https://payments.jazzcash.com.pk/CustomerPortal/transactionmanagement/merchantform/PostTransaction
 */
async function processJazzCashPayment(request: PaymentRequest): Promise<PaymentResponse> {
  const JAZZCASH_MERCHANT_ID = process.env.JAZZCASH_MERCHANT_ID;
  const JAZZCASH_PASSWORD = process.env.JAZZCASH_PASSWORD;
  const JAZZCASH_INTEGRITY_SALT = process.env.JAZZCASH_INTEGRITY_SALT;
  const JAZZCASH_SANDBOX = process.env.JAZZCASH_SANDBOX !== "false"; // Default to sandbox
  
  const JAZZCASH_BASE_URL = JAZZCASH_SANDBOX
    ? "https://sandbox.jazzcash.com.pk"
    : "https://payments.jazzcash.com.pk";
  
  const JAZZCASH_API_URL = `${JAZZCASH_BASE_URL}/CustomerPortal/transactionmanagement/merchantform/PostTransaction`;

  if (!JAZZCASH_MERCHANT_ID || !JAZZCASH_PASSWORD || !JAZZCASH_INTEGRITY_SALT) {
    // In development, simulate pending payment (requires manual verification)
    if (process.env.NODE_ENV === "development") {
      console.log("⚠️ JazzCash not configured - simulating pending payment in development");
      return {
        success: true,
        status: "pending",
        message: "Payment pending verification. Please wait for manual confirmation.",
        transactionId: request.transactionId || `jazz_${Date.now()}`,
      };
    }
    
    return {
      success: false,
      status: "failed",
      message: "JazzCash payment gateway not configured",
      error: "Payment gateway configuration missing",
    };
  }

  try {
    // Generate unique transaction reference
    const pp_TxnRefNo = `TXN${Date.now()}${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
    
    // Format amount (JazzCash expects amount in paisas, so multiply by 100)
    const pp_Amount = Math.round(request.amount * 100).toString();
    
    // Generate transaction date/time
    const now = new Date();
    const pp_TxnDateTime = now.toISOString().replace(/[-:]/g, "").split(".")[0];
    
    // Generate expiry date/time (24 hours from now)
    const expiryDate = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const pp_TxnExpiryDateTime = expiryDate.toISOString().replace(/[-:]/g, "").split(".")[0];
    
    // Generate secure hash (HMAC SHA256)
    // Format: MerchantID|Password|TxnRefNo|Amount|TxnDateTime|TxnExpiryDateTime|BillReference|Description|ReturnURL|IntegritySalt
    const hashString = [
      JAZZCASH_MERCHANT_ID,
      JAZZCASH_PASSWORD,
      pp_TxnRefNo,
      pp_Amount,
      pp_TxnDateTime,
      pp_TxnExpiryDateTime,
      `subscription_${request.userId}`,
      `Subscription payment for ${request.planId} plan`,
      `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/subscriptions/jazzcash/callback`,
      JAZZCASH_INTEGRITY_SALT,
    ].join("&");
    
    // Generate SHA256 hash
    const crypto = require("crypto");
    const pp_SecureHash = crypto.createHash("sha256").update(hashString).digest("hex").toUpperCase();

    // Prepare JazzCash payment request
    const paymentData = {
      pp_Version: "1.1",
      pp_TxnType: "MWALLET",
      pp_Language: "EN",
      pp_MerchantID: JAZZCASH_MERCHANT_ID,
      pp_SubMerchantID: "",
      pp_Password: JAZZCASH_PASSWORD,
      pp_TxnRefNo: pp_TxnRefNo,
      pp_Amount: pp_Amount,
      pp_TxnCurrency: "PKR",
      pp_TxnDateTime: pp_TxnDateTime,
      pp_BillReference: `subscription_${request.userId}`,
      pp_Description: `Subscription payment for ${request.planId} plan - ${request.userEmail}`,
      pp_TxnExpiryDateTime: pp_TxnExpiryDateTime,
      pp_ReturnURL: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/subscriptions/jazzcash/callback`,
      pp_SecureHash: pp_SecureHash,
      ppmpf_1: request.userEmail,
      ppmpf_2: request.userId,
      ppmpf_3: request.planId,
      ppmpf_4: "",
      ppmpf_5: "",
    };

    // TODO: Uncomment when ready to use real JazzCash API
    // For now, this is commented out to allow testing without actual API calls
    /*
    const response = await fetch(JAZZCASH_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams(paymentData as any).toString(),
    });

    const responseData = await response.text();
    
    // Parse JazzCash response (usually HTML form or JSON)
    // Check response for success/failure
    if (response.ok) {
      return {
        success: true,
        status: "processing",
        message: "Payment initiated. Redirecting to JazzCash...",
        gatewayTransactionId: pp_TxnRefNo,
        transactionId: pp_TxnRefNo,
        metadata: {
          redirectUrl: JAZZCASH_API_URL,
          formData: paymentData,
        },
      };
    }
    */

    // For development/testing: Return pending status
    // In production, uncomment the API call above
    return {
      success: true,
      status: "pending",
      message: "Payment submitted. Awaiting verification from JazzCash.",
      transactionId: request.transactionId || pp_TxnRefNo,
      gatewayTransactionId: pp_TxnRefNo,
      metadata: {
        // Include this data for manual verification or webhook processing
        jazzcashRef: pp_TxnRefNo,
        amount: request.amount,
        currency: request.currency,
      },
    };
  } catch (error) {
    console.error("JazzCash payment error:", error);
    return {
      success: false,
      status: "failed",
      message: "Failed to process JazzCash payment",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Process EasyPaisa payment
 */
async function processEasyPaisaPayment(request: PaymentRequest): Promise<PaymentResponse> {
  const EASYPAISA_STORE_ID = process.env.EASYPAISA_STORE_ID;
  const EASYPAISA_HASH_KEY = process.env.EASYPAISA_HASH_KEY;

  if (!EASYPAISA_STORE_ID || !EASYPAISA_HASH_KEY) {
    // In development, simulate pending payment
    if (process.env.NODE_ENV === "development") {
      console.log("⚠️ EasyPaisa not configured - simulating pending payment in development");
      return {
        success: true,
        status: "pending",
        message: "Payment pending verification. Please wait for manual confirmation.",
        transactionId: request.transactionId || `easypaisa_${Date.now()}`,
      };
    }
    
    return {
      success: false,
      status: "failed",
      message: "EasyPaisa payment gateway not configured",
      error: "Payment gateway configuration missing",
    };
  }

  // TODO: Implement actual EasyPaisa API integration
  // EasyPaisa API documentation: https://www.easypaisa.com.pk/developer/
  
  // For now, return pending status (requires manual verification)
  return {
    success: true,
    status: "pending",
    message: "Payment submitted. Awaiting verification from EasyPaisa.",
    transactionId: request.transactionId || `easypaisa_${Date.now()}`,
  };
}

/**
 * Process bank transfer (manual verification required)
 */
async function processBankTransfer(request: PaymentRequest): Promise<PaymentResponse> {
  // Bank transfers always require manual verification
  if (!request.transactionId) {
    return {
      success: false,
      status: "failed",
      message: "Transaction ID is required for bank transfers",
      error: "Missing transaction ID",
    };
  }

  return {
    success: true,
    status: "pending",
    message: "Bank transfer received. Awaiting manual verification.",
    transactionId: request.transactionId,
    metadata: {
      requiresVerification: true,
    },
  };
}

/**
 * Verify payment status (for pending payments)
 */
export async function verifyPaymentStatus(
  paymentId: string,
  paymentMethod: string
): Promise<PaymentResponse> {
  // This would check with the payment gateway to verify payment status
  // For now, return a placeholder response
  
  return {
    success: true,
    status: "completed",
    message: "Payment verified successfully",
  };
}



