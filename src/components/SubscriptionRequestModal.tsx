"use client";

import React, { useState, useEffect } from 'react';
import { X, Upload, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { usdToPkr, formatDualCurrency, formatCurrency } from '@/lib/currency';

interface SubscriptionRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: {
    name: string;
    planId: string;
    price: number;
  };
  currentPlan?: {
    planId: string;
    price: number;
  } | null;
  onSuccess: () => void;
}

export default function SubscriptionRequestModal({
  isOpen,
  onClose,
  plan,
  currentPlan,
  onSuccess,
}: SubscriptionRequestModalProps) {
  const router = useRouter();
  // All prices are in USD, convert to PKR for display and calculations
  const planPriceUsd = plan.price;
  const planPricePkr = usdToPkr(planPriceUsd);
  const currentPlanPriceUsd = currentPlan?.price || 0;
  const currentPlanPricePkr = currentPlan ? usdToPkr(currentPlan.price) : 0;

  // Calculate if this is an upgrade, downgrade, or new subscription
  const isPlanChange = !!currentPlan;
  const isUpgrade = isPlanChange && planPriceUsd > currentPlanPriceUsd;
  const isDowngrade = isPlanChange && planPriceUsd < currentPlanPriceUsd;
  const priceDifferenceUsd = isPlanChange ? Math.abs(planPriceUsd - currentPlanPriceUsd) : planPriceUsd;
  const priceDifferencePkr = isPlanChange ? Math.abs(planPricePkr - currentPlanPricePkr) : planPricePkr;
  const isNewSubscription = !currentPlan;

  // Switching fee (extra charge for changing plans) - in PKR
  const SWITCHING_FEE_PKR = 10; // PKR 10 extra for switching plans
  const switchingFeePkr = isPlanChange ? SWITCHING_FEE_PKR : 0;
  const switchingFeeUsd = switchingFeePkr / 280; // Convert to USD for display

  // For plan changes: user pays full new plan price + switching fee
  // For new subscriptions: user pays full plan price
  // Amounts in PKR (for payment processing)
  const amountToPayPkr = isPlanChange 
    ? planPricePkr + switchingFeePkr  // Full new plan price + switching fee
    : (isNewSubscription ? planPricePkr : 0);
  const amountToPayUsd = amountToPayPkr / 280; // For display

  // Log subscription calculation to console
  useEffect(() => {
    if (isOpen) {
      console.log('=== SUBSCRIPTION REQUEST CALCULATION ===');
      if (isPlanChange) {
        console.log('Type: Plan Change');
        console.log('Current Plan:', currentPlan?.planId, '-', formatCurrency(currentPlanPriceUsd, 'USD'), '/month (PKR', currentPlanPricePkr, '/month)');
        console.log('New Plan:', plan.planId, '-', formatCurrency(planPriceUsd, 'USD'), '/month (PKR', planPricePkr, '/month)');
        console.log('Price Difference:', formatCurrency(priceDifferenceUsd, 'USD'), '(PKR', priceDifferencePkr, ')');
        console.log('Switching Fee:', formatCurrency(switchingFeeUsd, 'USD'), '(PKR', switchingFeePkr, ')');
        console.log('Is Upgrade:', isUpgrade);
        console.log('Is Downgrade:', isDowngrade);
        console.log('New Plan Price:', formatCurrency(planPriceUsd, 'USD'), '(PKR', planPricePkr, ')');
        console.log('Total Amount to Pay:', formatCurrency(amountToPayUsd, 'USD'), '(PKR', amountToPayPkr, ') - New Plan + Switching Fee');
        if (isUpgrade) {
          console.log('✅ EXTRA CHARGES FOR UPGRADE:');
          console.log('  - New Plan Price:', formatCurrency(planPriceUsd, 'USD'), '(PKR', planPricePkr, ')');
          console.log('  - Switching Fee:', formatCurrency(switchingFeeUsd, 'USD'), '(PKR', switchingFeePkr, ')');
          console.log('  - Total:', formatCurrency(amountToPayUsd, 'USD'), '(PKR', amountToPayPkr, ')');
          console.log('User must pay full new plan price + switching fee.');
        } else if (isDowngrade) {
          console.log('💰 DOWNGRADE:');
          console.log('  - New Plan Price:', formatCurrency(planPriceUsd, 'USD'), '(PKR', planPricePkr, ')');
          console.log('  - Switching Fee:', formatCurrency(switchingFeeUsd, 'USD'), '(PKR', switchingFeePkr, ')');
          console.log('  - Total:', formatCurrency(amountToPayUsd, 'USD'), '(PKR', amountToPayPkr, ')');
        }
      } else {
        console.log('Type: New Subscription');
        console.log('Plan:', plan.planId, '-', formatCurrency(planPriceUsd, 'USD'), '/month (PKR', planPricePkr, '/month)');
        console.log('Amount to Pay:', formatCurrency(planPriceUsd, 'USD'), '(PKR', planPricePkr, ')');
      }
      console.log('======================================');
    }
  }, [isOpen, isPlanChange, currentPlan, plan, planPriceUsd, planPricePkr, currentPlanPriceUsd, currentPlanPricePkr, priceDifferenceUsd, priceDifferencePkr, switchingFeeUsd, switchingFeePkr, isUpgrade, isDowngrade, amountToPayUsd, amountToPayPkr]);

  const [amount, setAmount] = useState(amountToPayPkr > 0 ? amountToPayPkr.toString() : '0');
  const [notes, setNotes] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activePaymentTab, setActivePaymentTab] = useState<'jazzcash' | 'easypaisa' | 'bank'>('jazzcash');

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
        setError('Please upload an image (JPG, PNG) or PDF file');
        return;
      }
      
      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }

      setReceiptFile(file);
      setError(null);

      // Create preview for images
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setReceiptPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        setReceiptPreview(null);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    // For upgrades, receipt is required. For downgrades, it's optional
    if (isUpgrade && !receiptFile) {
      setError('Please upload a payment receipt for the upgrade charge');
      return;
    }

    // For downgrades, receipt is optional (they might get credit/refund)
    if (isNewSubscription && !receiptFile) {
      setError('Please upload a payment receipt');
      return;
    }

    setIsSubmitting(true);

    try {
      // Upload receipt if provided (required for upgrades, optional for downgrades)
      let receiptUrl: string | undefined;
      
      if (receiptFile) {
        const receiptFormData = new FormData();
        receiptFormData.append('file', receiptFile);

        const uploadResponse = await fetch('/api/upload/subscription-receipt', {
          method: 'POST',
          body: receiptFormData,
        });

        if (!uploadResponse.ok) {
          const uploadError = await uploadResponse.json();
          throw new Error(uploadError.error || 'Failed to upload receipt');
        }

        const uploadData = await uploadResponse.json();
        receiptUrl = uploadData.receiptUrl;
      }

      // Then submit the subscription request
      // Send USD prices to API, it will convert to PKR
      const response = await fetch('/api/subscriptions/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          planId: plan.planId,
          planName: plan.name,
          planPriceUsd: planPriceUsd, // Send USD price
          amount: amount ? parseFloat(amount) : amountToPayPkr, // Amount in PKR
          currentPlanId: currentPlan?.planId || null,
          currentPlanPriceUsd: currentPlanPriceUsd, // Send USD price
          isPlanChange: isPlanChange,
          isUpgrade: isUpgrade,
          isDowngrade: isDowngrade,
          priceDifferenceUsd: priceDifferenceUsd,
          priceDifferencePkr: priceDifferencePkr,
          switchingFeePkr: switchingFeePkr,
          notes: notes.trim() || undefined,
          receiptUrl,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit subscription request');
      }

      // Success
      onSuccess();
      onClose();
      alert('Subscription request submitted successfully! Super admin will review and approve it soon.');
    } catch (err) {
      console.error('Subscription request error:', err);
      setError(err instanceof Error ? err.message : 'Failed to submit request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setError(null);
      setAmount(amountToPayPkr > 0 ? amountToPayPkr.toString() : '0');
      setNotes('');
      setReceiptFile(null);
      setReceiptPreview(null);
      setActivePaymentTab('jazzcash');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-slate-800 rounded-2xl border border-slate-700 w-full max-w-2xl max-h-[90vh] overflow-y-auto m-4">
        {/* Header */}
        <div className="sticky top-0 bg-slate-800 border-b border-slate-700 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">
              {isPlanChange ? 'Change Plan Request' : 'Subscription Request'}
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              {isPlanChange ? (
                <>
                  {isUpgrade ? 'Upgrade' : 'Downgrade'} from {currentPlan?.planId === 'starter' ? 'Starter' : 'Growth'} to {plan.name} Plan
                </>
              ) : (
                <>Request approval for {plan.name} Plan ({formatDualCurrency(planPriceUsd)}/month)</>
              )}
            </p>
          </div>
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="text-slate-400 hover:text-white transition-colors disabled:opacity-50"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Plan Change Info */}
          {isPlanChange && (
            <div className={`p-4 rounded-lg border ${
              isUpgrade 
                ? 'bg-blue-500/10 border-blue-500/30' 
                : 'bg-yellow-500/10 border-yellow-500/30'
            }`}>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-300">Current Plan:</span>
                  <span className="text-white font-medium">
                    {currentPlan?.planId === 'starter' ? 'Starter' : 'Growth'} ({formatDualCurrency(currentPlanPriceUsd)}/month)
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-300">New Plan:</span>
                  <span className="text-white font-medium">
                    {plan.name} ({formatDualCurrency(planPriceUsd)}/month)
                  </span>
                </div>
                <div className="border-t border-slate-600 pt-2 mt-2 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-300">New Plan Price:</span>
                    <span className="text-white font-medium">{formatDualCurrency(planPriceUsd)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-300">Switching Fee:</span>
                    <span className="text-white font-medium">{formatCurrency(switchingFeeUsd, 'USD')} (PKR {switchingFeePkr})</span>
                  </div>
                  <div className="flex justify-between text-sm font-semibold pt-2 border-t border-slate-600">
                    <span className={isUpgrade ? 'text-blue-400' : 'text-yellow-400'}>
                      Total Amount to Pay:
                    </span>
                    <span className={`font-bold text-lg ${
                      isUpgrade ? 'text-blue-400' : 'text-yellow-400'
                    }`}>
                      {formatCurrency(amountToPayUsd, 'USD')} (PKR {amountToPayPkr.toLocaleString()})
                    </span>
                  </div>
                  {isUpgrade && (
                    <p className="text-xs text-blue-400/80 mt-1">
                      You will pay the full new plan price ({formatDualCurrency(planPriceUsd)}) plus switching fee ({formatCurrency(switchingFeeUsd, 'USD')} / PKR {switchingFeePkr}).
                    </p>
                  )}
                  {isDowngrade && (
                    <p className="text-xs text-yellow-400/80 mt-1">
                      You will pay the new plan price plus switching fee. Contact support for credit/refund details.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Payment Account Details */}
          <div className="p-4 rounded-lg border bg-green-500/10 border-green-500/30">
            <h3 className="text-sm font-semibold text-green-400 mb-3 flex items-center gap-2">
              💳 Payment Account Details
            </h3>
            
            {/* Tabs */}
            <div className="flex gap-2 mb-4 border-b border-slate-700">
              <button
                type="button"
                onClick={() => setActivePaymentTab('jazzcash')}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  activePaymentTab === 'jazzcash'
                    ? 'text-green-400 border-b-2 border-green-400'
                    : 'text-slate-400 hover:text-slate-300'
                }`}
              >
                JazzCash
              </button>
              <button
                type="button"
                onClick={() => setActivePaymentTab('easypaisa')}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  activePaymentTab === 'easypaisa'
                    ? 'text-green-400 border-b-2 border-green-400'
                    : 'text-slate-400 hover:text-slate-300'
                }`}
              >
                EasyPaisa
              </button>
              <button
                type="button"
                onClick={() => setActivePaymentTab('bank')}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  activePaymentTab === 'bank'
                    ? 'text-green-400 border-b-2 border-green-400'
                    : 'text-slate-400 hover:text-slate-300'
                }`}
              >
                Bank Transfer
              </button>
            </div>

            {/* Tab Content */}
            <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700 min-h-[100px]">
              {activePaymentTab === 'jazzcash' && (
                <div className="space-y-2 text-sm">
                  <div className="font-medium text-slate-200 mb-2">JazzCash Payment Details</div>
                  <div className="text-slate-400">
                    <div className="mb-2">Account Number:</div>
                    <div className="text-white font-mono text-lg bg-slate-800 px-3 py-2 rounded border border-slate-600">
                      03228478857
                    </div>
                  </div>
                  <div className="text-slate-400">
                    <div className="mb-2">Account Name:</div>
                    <div className="text-white font-mono text-lg bg-slate-800 px-3 py-2 rounded border border-slate-600">
                      Hassan Rashid
                    </div>
                  </div>
                  <div className="text-slate-400 mt-3">
                    <div className="text-xs">Instructions:</div>
                    <ul className="list-disc list-inside text-xs text-slate-300 mt-1 space-y-1">
                      <li>Send payment to the JazzCash account number above</li>
                      <li>Include your email in the payment description</li>
                      <li>Upload the payment receipt after completing the transaction</li>
                    </ul>
                  </div>
                </div>
              )}

              {activePaymentTab === 'easypaisa' && (
                <div className="space-y-2 text-sm">
                  <div className="font-medium text-slate-200 mb-2">EasyPaisa Payment Details</div>
                    <div className="text-slate-400">
                      <div className="mb-2">Account Number:</div>
                      <div className="text-white font-mono text-lg bg-slate-800 px-3 py-2 rounded border border-slate-600">
                        03349878525
                      </div>
                    </div>
                  <div className="text-slate-400">
                    <div className="mb-2">Account Name:</div>
                    <div className="text-white font-mono text-lg bg-slate-800 px-3 py-2 rounded border border-slate-600">
                      Hassan Rashid
                    </div>
                  </div>
                  <div className="text-slate-400 mt-3">
                    <div className="text-xs">Instructions:</div>
                    <ul className="list-disc list-inside text-xs text-slate-300 mt-1 space-y-1">
                      <li>Send payment to the EasyPaisa account number above</li>
                      <li>Include your email in the payment description</li>
                      <li>Upload the payment receipt after completing the transaction</li>
                    </ul>
                  </div>
                </div>
              )}

              {activePaymentTab === 'bank' && (
                <div className="space-y-2 text-sm">
                  <div className="font-medium text-slate-200 mb-2">Bank Transfer Details</div>
                  <div className="space-y-3 text-slate-400">
                    <div>
                      <div className="mb-2 text-xs">Account Number:</div>
                      <div className="text-white font-mono text-lg bg-slate-800 px-3 py-2 rounded border border-slate-600">
                        02400109667019
                      </div>
                    </div>
                    <div>
                      <div className="mb-2 text-xs">Bank Name:</div>
                      <div className="text-white bg-slate-800 px-3 py-2 rounded border border-slate-600">
                        Meezan Bank
                      </div>
                    </div>
                    <div>
                      <div className="mb-2 text-xs">Account Name:</div>
                      <div className="text-white bg-slate-800 px-3 py-2 rounded border border-slate-600">
                      Hassan Rashid
                      </div>
                    </div>
                  </div>
                  <div className="text-slate-400 mt-3">
                    <div className="text-xs">Instructions:</div>
                    <ul className="list-disc list-inside text-xs text-slate-300 mt-1 space-y-1">
                      <li>Transfer the payment amount to the bank account details above</li>
                      <li>Include your email in the transfer description/notes</li>
                      <li>Upload the bank transfer receipt after completing the transaction</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>

            <p className="text-xs text-green-400/80 mt-3">
              ⓘ Please send payment using your preferred method above and include your email in the payment description/notes.
            </p>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Amount {isUpgrade ? 'Paid' : isDowngrade ? 'Refund Expected' : 'Paid'} (PKR) 
              <span className="text-slate-500">
                {isUpgrade ? ' *' : isDowngrade ? ' (Optional)' : ' *'}
              </span>
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={
                isPlanChange
                  ? `Expected: PKR ${amountToPayPkr.toLocaleString()} (${formatCurrency(amountToPayUsd, 'USD')})`
                  : `Expected: PKR ${planPricePkr.toLocaleString()} (${formatCurrency(planPriceUsd, 'USD')})`
              }
              min="0"
              step="0.01"
              className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              required={isUpgrade || isNewSubscription}
              disabled={isDowngrade}
            />
            <p className="text-xs text-slate-500 mt-1">
              {isPlanChange
                ? `Total: ${formatDualCurrency(planPriceUsd)} (new plan) + ${formatCurrency(switchingFeeUsd, 'USD')} (PKR ${switchingFeePkr}) (switching fee) = ${formatCurrency(amountToPayUsd, 'USD')} (PKR ${amountToPayPkr.toLocaleString()})`
                : `Expected amount: ${formatDualCurrency(planPriceUsd)}`
              }
            </p>
          </div>

          {/* Receipt Upload */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Payment Receipt {isUpgrade || isNewSubscription ? '*' : '(Optional)'} (Image or PDF)
            </label>
            <div className="border-2 border-dashed border-slate-600 rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
              <input
                type="file"
                id="receipt-upload"
                accept="image/*,.pdf"
                onChange={handleFileChange}
                className="hidden"
                required
              />
              <label
                htmlFor="receipt-upload"
                className="cursor-pointer flex flex-col items-center"
              >
                <Upload className="w-8 h-8 text-slate-400 mb-2" />
                <span className="text-sm text-slate-300 mb-1">
                  Click to upload receipt
                </span>
                <span className="text-xs text-slate-500">
                  JPG, PNG, or PDF (Max 10MB)
                </span>
              </label>
            </div>
            {receiptPreview && (
              <div className="mt-4">
                <img
                  src={receiptPreview}
                  alt="Receipt preview"
                  className="max-w-full max-h-64 rounded-lg border border-slate-600"
                />
              </div>
            )}
            {receiptFile && !receiptPreview && (
              <div className="mt-4 p-3 bg-slate-700/50 rounded-lg">
                <p className="text-sm text-slate-300">
                  📄 {receiptFile.name} ({(receiptFile.size / 1024).toFixed(2)} KB)
                </p>
              </div>
            )}
          </div>

          {/* Additional Notes */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Additional Notes (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional information about your payment..."
              rows={3}
              className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* Info Message */}
          <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
            <p className="text-sm text-blue-400">
              ⓘ Your {isPlanChange ? 'plan change' : 'subscription'} request will be sent to super admin for approval. 
              {isUpgrade && ' Please pay the upgrade amount and upload receipt.'}
              {isDowngrade && ' Your downgrade will be processed and you will receive credit/refund.'}
              You'll be notified once it's reviewed.
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3 pt-4">
            <button
              type="button"
              onClick={() => {
                onClose();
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
              disabled={isSubmitting}
              className="w-full px-4 py-3 bg-slate-700 text-white rounded-lg font-semibold hover:bg-slate-600 transition-colors disabled:opacity-50"
            >
              View Plans
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-blue-500/50 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Sending...
                </>
              ) : (
                'Send Request'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}



