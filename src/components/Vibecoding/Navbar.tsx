'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';
import { UserMenu } from '@/components/auth/UserMenu';
import { useAuth } from '@/components/auth/AuthProvider';

export function Navbar() {
  const pathname = usePathname();
  const { user, profile } = useAuth();

  const currentUsername = profile?.username || user?.user_metadata?.username || user?.email?.split('@')[0];

  // Hide navigation header completely on studio/chat layout pages
  if (pathname?.startsWith('/studio')) {
    return null;
  }

  const profileUrl = currentUsername ? LumiUrlSchema.getUserProfileUrl(currentUsername) : LumiUrlSchema.getLoginUrl();

  const navLinks = [
    { href: '/', label: 'Home', icon: '🏠' },
    { href: LumiUrlSchema.getCreateAppUrl(), label: 'New App', icon: '✨' },
    { href: '/explore', label: 'Explore', icon: '🚀' },
    { href: LumiUrlSchema.getAccountUrl('overview'), label: 'Dashboard', icon: '⚙️' },
    { href: profileUrl, label: 'My Profile', icon: '👤' },
  ];

  return (
    <header className="w-full bg-[#08090c]/85 backdrop-blur-xl border-b border-slate-800/80 sticky top-0 z-40 px-4 sm:px-8 py-3 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-500 to-sky-500 flex items-center justify-center text-slate-950 font-black text-sm shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
              ⚡
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-black text-slate-100 tracking-tight group-hover:text-amber-400 transition-colors font-mono">
                galx.ai
              </span>
              <span className="text-[9px] font-bold text-amber-500 uppercase tracking-widest -mt-1">Vibecoding Studio</span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href === '/account' && pathname?.startsWith('/account')) ||
                (link.href !== '/' && link.href.startsWith('/u/') && pathname?.startsWith('/u/'));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    isActive
                      ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30 shadow-md shadow-amber-500/5'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <span>{link.icon}</span>
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right Section: User Profile & Account Switcher Dropdown */}
        <div className="flex items-center gap-3">
          <Link
            href={LumiUrlSchema.getCreateAppUrl()}
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-extrabold text-xs shadow-md shadow-amber-500/20 hover:brightness-110 transition-all"
          >
            <span>+</span>
            <span>Create App</span>
          </Link>

          {/* Supabase Auth & User Dropdown */}
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
