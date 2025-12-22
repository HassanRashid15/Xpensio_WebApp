"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { CheckCircle, Loader2, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function SubscriptionSuccessPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const subscriptionId = searchParams.get("subscriptionId");
  const isPending = searchParams.get("pending") === "true";
  const paymentStatus = searchParams.get("paymentStatus");
  const [isLoading, setIsLoading] = useState(true);
  const [subscriptionData, setSubscriptionData] = useState<any>(null);

  useEffect(() => {
    // Simulate loading and fetch subscription details if needed
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Loader2 className="w-8 h-8 animate-spin text-white" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-16 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-8 md:p-12 text-center">
          {/* Success Icon */}
          <div className="inline-flex p-4 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 mb-6 animate-in zoom-in duration-500">
            <CheckCircle className="w-12 h-12 text-white" />
          </div>

          {/* Success Message */}
          <h1 className="text-4xl font-bold text-white mb-4">
            Subscription Activated!
          </h1>
          <p className="text-slate-300 text-lg mb-2">
            Your subscription has been successfully activated.
          </p>
          <p className="text-slate-400 text-sm mb-8">
            {subscriptionId && (
              <span className="font-mono text-xs bg-slate-700/50 px-2 py-1 rounded">
                ID: {subscriptionId}
              </span>
            )}
          </p>

          {/* Trial Info */}
          <div className={`rounded-xl p-6 mb-8 border ${
            isPending 
              ? "bg-yellow-500/10 border-yellow-500/30" 
              : "bg-slate-700/30 border-slate-600"
          }`}>
            {isPending ? (
              <>
                <h2 className="text-xl font-semibold text-white mb-3">
                  ⏳ Payment Pending Verification
                </h2>
                <p className="text-slate-300 text-sm mb-4">
                  Your payment is being verified. Your subscription will be activated once payment is confirmed.
                  This usually takes 1-2 business days for bank transfers and mobile wallet payments.
                </p>
                <div className="flex items-center justify-center gap-2 text-yellow-400">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span className="text-sm font-medium">Awaiting Verification</span>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-xl font-semibold text-white mb-3">
                  🎉 You're on a 14-Day Free Trial
                </h2>
                <p className="text-slate-300 text-sm mb-4">
                  Enjoy full access to all features during your trial period. No credit card required.
                </p>
                <div className="flex items-center justify-center gap-2 text-green-400">
                  <CheckCircle className="w-5 h-5" />
                  <span className="text-sm font-medium">Trial Active</span>
                </div>
              </>
            )}
          </div>

          {/* Next Steps */}
          <div className="space-y-4 mb-8">
            <h3 className="text-lg font-semibold text-white mb-4">What's Next?</h3>
            <div className="space-y-3 text-left">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-blue-400 text-xs font-bold">1</span>
                </div>
                <div>
                  <p className="text-white font-medium">Explore Your Dashboard</p>
                  <p className="text-slate-400 text-sm">Start tracking your expenses and income</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-purple-400 text-xs font-bold">2</span>
                </div>
                <div>
                  <p className="text-white font-medium">Set Up Your Budgets</p>
                  <p className="text-slate-400 text-sm">Create budgets for different categories</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-pink-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-pink-400 text-xs font-bold">3</span>
                </div>
                <div>
                  <p className="text-white font-medium">Generate Reports</p>
                  <p className="text-slate-400 text-sm">View detailed financial reports and analytics</p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              href="/dashboard"
              className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 px-6 rounded-xl font-semibold hover:shadow-lg hover:shadow-blue-500/50 transition-all flex items-center justify-center gap-2"
            >
              Go to Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/pricing"
              className="flex-1 bg-slate-700 text-white py-3 px-6 rounded-xl font-semibold hover:bg-slate-600 transition-all"
            >
              View Plans
            </Link>
          </div>

          {/* Support */}
          <p className="text-slate-500 text-xs mt-8">
            Need help? <Link href="/help" className="text-blue-400 hover:underline">Contact Support</Link>
          </p>
        </div>
      </div>
    </div>
  );
}



