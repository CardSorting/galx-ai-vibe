'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';
import { UserMenu } from '@/components/auth/UserMenu';
import { useAuth } from '@/components/auth/AuthProvider';
import { Menu, X, Plus, LogIn, Sparkles, Home, Compass, Bookmark, Upload, LayoutDashboard, User, Code } from 'lucide-react';

export function Navbar() {
  const pathname = usePathname();
  const { user, profile } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentUsername = profile?.username || user?.user_metadata?.username || user?.email?.split('@')[0];
  const isAdmin = profile?.role === 'admin' || user?.user_metadata?.role === 'admin';

  const profileUrl = currentUsername ? LumiUrlSchema.getUserProfileUrl(currentUsername) : LumiUrlSchema.getLoginUrl();

  const navLinks = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/explore', label: 'Explore', icon: Compass },
    { href: '/bookmarks', label: 'My Bookmarks', icon: Bookmark },
    { href: '/developer', label: 'Developers', icon: Code },
    ...(isAdmin ? [{ href: '/admin/ship', label: 'Ship Portal', icon: Upload }] : []),
    { href: profileUrl, label: 'Profile', icon: User },
  ];

  return (
    <header className="w-full bg-[#08090c]/90 backdrop-blur-xl border-b border-slate-800/80 sticky top-0 z-40 px-4 sm:px-8 py-3 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-500 to-sky-500 flex items-center justify-center text-slate-950 font-black text-sm shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
              ⚡
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-black text-slate-100 tracking-tight group-hover:text-amber-400 transition-colors font-mono">
                galx.ai
              </span>
              <span className="text-[9px] font-extrabold text-amber-500 uppercase tracking-widest -mt-1">Curated Experiments</span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive =
                pathname === link.href ||
                (link.href !== '/' && pathname?.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                    isActive
                      ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30 shadow-md shadow-amber-500/10'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 text-amber-400" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right Action Bar */}
        <div className="flex items-center gap-3">
          {isAdmin ? (
            <Link
              href="/admin/ship"
              className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-slate-950 font-black text-xs shadow-md shadow-amber-500/20 hover:brightness-110 active:scale-95 transition-all"
            >
              <Upload className="w-4 h-4 stroke-[3]" />
              <span>Ship App</span>
            </Link>
          ) : (
            <Link
              href="/explore"
              className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 border border-slate-700/80 text-amber-400 hover:border-amber-500/50 font-bold text-xs shadow-md transition-all"
            >
              <Compass className="w-4 h-4" />
              <span>Browse Showcase</span>
            </Link>
          )}

          {!user && (
            <Link
              href={LumiUrlSchema.getLoginUrl(pathname)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-700 bg-slate-900/90 text-slate-200 hover:text-amber-400 hover:border-amber-500/40 text-xs font-bold transition-all"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </Link>
          )}

          {/* User Menu / Avatar */}
          <UserMenu />

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-100 transition-colors"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Responsive Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-3 pt-3 border-t border-slate-800/80 space-y-1 animate-in slide-in-from-top-2 duration-200">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive =
              pathname === link.href ||
              (link.href !== '/' && pathname?.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`w-full px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-3 transition-all ${
                  isActive
                    ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                    : 'text-slate-300 hover:bg-slate-900 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 text-amber-400" />
                <span>{link.label}</span>
              </Link>
            );
          })}

          <div className="pt-2">
            {isAdmin ? (
              <Link
                href="/admin/ship"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs shadow-md"
              >
                <Upload className="w-4 h-4" />
                <span>Ship New Sandbox App</span>
              </Link>
            ) : (
              <Link
                href="/explore"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-800 text-amber-400 font-bold text-xs shadow-md border border-slate-700"
              >
                <Compass className="w-4 h-4" />
                <span>Explore Showcase</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

