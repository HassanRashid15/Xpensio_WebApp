import React, { useState, useEffect } from 'react';
import { Check, Zap, TrendingUp, Loader2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import SubscriptionRequestModal from './SubscriptionRequestModal';
import { usdToPkr, formatDualCurrency } from '@/lib/currency';

interface Plan {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  tagline: string;
  description: string;
  price: number;
  color: string;
  popular?: boolean;
  features: string[];
  planId: string;
}

export default function PricingPlans() {
  const { user } = useAuth();
  const router = useRouter();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Log user subscription info to console
  React.useEffect(() => {
    if (user) {
      console.log('=== USER SUBSCRIPTION INFO ===');
      console.log('Current Plan:', user.subscriptionPlan || 'No plan');
      console.log('Subscription Status:', user.subscriptionStatus || 'No status');
      console.log('Subscription Started:', user.subscriptionStartedAt || 'Not started');
      console.log('Subscription Expires:', user.subscriptionExpiresAt || 'No expiry');
      console.log('Has Active Subscription:', user.subscriptionPlan && (user.subscriptionStatus === 'active' || user.subscriptionStatus === 'trial'));
      console.log('Full User Object:', user);
      console.log('=============================');
    } else {
      console.log('=== USER SUBSCRIPTION INFO ===');
      console.log('User not logged in');
      console.log('=============================');
    }
  }, [user]);

  // Plan prices in USD
  const plans: Plan[] = [
    {
      name: 'Starter',
      icon: Zap,
      tagline: 'Perfect for individuals and small businesses',
      description: 'Simple tools to stay organized and understand your earnings.',
      price: 25, // USD
      color: 'from-blue-500 to-cyan-500',
      planId: 'starter',
      features: [
        'Expense tracking with 9 categories',
        'Income tracking with 8 income sources',
        'Basic budget planning & tracking',
        'Dashboard with financial overview',
        'Basic reports & summaries',
        'Payment method tracking',
        'Monthly & yearly filtering',
        'Email support',
        'Mobile & web access',
        'CSV data export'
      ]
    },
    {
      name: 'Growth',
      icon: TrendingUp,
      tagline: 'Ideal for growing businesses',
      description: 'Advanced tools to monitor trends and improve cash flow.',
      price: 50, // USD
      color: 'from-purple-500 to-pink-500',
      popular: true,
      planId: 'growth',
      features: [
        'Everything in Starter',
        'Advanced analytics & visual charts',
        'Automated monthly reports',
        'Receipt upload & management',
        'Expense tags & categorization',
        'Budget alerts & notifications',
        'Category-wise expense analysis',
        'Income source breakdown',
        'Priority support',
        'Data export (PDF, Excel, CSV)',
        'Custom report generation',
        'Savings rate & cash flow tracking'
      ]
    }
  ];

  // Check if user has active subscription
  const hasActiveSubscription = user?.subscriptionPlan && 
    (user.subscriptionStatus === 'active' || user.subscriptionStatus === 'trial');
  const currentPlan = user?.subscriptionPlan;

  // Log subscription info to console
  useEffect(() => {
    console.log('=== USER SUBSCRIPTION INFO ===');
    if (user) {
      console.log('Current Plan:', user.subscriptionPlan || 'No plan');
      console.log('Subscription Status:', user.subscriptionStatus || 'No status');
      console.log('Subscription Started:', user.subscriptionStartedAt || 'Not started');
      console.log('Subscription Expires:', user.subscriptionExpiresAt || 'No expiry');
      console.log('Has Active Subscription:', hasActiveSubscription);
      console.log('Full User Object:', user);
    } else {
      console.log('User not logged in');
    }
    console.log('=============================');
  }, [user, hasActiveSubscription]);

  const handleSubscribe = (plan: Plan) => {
    if (!user) {
      router.push('/auth/login?redirect=/pricing');
      return;
    }

    // Show modal for subscription request
    setSelectedPlan(plan);
    setIsModalOpen(true);
  };

  const handleRequestSuccess = () => {
    // Refresh page or show success message
    router.refresh();
  };

  const getButtonText = (plan: Plan) => {
    if (!hasActiveSubscription) {
      return 'Subscribe Now';
    }
    
    if (currentPlan === plan.planId) {
      return 'Activated';
    }
    
    return 'Change Plan';
  };

  const isCurrentPlan = (plan: Plan) => {
    return hasActiveSubscription && currentPlan === plan.planId;
  };

  const isOtherPlan = (plan: Plan) => {
    return hasActiveSubscription && currentPlan !== plan.planId;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-16 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            Choose Your Plan
          </h1>
          <p className="text-slate-400 text-lg">
            Select the perfect plan for your business growth
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {plans.map((plan, idx) => {
            const Icon = plan.icon;
            const isLoading = loadingPlan === plan.planId;

            return (
              <div
                key={idx}
                className={`relative bg-slate-800/50 backdrop-blur-sm rounded-2xl overflow-hidden border transition-all duration-300 hover:scale-105 hover:shadow-2xl ${
                  plan.popular
                    ? 'border-purple-500 shadow-lg shadow-purple-500/20'
                    : 'border-slate-700 hover:border-slate-600'
                }`}
              >
                {plan.popular && (
                  <div className="absolute top-0 right-0 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold px-4 py-1 rounded-bl-lg z-10">
                    MOST POPULAR
                  </div>
                )}

                <div className="p-8">
                  {/* Icon */}
                  <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${plan.color} mb-4`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>

                  {/* Plan Name */}
                  <h3 className="text-2xl font-bold text-white mb-2">
                    {plan.name}
                  </h3>
                  <p className="text-slate-400 text-sm mb-1">{plan.tagline}</p>
                  <p className="text-slate-500 text-xs mb-6">{plan.description}</p>

                  {/* Price */}
                  <div className="mb-6">
                    <div className="flex items-baseline">
                      <span className="text-5xl font-bold text-white">
                        ${plan.price.toFixed(2)}
                      </span>
                      <span className="text-slate-400 ml-2">/month</span>
                    </div>
                    <p className="text-slate-400 text-sm mt-1">
                      ≈ PKR {usdToPkr(plan.price).toLocaleString()}/month
                    </p>
                    <p className="text-slate-500 text-xs mt-1">Billed monthly</p>
                  </div>

                  {/* CTA Button */}
                  <button
                    onClick={() => !isCurrentPlan(plan) && handleSubscribe(plan)}
                    disabled={isLoading || isCurrentPlan(plan)}
                    className={`w-full py-3 rounded-xl font-semibold transition-all mb-8 flex items-center justify-center gap-2 ${
                      isCurrentPlan(plan)
                        ? 'bg-green-600 text-white cursor-not-allowed'
                        : plan.popular
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg hover:shadow-purple-500/50 disabled:opacity-70'
                        : 'bg-slate-700 text-white hover:bg-slate-600 disabled:opacity-70'
                    }`}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Processing...
                      </>
                    ) : isCurrentPlan(plan) ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Activated
                      </>
                    ) : (
                      getButtonText(plan)
                    )}
                  </button>

                  {/* Features */}
                  <div className="space-y-3">
                    {plan.features.map((feature, featureIdx) => (
                      <div key={featureIdx} className="flex items-start">
                        <Check className="w-5 h-5 text-green-400 mr-3 flex-shrink-0 mt-0.5" />
                        <span className="text-slate-300 text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Decorative gradient line at bottom */}
                <div className={`h-1 bg-gradient-to-r ${plan.color}`}></div>
              </div>
            );
          })}
        </div>

        {/* Footer Note */}
        <div className="text-center mt-12">
          <p className="text-slate-400 text-sm mb-2">
            All plans include a 14-day free trial. No credit card required.
          </p>
          <p className="text-slate-500 text-xs">
            Cancel anytime. All subscriptions are billed monthly and can be upgraded or downgraded at any time.
          </p>
        </div>
      </div>

      {/* Subscription Request Modal */}
      {selectedPlan && (
        <SubscriptionRequestModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedPlan(null);
          }}
          plan={selectedPlan}
          currentPlan={hasActiveSubscription && currentPlan ? {
            planId: currentPlan,
            price: plans.find(p => p.planId === currentPlan)?.price || 0
          } : null}
          onSuccess={handleRequestSuccess}
        />
      )}
    </div>
  );
}