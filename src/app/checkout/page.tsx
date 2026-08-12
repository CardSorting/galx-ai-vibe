'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/AuthProvider';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';
import Link from 'next/link';
import { 
  Sparkles, 
  Lock, 
  Check, 
  CreditCard, 
  ArrowLeft, 
  ArrowRight, 
  ShieldCheck, 
  Zap, 
  CheckCircle2, 
  AlertCircle,
  Building2,
  Rocket,
  ChevronDown,
  HelpCircle,
  Star,
  Clock,
  ThumbsUp,
  Shield,
  Award
} from 'lucide-react';

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user: authUser, isLoading } = useAuth();

  const planParam = searchParams.get('plan') || 'pro';
  const cycleParam = searchParams.get('cycle') || 'annual';

  const [selectedPlan, setSelectedPlan] = useState<'starter' | 'pro' | 'enterprise'>(
    (planParam as any) || 'pro'
  );
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>(
    (cycleParam as any) || 'annual'
  );

  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');

  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    if (planParam && ['starter', 'pro', 'enterprise'].includes(planParam)) {
      setSelectedPlan(planParam as any);
    }
    if (cycleParam && ['monthly', 'annual'].includes(cycleParam)) {
      setBillingCycle(cycleParam as any);
    }
  }, [planParam, cycleParam]);

  // Live formatting helpers for production inputs
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 16);
    const formatted = raw.replace(/(\d{4})/g, '$1 ').trim();
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (raw.length >= 3) {
      setExpiry(`${raw.slice(0, 2)}/${raw.slice(2)}`);
    } else {
      setExpiry(raw);
    }
  };

  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 4);
    setCvc(raw);
  };

  const detectCardBrand = () => {
    const clean = cardNumber.replace(/\s/g, '');
    if (clean.startsWith('4')) return 'VISA';
    if (/^5[1-5]/.test(clean) || /^2[2-7]/.test(clean)) return 'MASTERCARD';
    if (/^3[47]/.test(clean)) return 'AMEX';
    return 'CARD';
  };

  const getMonthlyPrice = () => {
    if (selectedPlan === 'pro') return billingCycle === 'annual' ? 15 : 19;
    if (selectedPlan === 'enterprise') return billingCycle === 'annual' ? 99 : 129;
    return 0;
  };

  const getTotalDue = () => {
    const monthly = getMonthlyPrice();
    return billingCycle === 'annual' ? monthly * 12 : monthly;
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!authUser) {
      const checkoutRedirect = `/checkout?plan=${selectedPlan}&cycle=${billingCycle}`;
      router.push(LumiUrlSchema.getSignupUrl(checkoutRedirect));
      return;
    }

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
        router.push('/account?payment=success');
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Payment processing failed');
    } finally {
      setProcessing(false);
    }
  };

  const faqs = [
    {
      q: 'Can I cancel my subscription anytime?',
      a: 'Yes, absolutely. You can cancel your subscription with 1-click in your account dashboard at any time. There are no contracts or cancellation fees.',
    },
    {
      q: 'Do I need backend or coding knowledge to build apps?',
      a: 'Zero coding experience is required! GALX AI automatically sets up your Supabase database, handles authentication, and deploys your application instantly.',
    },
    {
      q: 'What happens immediately after I subscribe?',
      a: 'Your account build credit limit is instantly upgraded to 500 builds/month, custom domain hosting is unlocked, and priority AST compilation is enabled right away.',
    },
    {
      q: 'Is my payment information safe?',
      a: 'All payment data is encrypted using 256-bit SSL cryptography and processed securely through Stripe PCI-DSS Level 1 infrastructure.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 py-10 px-4 sm:px-6 lg:px-8 relative overflow-hidden font-sans">
      {/* Glow Ambient */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-amber-500/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-6xl mx-auto space-y-8 relative z-10">
        {/* Header & Visual Stepper */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
          <div className="space-y-1">
            <Link
              href="/#pricing"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-amber-400 transition-colors mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Pricing</span>
            </Link>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-100">
              Complete Your Pro Subscription
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Simple, transparent pricing with instant plan activation.
            </p>
          </div>

          {/* Stepper Pipeline */}
          <div className="flex items-center gap-2 sm:gap-4 bg-slate-950/80 border border-slate-800 px-4 py-2.5 rounded-2xl">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400">
              <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center text-[10px] font-black">1</span>
              <span>Plan</span>
            </div>
            <span className="text-slate-700">/</span>
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400">
              <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center text-[10px] font-black">2</span>
              <span>Checkout</span>
            </div>
            <span className="text-slate-700">/</span>
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
              <span className="w-5 h-5 rounded-full bg-slate-900 border border-slate-800 text-slate-500 flex items-center justify-center text-[10px]">3</span>
              <span>Activation</span>
            </div>
          </div>
        </div>

        {/* Auth Notice if Logged Out */}
        {!authUser && !isLoading && (
          <div className="p-5 bg-slate-900/90 border border-amber-500/40 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-slate-100">Sign in to complete your upgrade</h3>
                <p className="text-xs text-slate-400">
                  You'll be able to link your Pro Builder plan to your existing account.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href={LumiUrlSchema.getSignupUrl(`/checkout?plan=${selectedPlan}&cycle=${billingCycle}`)}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-lg transition-all"
              >
                Sign Up
              </Link>
              <Link
                href={LumiUrlSchema.getLoginUrl(`/checkout?plan=${selectedPlan}&cycle=${billingCycle}`)}
                className="px-4 py-2 bg-slate-800 border border-slate-700 text-slate-200 font-bold rounded-xl text-xs hover:bg-slate-700 transition-all"
              >
                Sign In
              </Link>
            </div>
          </div>
        )}

        {success ? (
          <div className="p-12 text-center space-y-4 bg-emerald-500/10 border border-emerald-500/30 rounded-3xl max-w-lg mx-auto shadow-2xl animate-in zoom-in-95">
            <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto" />
            <h2 className="text-2xl font-black text-slate-100">Subscription Activated!</h2>
            <p className="text-xs text-slate-300">
              Your account has been upgraded to <strong>{selectedPlan.toUpperCase()}</strong>. Redirecting to your dashboard...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Plan Configuration & Form */}
            <div className="lg:col-span-7 space-y-6">
              {/* Step 1: Billing Cycle */}
              <div className="bg-[#0d1017] border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-mono font-extrabold uppercase tracking-wider text-amber-400">
                    Step 1: Choose Billing Cycle
                  </h3>
                  {billingCycle === 'annual' && (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-bold">
                      🔥 Save $48 / Year
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setBillingCycle('monthly')}
                    className={`p-4 rounded-2xl border text-left transition-all ${
                      billingCycle === 'monthly'
                        ? 'bg-amber-500/10 border-amber-500 text-slate-100 shadow-lg'
                        : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-bold">Monthly Billing</div>
                    <div className="text-xl font-black text-slate-100 mt-1">$19 <span className="text-xs text-slate-400 font-normal">/ mo</span></div>
                    <div className="text-[10px] text-slate-400 mt-1">Flexible month-to-month</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBillingCycle('annual')}
                    className={`p-4 rounded-2xl border text-left relative transition-all ${
                      billingCycle === 'annual'
                        ? 'bg-amber-500/10 border-amber-500 text-slate-100 shadow-lg'
                        : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <span className="absolute top-3 right-3 px-2 py-0.5 text-[9px] font-mono font-extrabold rounded bg-amber-500 text-slate-950">
                      SAVE 20%
                    </span>
                    <div className="text-xs font-bold">Annual Billing</div>
                    <div className="text-xl font-black text-slate-100 mt-1">$15 <span className="text-xs text-slate-400 font-normal">/ mo</span></div>
                    <div className="text-[10px] text-amber-300 font-mono mt-1">Billed $180 / year</div>
                  </button>
                </div>
              </div>

              {/* Step 2: Production Payment Details */}
              <div className="bg-[#0d1017] border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl relative">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-mono font-extrabold uppercase tracking-wider text-amber-400">
                    Step 2: Enter Payment Details
                  </h3>
                  <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-mono">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>PCI-DSS Level 1 Compliant</span>
                  </div>
                </div>

                <form onSubmit={handleCheckout} className="space-y-5">
                  {errorMsg && (
                    <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-center gap-2 text-rose-300 text-xs">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Cardholder Name</label>
                    <input
                      type="text"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-amber-500/60 rounded-xl text-xs text-slate-200 focus:outline-none transition-all font-medium placeholder-slate-600"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                      <span>Card Number</span>
                      <span className="text-amber-400 font-mono text-[10px]">{detectCardBrand()}</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        placeholder="•••• •••• •••• ••••"
                        className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 focus:border-amber-500/60 rounded-xl text-xs text-slate-200 focus:outline-none transition-all font-mono placeholder-slate-600"
                        required
                      />
                      <CreditCard className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Expires</label>
                      <input
                        type="text"
                        value={expiry}
                        onChange={handleExpiryChange}
                        placeholder="MM/YY"
                        className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-amber-500/60 rounded-xl text-xs text-slate-200 focus:outline-none transition-all font-mono placeholder-slate-600"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">CVC Code</label>
                      <input
                        type="text"
                        value={cvc}
                        onChange={handleCvcChange}
                        placeholder="123"
                        className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-amber-500/60 rounded-xl text-xs text-slate-200 focus:outline-none transition-all font-mono placeholder-slate-600"
                        required
                      />
                    </div>
                  </div>

                  {/* Submit CTA */}
                  <button
                    type="submit"
                    disabled={processing}
                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow-xl shadow-amber-500/25 transition-all flex items-center justify-center gap-2 mt-2"
                  >
                    {processing ? (
                      <span>Processing Payment...</span>
                    ) : (
                      <>
                        <span>Confirm & Upgrade (${getTotalDue()} Total)</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Guarantees Grid for Non-Technical Users */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-1">
                  <div className="flex items-center gap-2 text-amber-400 font-bold text-xs">
                    <Clock className="w-4 h-4" />
                    <span>Instant Activation</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-normal">
                    500 monthly builds unlocked immediately.
                  </p>
                </div>

                <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-1">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Cancel Anytime</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-normal">
                    1-click cancellation with zero penalty fees.
                  </p>
                </div>

                <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-1">
                  <div className="flex items-center gap-2 text-sky-400 font-bold text-xs">
                    <ThumbsUp className="w-4 h-4" />
                    <span>Zero Hidden Fees</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-normal">
                    Transparent pricing with no surprise bandwidth bills.
                  </p>
                </div>
              </div>

              {/* FAQ Accordion */}
              <div className="bg-[#0d1017] border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
                <h3 className="text-xs font-mono font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-amber-400" />
                  <span>Frequently Asked Questions</span>
                </h3>

                <div className="divide-y divide-slate-800/80">
                  {faqs.map((faq, idx) => (
                    <div key={idx} className="py-3">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                        className="w-full flex items-center justify-between text-left text-xs font-bold text-slate-200 hover:text-amber-400 transition-colors py-1"
                      >
                        <span>{faq.q}</span>
                        <ChevronDown className={`w-4 h-4 transition-transform ${openFaqIndex === idx ? 'rotate-180 text-amber-400' : 'text-slate-500'}`} />
                      </button>
                      {openFaqIndex === idx && (
                        <p className="text-xs text-slate-400 leading-relaxed pt-2">
                          {faq.a}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Sticky Order Summary Sidebar */}
            <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-8">
              <div className="bg-[#0d1017] border-2 border-amber-500/40 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <span className="text-xs font-mono font-extrabold uppercase tracking-wider text-amber-400">Order Summary</span>
                  <span className="px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[10px] font-mono text-amber-300 font-bold">
                    PRO BUILDER
                  </span>
                </div>

                {/* Plan Highlights */}
                <div className="space-y-3 text-xs text-slate-300">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-100">500 Monthly Build Credits</span>
                    <span className="text-slate-400 font-mono">Included</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-100">Custom Subdomains & SSL (*.galx.app)</span>
                    <span className="text-slate-400 font-mono">Included</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-100">Supabase Live DB Integration</span>
                    <span className="text-slate-400 font-mono">Included</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-100">Standalone ZIP & GitHub Sync</span>
                    <span className="text-slate-400 font-mono">Included</span>
                  </div>
                </div>

                {/* Calculations */}
                <div className="p-4 bg-slate-950/90 border border-slate-800 rounded-2xl space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Base Subscription ({billingCycle})</span>
                    <span className="font-mono">${billingCycle === 'annual' ? '228.00' : '19.00'}</span>
                  </div>
                  {billingCycle === 'annual' && (
                    <div className="flex items-center justify-between text-emerald-400 font-mono">
                      <span>Annual Discount (20% OFF)</span>
                      <span>-$48.00</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Taxes & Processing</span>
                    <span className="font-mono">$0.00</span>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-slate-100 font-bold">
                    <span>Total Due Today</span>
                    <span className="text-xl font-black text-amber-400 font-mono">
                      ${getTotalDue()}.00
                    </span>
                  </div>
                </div>

                {/* Trust Ratings */}
                <div className="p-4 bg-slate-950/50 border border-slate-800/80 rounded-2xl text-center space-y-2">
                  <div className="flex items-center justify-center gap-1 text-amber-400">
                    <Star className="w-4 h-4 fill-amber-400" />
                    <Star className="w-4 h-4 fill-amber-400" />
                    <Star className="w-4 h-4 fill-amber-400" />
                    <Star className="w-4 h-4 fill-amber-400" />
                    <Star className="w-4 h-4 fill-amber-400" />
                  </div>
                  <p className="text-xs text-slate-300 font-medium">
                    "GALX AI transformed how we build full-stack web apps in minutes."
                  </p>
                  <p className="text-[10px] text-slate-500 font-mono">
                    Rated 4.9/5 by 1,200+ developers & creators
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#07090e] text-slate-100 flex items-center justify-center p-8">
          <div className="text-center space-y-3">
            <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-400 font-mono">Loading Checkout Environment...</p>
          </div>
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
