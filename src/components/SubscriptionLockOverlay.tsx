"use client";

import React, { useState } from 'react';
import { Lock, X, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface SubscriptionLockOverlayProps {
  userRole?: string;
  hasActiveSubscription: boolean;
}

export default function SubscriptionLockOverlay({
  userRole,
  hasActiveSubscription,
}: SubscriptionLockOverlayProps) {
  const router = useRouter();
  const [isDismissed, setIsDismissed] = useState(false);

  // Don't show for superadmins
  if (userRole === 'superadmin') {
    return null;
  }

  // Don't show if user has active subscription
  if (hasActiveSubscription) {
    return null;
  }

  // Don't show if dismissed
  if (isDismissed) {
    return null;
  }

  return (
    <>
      {/* Overlay backdrop */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        {/* Lock Modal */}
        <div className="bg-slate-800 rounded-2xl border border-slate-700 w-full max-w-lg shadow-2xl relative">
          {/* Close button */}
          <button
            onClick={() => setIsDismissed(true)}
            className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Content */}
          <div className="p-8 text-center">
            {/* Icon */}
            <div className="inline-flex p-4 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 mb-6">
              <Lock className="w-12 h-12 text-blue-400" />
            </div>

            {/* Title */}
            <h2 className="text-2xl font-bold text-white mb-3">
              Unlock Full Dashboard Access
            </h2>

            {/* Description */}
            <p className="text-slate-300 mb-6 leading-relaxed">
              Subscribe to a plan to access all features and unlock the full potential of Xpensio. 
              Choose from our Starter or Growth plans to get started.
            </p>

            {/* Features preview */}
            <div className="bg-slate-900/50 rounded-lg p-4 mb-6 text-left">
              <p className="text-sm font-semibold text-slate-200 mb-3">What you'll get:</p>
              <ul className="space-y-2 text-sm text-slate-300">
                <li className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-400" />
                  <span>Expense & Income Tracking</span>
                </li>
                <li className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-400" />
                  <span>Budget Planning & Management</span>
                </li>
                <li className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-400" />
                  <span>Financial Reports & Analytics</span>
                </li>
                <li className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span>Advanced Features (Growth Plan)</span>
                </li>
              </ul>
            </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={() => {
                setIsDismissed(true);
                // Navigate to home page and scroll to pricing section
                const currentPath = window.location.pathname;
                if (currentPath === '/' || currentPath === '') {
                  // Already on home page, just scroll to pricing section smoothly
                  setTimeout(() => {
                    const pricingSection = document.getElementById('pricing');
                    if (pricingSection) {
                      pricingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                  }, 100);
                } else {
                  // Navigate to home page with hash, the LandingPage useEffect will handle the scroll
                  router.push('/#pricing');
                }
              }}
              className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold"
            >
              View Plans & Subscribe
            </Button>
            <Button
              onClick={() => setIsDismissed(true)}
              variant="outline"
              className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              Continue Browsing
            </Button>
          </div>

            {/* Note */}
            <p className="text-xs text-slate-500 mt-4">
              You can continue browsing, but full features require a subscription
            </p>
          </div>
        </div>
      </div>
    </>
  );
}


