'use client';

import React, { useState } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { createClient } from '@/lib/supabase/client';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';
import { ShieldCheck, KeyRound, AlertCircle, CheckCircle2, Send, Lock, ShieldAlert, Cpu } from 'lucide-react';
import Link from 'next/link';

export default function AccountSecurityPage() {
  const { user, isConfigured } = useAuth();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handlePasswordReset = async () => {
    if (!user?.email) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!isConfigured) {
      setErrorMsg('Supabase is not configured. Add API keys to .env.local.');
      return;
    }

    setLoading(true);
    const supabase = createClient();

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
        redirectTo: `${window.location.origin}${LumiUrlSchema.getResetPasswordUrl()}`,
      });

      if (error) throw error;

      setSuccessMsg(`A password reset link was sent to ${user.email}. Check your inbox!`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to send password reset email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-amber-400" />
          <span>Security & Authentication</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Review active sessions, authentication provider links, and account security posture.
        </p>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-300 text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-300 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: Password & Authentication */}
        <div className="bg-[#0f121c]/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">Password Management</h3>
              <p className="text-xs text-slate-400">Trigger password update link for your account</p>
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Need to update your account password? Send an authenticated reset link directly to your email address: <span className="font-mono text-amber-400 font-semibold">{user?.email || 'demo@galx.ai'}</span>.
          </p>

          <button
            onClick={handlePasswordReset}
            disabled={loading}
            className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-xl text-xs shadow-lg shadow-amber-500/20 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="animate-pulse">Dispatching Link...</span>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Send Password Reset Email</span>
              </>
            )}
          </button>
        </div>

        {/* Card 2: Active Identity & OAuth */}
        <div className="bg-[#0f121c]/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-sky-500/10 border border-sky-500/30 rounded-xl text-sky-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">Active Identity Session</h3>
              <p className="text-xs text-slate-400">Supabase Zero-Trust Session Overview</p>
            </div>
          </div>

          <div className="space-y-2 text-xs font-mono bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-slate-300">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Authenticated UID:</span>
              <span className="text-slate-200 truncate max-w-[180px]">{user?.id || 'demo-session-id'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Auth Provider:</span>
              <span className="text-sky-400 font-bold uppercase">{user?.app_metadata?.provider || 'Email/Password'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Session Status:</span>
              <span className="text-emerald-400 font-bold">ACTIVE (RLS Enforced)</span>
            </div>
          </div>

          <div className="pt-2 text-xs text-slate-400 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Row Level Security (RLS) policies isolate your data.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
