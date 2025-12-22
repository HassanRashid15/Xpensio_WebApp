"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { CreditCard, Smartphone, Building2, Loader2, Check, ArrowLeft, Lock } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

type PaymentMethod = "jazzcash" | "easypaisa" | "bank" | "card";

interface PaymentMethodOption {
  id: PaymentMethod;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  instructions: string[];
}

const paymentMethods: PaymentMethodOption[] = [
  {
    id: "jazzcash",
    name: "JazzCash",
    icon: Smartphone,
    description: "Pay via JazzCash mobile wallet",
    instructions: [
      "Send payment to JazzCash account: 03001234567",
      "Include your email in the payment description",
      "Upload payment receipt after completing transaction"
    ]
  },
  {
    id: "easypaisa",
    name: "EasyPaisa",
    icon: Smartphone,
    description: "Pay via EasyPaisa mobile wallet",
    instructions: [
      "Send payment to EasyPaisa account: 03123456789",
      "Include your email in the payment description",
      "Upload payment receipt after completing transaction"
    ]
  },
  {
    id: "bank",
    name: "Bank Transfer",
    icon: Building2,
    description: "Direct bank transfer",
    instructions: [
      "Transfer to Account: 1234567890123",
      "Bank: Meezan Bank",
      "Account Name: Xpensio",
      "Include your email in transfer description"
    ]
  },
  {
    id: "card",
    name: "Credit/Debit Card",
    icon: CreditCard,
    description: "Pay with Visa/Mastercard",
    instructions: [
      "Enter your card details securely",
      "Payment is processed via secure gateway",
      "Your card will be charged monthly"
    ]
  }
];

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, refreshUser, isLoading: authLoading } = useAuth();
  const planId = searchParams.get("planId");
  const planName = searchParams.get("planName");
  const price = searchParams.get("price");

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [transactionId, setTransactionId] = useState("");
  const [cardDetails, setCardDetails] = useState({
    number: "",
    expiry: "",
    cvv: "",
    name: ""
  });

  const planPrice = price ? parseFloat(price) : 0;
  const planDisplayName = planName || planId || "Plan";

  useEffect(() => {
    if (!planId) {
      router.push("/pricing");
      return;
    }
    
    // If user is not authenticated, redirect to login with return URL
    if (!user && !authLoading) {
      const currentUrl = `/subscription/checkout?planId=${planId}&planName=${encodeURIComponent(planName || "")}&price=${price || ""}`;
      router.push(`/auth/login?redirect=${encodeURIComponent(currentUrl)}`);
    }
  }, [planId, planName, price, user, authLoading, router]);

  const handlePayment = async () => {
    if (!selectedMethod) {
      alert("Please select a payment method");
      return;
    }

    if (selectedMethod !== "card" && !transactionId) {
      alert("Please enter your transaction ID");
      return;
    }

    if (selectedMethod === "card") {
      // Validate card details
      if (!cardDetails.number || !cardDetails.expiry || !cardDetails.cvv || !cardDetails.name) {
        alert("Please fill in all card details");
        return;
      }
    }

    setIsProcessing(true);

    try {
      const formData = new FormData();
      formData.append("planId", planId || "");
      formData.append("paymentMethod", selectedMethod);
      formData.append("transactionId", transactionId);
      
      if (receiptFile) {
        formData.append("receipt", receiptFile);
      }

      if (selectedMethod === "card") {
        formData.append("cardNumber", cardDetails.number);
        formData.append("cardExpiry", cardDetails.expiry);
        formData.append("cardCvv", cardDetails.cvv);
        formData.append("cardName", cardDetails.name);
      }

      const response = await fetch("/api/subscriptions/payment", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Payment processing failed");
      }

      // Refresh user data
      await refreshUser();

      // Redirect to success page with payment status
      const successParams = new URLSearchParams({
        subscriptionId: data.subscriptionId,
        ...(data.requiresVerification && { pending: "true" }),
        ...(data.paymentStatus && { paymentStatus: data.paymentStatus }),
      });
      router.push(`/subscription/success?${successParams.toString()}`);
    } catch (error) {
      console.error("Payment error:", error);
      alert(error instanceof Error ? error.message : "Payment processing failed. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Show loading while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Loader2 className="w-8 h-8 animate-spin text-white" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <Link
          href="/pricing"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Pricing
        </Link>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Order Summary */}
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-6">
            <h2 className="text-2xl font-bold text-white mb-6">Order Summary</h2>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="text-slate-300">Plan</span>
                <span className="text-white font-semibold">{planDisplayName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-300">Billing Cycle</span>
                <span className="text-white">Monthly</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-300">Trial Period</span>
                <span className="text-green-400 font-semibold">14 Days Free</span>
              </div>
            </div>

            <div className="border-t border-slate-700 pt-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-slate-300">Subtotal</span>
                <span className="text-white">PKR {planPrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xl font-bold text-white">Total</span>
                <span className="text-2xl font-bold text-white">PKR {planPrice.toLocaleString()}</span>
              </div>
            </div>

            <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
              <p className="text-blue-400 text-sm">
                <strong>Note:</strong> You'll start with a 14-day free trial. No charges until after the trial period.
              </p>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-6">
            <h2 className="text-2xl font-bold text-white mb-6">Select Payment Method</h2>

            {/* Payment Method Options */}
            <div className="space-y-3 mb-6">
              {paymentMethods.map((method) => {
                const Icon = method.icon;
                const isSelected = selectedMethod === method.id;
                
                return (
                  <button
                    key={method.id}
                    onClick={() => setSelectedMethod(method.id)}
                    className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                      isSelected
                        ? "border-blue-500 bg-blue-500/10"
                        : "border-slate-700 hover:border-slate-600 bg-slate-700/30"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        isSelected ? "bg-blue-500/20" : "bg-slate-600/50"
                      }`}>
                        <Icon className={`w-5 h-5 ${
                          isSelected ? "text-blue-400" : "text-slate-400"
                        }`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-white">{method.name}</h3>
                          {isSelected && <Check className="w-5 h-5 text-blue-400" />}
                        </div>
                        <p className="text-sm text-slate-400">{method.description}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Payment Details Form */}
            {selectedMethod && (
              <div className="space-y-4 mb-6">
                {selectedMethod === "card" ? (
                  <div className="space-y-4 p-4 bg-slate-700/30 rounded-xl border border-slate-600">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Card Number
                      </label>
                      <input
                        type="text"
                        placeholder="1234 5678 9012 3456"
                        maxLength={19}
                        value={cardDetails.number}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\s/g, "").replace(/\D/g, "");
                          const formatted = value.match(/.{1,4}/g)?.join(" ") || value;
                          setCardDetails({ ...cardDetails, number: formatted });
                        }}
                        className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          Expiry
                        </label>
                        <input
                          type="text"
                          placeholder="MM/YY"
                          maxLength={5}
                          value={cardDetails.expiry}
                          onChange={(e) => {
                            let value = e.target.value.replace(/\D/g, "");
                            if (value.length >= 2) {
                              value = value.slice(0, 2) + "/" + value.slice(2, 4);
                            }
                            setCardDetails({ ...cardDetails, expiry: value });
                          }}
                          className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          CVV
                        </label>
                        <input
                          type="text"
                          placeholder="123"
                          maxLength={4}
                          value={cardDetails.cvv}
                          onChange={(e) => {
                            setCardDetails({ ...cardDetails, cvv: e.target.value.replace(/\D/g, "") });
                          }}
                          className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Cardholder Name
                      </label>
                      <input
                        type="text"
                        placeholder="John Doe"
                        value={cardDetails.name}
                        onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                        className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Transaction ID
                      </label>
                      <input
                        type="text"
                        placeholder="Enter your transaction ID"
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Payment Receipt (Optional)
                      </label>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                        className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-500 file:text-white hover:file:bg-blue-600"
                      />
                    </div>
                    <div className="p-4 bg-slate-700/30 rounded-xl border border-slate-600">
                      <h4 className="text-sm font-semibold text-white mb-2">Payment Instructions:</h4>
                      <ul className="space-y-1 text-sm text-slate-300">
                        {paymentMethods.find(m => m.id === selectedMethod)?.instructions.map((instruction, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-blue-400 mt-0.5">•</span>
                            <span>{instruction}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Submit Button */}
            <button
              onClick={handlePayment}
              disabled={!selectedMethod || isProcessing}
              className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 px-6 rounded-xl font-semibold hover:shadow-lg hover:shadow-blue-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Lock className="w-5 h-5" />
                  Complete Payment
                </>
              )}
            </button>

            <p className="text-xs text-slate-500 text-center mt-4">
              Your payment information is secure and encrypted
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
          <Loader2 className="w-8 h-8 animate-spin text-white" />
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}


