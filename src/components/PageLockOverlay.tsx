"use client";

import React from 'react';
import { Lock, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface PageLockOverlayProps {
  featureName?: string;
  requiredPlan?: string;
}

export default function PageLockOverlay({
  featureName = "this feature",
  requiredPlan,
}: PageLockOverlayProps) {
  const router = useRouter();

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-800 rounded-2xl border border-slate-700 w-full max-w-md shadow-2xl">
        <div className="p-8 text-center">
          {/* Icon */}
          <div className="inline-flex p-4 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 mb-6">
            <Lock className="w-10 h-10 text-blue-400" />
          </div>

          {/* Title */}
          <h2 className="text-2xl font-bold text-white mb-3">
            Subscription Required
          </h2>

          {/* Description */}
          <p className="text-slate-300 mb-6 leading-relaxed">
            {requiredPlan 
              ? `This feature requires a ${requiredPlan === 'growth' ? 'Growth' : 'Starter'} plan subscription.`
              : `Access to ${featureName} requires an active subscription.`
            }
            {' '}Subscribe to a plan to unlock all features.
          </p>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={() => router.push('/pricing')}
              className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              View Plans & Subscribe
            </Button>
            <Button
              onClick={() => router.back()}
              variant="outline"
              className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              Go Back
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}


