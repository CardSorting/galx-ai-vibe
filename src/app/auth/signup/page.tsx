'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/components/auth/AuthProvider';
import { createClient } from '@/lib/supabase/client';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';
import { Shield, Mail, Lock, UserPlus, Sparkles, AlertCircle, User, AtSign, Eye, EyeOff, CheckCircle2, LogIn, KeyRound } from 'lucide-react';

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = LumiUrlSchema.sanitizeRedirectUrl(searchParams?.get('redirect'), '/account');

  const { isConfigured, signInWithOAuth } = useAuth();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = LumiUrlSchema.normalizeUsername(username);

    const usernameCheck = LumiUrlSchema.validateUsername(cleanUsername);
    if (!usernameCheck.valid) {
      setErrorMsg(usernameCheck.error || 'Invalid username format.');
      return;
    }

    if (!cleanEmail || password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    if (!isConfigured) {
      setErrorMsg(
        'Supabase credentials missing in .env.local. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable registration.'
      );
      return;
    }

    setLoading(true);
    const supabase = createClient();

    try {
      const { error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            username: cleanUsername,
            full_name: displayName.trim() || cleanUsername,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?redirect=${encodeURIComponent(redirectPath)}`,
        },
      });

      if (error) throw error;

      setSuccessMsg(
        'Account created successfully! Check your email to confirm, or sign in now.'
      );
      setTimeout(() => {
        router.push(redirectPath);
      }, 2500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (provider: 'github' | 'google') => {
    setErrorMsg(null);
    if (!isConfigured) {
      setErrorMsg('Supabase is not configured yet. Add API keys to .env.local.');
      return;
    }
    const { error } = await signInWithOAuth(provider);
    if (error) {
      setErrorMsg(error.message);
    }
  };

  return (
    <div className="w-full max-w-md bg-[#0d1017]/90 border border-slate-800/90 rounded-3xl p-6 sm:p-10 shadow-2xl shadow-amber-500/10 backdrop-blur-xl relative overflow-hidden">
      {/* Glow */}
      <div className="absolute -top-24 -left-24 w-56 h-56 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-56 h-56 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Inline Auth Navigation Bar */}
      <div className="flex items-center justify-between p-1 bg-slate-900/90 border border-slate-800 rounded-2xl mb-8">
        <Link
          href={LumiUrlSchema.getLoginUrl(redirectPath)}
          className="flex-1 py-2 text-center text-xs font-bold text-slate-400 hover:text-slate-200 transition-all flex items-center justify-center gap-1.5"
        >
          <LogIn className="w-3.5 h-3.5" />
          <span>Sign In</span>
        </Link>
        <Link
          href={LumiUrlSchema.getSignupUrl(redirectPath)}
          className="flex-1 py-2 text-center text-xs font-extrabold rounded-xl bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 transition-all flex items-center justify-center gap-1.5"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Sign Up</span>
        </Link>
        <Link
          href={LumiUrlSchema.getForgotPasswordUrl()}
          className="flex-1 py-2 text-center text-xs font-bold text-slate-400 hover:text-slate-200 transition-all flex items-center justify-center gap-1.5"
        >
          <KeyRound className="w-3.5 h-3.5" />
          <span>Reset</span>
        </Link>
      </div>

      {/* Header */}
      <div className="flex items-center gap-3.5 mb-8">
        <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-amber-400">
          <UserPlus className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-slate-100 tracking-tight flex items-center gap-2">
            <span>Create Account</span>
            <Sparkles className="w-4 h-4 text-amber-400" />
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Join GALX-AI and start building full-stack web apps
          </p>
        </div>
      </div>

      {!isConfigured && (
        <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-200 leading-relaxed">
            <strong className="block text-amber-300 font-semibold mb-0.5">Supabase Config Missing</strong>
            Set <code className="bg-black/40 px-1 py-0.5 rounded font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and <code className="bg-black/40 px-1 py-0.5 rounded font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in <code className="bg-black/40 px-1 py-0.5 rounded font-mono">.env.local</code> to activate registration.
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="mb-6 p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-xs font-medium text-rose-300 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-6 p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-xs font-medium text-emerald-300 flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* OAuth Button */}
      <div className="space-y-3 mb-6">
        <button
          onClick={() => handleOAuth('github')}
          className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-slate-900/90 border border-slate-700/80 hover:border-amber-500/40 hover:bg-slate-800/90 rounded-2xl text-xs font-bold text-slate-200 transition-all shadow-md group"
        >
          <svg className="w-4 h-4 fill-current group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
          </svg>
          <span>Sign up with GitHub</span>
        </button>
      </div>

      {/* Divider */}
      <div className="relative flex items-center justify-center mb-6">
        <div className="border-t border-slate-800 w-full" />
        <span className="bg-[#0d1017] px-3 text-[11px] font-bold text-slate-500 uppercase tracking-widest absolute">
          or sign up with email
        </span>
      </div>

      {/* Form */}
      <form onSubmit={handleSignUp} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Username (Vanity Handle)</label>
          <div className="relative">
            <AtSign className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="alex_dev"
              className="w-full bg-slate-950/80 border border-slate-800 focus:border-amber-500 rounded-2xl pl-10 pr-3.5 py-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none transition-all font-mono"
              required
            />
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-mono">
            Your apps will be published at galx.ai/@{username || 'username'}
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Display Name</label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Alex Chen"
              className="w-full bg-slate-950/80 border border-slate-800 focus:border-amber-500 rounded-2xl pl-10 pr-3.5 py-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none transition-all"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@example.com"
              className="w-full bg-slate-950/80 border border-slate-800 focus:border-amber-500 rounded-2xl pl-10 pr-3.5 py-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none transition-all"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-950/80 border border-slate-800 focus:border-amber-500 rounded-2xl pl-10 pr-10 py-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none transition-all"
              required
              minLength={6}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-3.5 text-slate-500 hover:text-slate-300 transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Minimum 6 characters</p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-extrabold rounded-2xl text-xs tracking-wide shadow-xl shadow-amber-500/20 disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-2"
        >
          {loading ? (
            <span className="animate-pulse">Creating Account...</span>
          ) : (
            <>
              <UserPlus className="w-4 h-4" />
              <span>Create Free Account</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}

export default function NativeSignupPage() {
  return (
    <div className="min-h-screen bg-[#08090C] text-slate-100 flex items-center justify-center p-4 sm:p-8 relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f29370f_1px,transparent_1px),linear-gradient(to_bottom,#1f29370f_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      <Suspense fallback={<div className="w-full max-w-md h-[450px] bg-[#0d1017] rounded-3xl animate-pulse" />}>
        <SignupForm />
      </Suspense>
    </div>
  );
}
