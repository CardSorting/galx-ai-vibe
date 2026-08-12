'use client';

import React, { useState } from 'react';
import { 
  X, 
  Lock, 
  CreditCard, 
  Check, 
  Sparkles, 
  ShieldCheck, 
  Zap, 
  ArrowRight,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export interface InlinePaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPlanId?: 'starter' | 'pro' | 'enterprise';
  initialBillingCycle?: 'monthly' | 'annual';
  onSuccess?: () => void;
}

export function InlinePaymentModal({
  isOpen,
  onClose,
  initialPlanId = 'pro',
  initialBillingCycle = 'annual',
  onSuccess,
}: InlinePaymentModalProps) {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>(initialBillingCycle);
  const [selectedPlan, setSelectedPlan] = useState<'starter' | 'pro' | 'enterprise'>(initialPlanId);
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [expiry, setExpiry] = useState('12/28');
  const [cvc, setCvc] = useState('123');
  const [cardHolder, setCardHolder] = useState('Vibecoder Creator');

  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const getPrice = () => {
    if (selectedPlan === 'pro') return billingCycle === 'annual' ? 15 : 19;
    if (selectedPlan === 'enterprise') return billingCycle === 'annual' ? 99 : 129;
    return 0;
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: selectedPlan,
          billingCycle,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to process payment');
      }

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        if (onSuccess) onSuccess();
        onClose();
        window.location.reload();
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Payment processing failed');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#0d1017] border border-slate-800 rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden text-slate-100">
        {/* Ambient Glow */}
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>CENTRALIZED PAYMENT FLOW</span>
          </span>
          <h2 className="text-2xl font-black tracking-tight text-slate-100">
            {success ? 'Subscription Activated!' : 'Upgrade to Pro Builder'}
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Unlock 500 monthly builds, custom domains, live database persistence, and clean ZIP exports.
          </p>
        </div>

        {success ? (
          <div className="p-8 text-center space-y-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl animate-in zoom-in-95">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
            <h3 className="text-lg font-bold text-slate-100">Payment Processed Successfully</h3>
            <p className="text-xs text-slate-300">Your account entitlements have been upgraded instantly.</p>
          </div>
        ) : (
          <form onSubmit={handleCheckout} className="space-y-6">
            {/* Billing Cycle Selector */}
            <div className="flex items-center justify-between p-1.5 bg-slate-950 border border-slate-800 rounded-2xl">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                  billingCycle === 'monthly'
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Monthly ($19/mo)
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('annual')}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                  billingCycle === 'annual'
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>Annual ($15/mo)</span>
                <span className="px-1.5 py-0.5 text-[9px] font-mono font-extrabold rounded bg-slate-950 text-amber-400">
                  SAVE 20%
                </span>
              </button>
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-center gap-2 text-rose-300 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Inline Payment Form Fields */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Cardholder Name</label>
                <input
                  type="text"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-amber-500/60 rounded-xl text-xs text-slate-200 focus:outline-none transition-all font-medium"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  <span>Card Number</span>
                  <span className="text-amber-400 font-mono text-[10px]">TEST MODE ENABLED</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-amber-500/60 rounded-xl text-xs text-slate-200 focus:outline-none transition-all font-mono"
                    required
                  />
                  <CreditCard className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Expires</label>
                  <input
                    type="text"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-amber-500/60 rounded-xl text-xs text-slate-200 focus:outline-none transition-all font-mono"
                    placeholder="MM/YY"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">CVC / CWW</label>
                  <input
                    type="text"
                    value={cvc}
                    onChange={(e) => setCvc(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-amber-500/60 rounded-xl text-xs text-slate-200 focus:outline-none transition-all font-mono"
                    placeholder="123"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Order Summary Footer */}
            <div className="p-4 bg-slate-950/90 border border-slate-800 rounded-2xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Pro Builder ({billingCycle})</span>
                <span className="text-slate-100 font-mono font-bold">${getPrice()} / mo</span>
              </div>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800/80">
                <span className="text-slate-200 font-bold">Total Due Today</span>
                <span className="text-amber-400 font-mono font-black text-sm">
                  ${billingCycle === 'annual' ? getPrice() * 12 : getPrice()}
                </span>
              </div>
            </div>

            {/* Security Assurance & Submit CTA */}
            <div className="space-y-3 pt-2">
              <button
                type="submit"
                disabled={processing}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow-xl shadow-amber-500/25 transition-all flex items-center justify-center gap-2"
              >
                {processing ? (
                  <span>Processing Payment...</span>
                ) : (
                  <>
                    <span>Confirm & Activate Pro Builder</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-2 text-[10px] text-slate-400 font-mono">
                <Lock className="w-3 h-3 text-emerald-400" />
                <span>256-bit SSL Cryptographic Encryption • Stripe Payment Rails</span>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
