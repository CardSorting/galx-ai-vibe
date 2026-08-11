'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from './AuthProvider';
import { AuthModal } from './AuthModal';
import Link from 'next/link';
import { User, LogOut, Settings, LayoutDashboard, Shield, ChevronDown, Sparkles } from 'lucide-react';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

export function UserMenu() {
  const { user, profile, isConfigured, signOut, isLoading } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    setIsDropdownOpen(false);
  };

  if (isLoading) {
    return <div className="w-8 h-8 rounded-full bg-slate-800 animate-pulse" />;
  }

  // Display user session if authenticated
  if (user) {
    const displayName = profile?.display_name || user.user_metadata?.username || user.email?.split('@')[0] || 'Vibecoder';
    const username = profile?.username || user.user_metadata?.username || user.email?.split('@')[0] || 'user';
    const avatarUrl = profile?.avatar_url || user.user_metadata?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80';

    return (
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="flex items-center gap-2.5 p-1.5 pr-3 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/40 hover:bg-slate-800/80 transition-all text-slate-200"
        >
          <img
            src={avatarUrl}
            alt={displayName}
            className="w-7 h-7 rounded-xl object-cover border border-amber-500/30"
          />
          <div className="text-left hidden sm:block">
            <div className="text-xs font-bold text-slate-100 leading-none">{displayName}</div>
            <div className="text-[10px] text-amber-400 font-mono leading-none mt-0.5">@{username}</div>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
        </button>

        {/* Dropdown Menu */}
        {isDropdownOpen && (
          <div className="absolute right-0 mt-2 w-56 bg-[#0d1017] border border-slate-800 rounded-2xl p-2 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150 text-slate-200">
            <div className="px-3 py-2 border-b border-slate-800/80 mb-1">
              <p className="text-xs font-bold text-slate-100">{displayName}</p>
              <p className="text-[11px] text-slate-400 font-mono font-medium truncate">{user.email}</p>
            </div>

            <Link
              href={LumiUrlSchema.getUserProfileUrl(username)}
              onClick={() => setIsDropdownOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-amber-400 hover:bg-slate-800/80 transition-colors"
            >
              <User className="w-4 h-4" />
              <span>Public Profile</span>
            </Link>

            <Link
              href={LumiUrlSchema.getAccountUrl('overview')}
              onClick={() => setIsDropdownOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-amber-400 hover:bg-slate-800/80 transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard Overview</span>
            </Link>

            <Link
              href={LumiUrlSchema.getAccountProfileUrl()}
              onClick={() => setIsDropdownOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-amber-400 hover:bg-slate-800/80 transition-colors"
            >
              <Settings className="w-4 h-4" />
              <span>Profile Settings</span>
            </Link>

            <Link
              href={LumiUrlSchema.getAccountAppsUrl()}
              onClick={() => setIsDropdownOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-amber-400 hover:bg-slate-800/80 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>My Apps</span>
            </Link>

            <Link
              href={LumiUrlSchema.getAccountSecurityUrl()}
              onClick={() => setIsDropdownOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-amber-400 hover:bg-slate-800/80 transition-colors"
            >
              <Shield className="w-4 h-4" />
              <span>Security</span>
            </Link>

            <div className="my-1 border-t border-slate-800/80" />

            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  // Not logged in -> Show Sign In / Sign Up triggers linking to native inline pages
  return (
    <div className="flex items-center gap-2">
      <Link
        href={LumiUrlSchema.getLoginUrl()}
        className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-300 hover:text-slate-100 hover:bg-slate-800/80 transition-all"
      >
        Sign In
      </Link>
      <Link
        href={LumiUrlSchema.getSignupUrl()}
        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold text-slate-950 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 shadow-md shadow-amber-500/20 transition-all"
      >
        <Sparkles className="w-3.5 h-3.5" />
        <span>Sign Up</span>
      </Link>
    </div>
  );
}
