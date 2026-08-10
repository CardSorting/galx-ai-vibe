'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { userOwnershipService, UserProfile } from '@/lib/lumi/user-ownership';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

export function Navbar() {
  const pathname = usePathname();
  const [activeUser, setActiveUser] = useState<UserProfile>(userOwnershipService.getActiveUser());
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    setActiveUser(userOwnershipService.getActiveUser());
    setAllUsers(userOwnershipService.getAllUsers());
  }, [pathname]);

  // Hide navigation header completely on studio/chat layout pages
  if (pathname?.startsWith('/studio')) {
    return null;
  }

  const handleUserSwitch = (username: string) => {
    userOwnershipService.setActiveUser(username);
    setActiveUser(userOwnershipService.getActiveUser());
    setIsDropdownOpen(false);
    window.location.reload();
  };

  const navLinks = [
    { href: '/', label: 'Home', icon: '🏠' },
    { href: LumiUrlSchema.getCreateAppUrl(), label: 'New App', icon: '✨' },
    { href: '/explore', label: 'Explore', icon: '🚀' },
    { href: '/account', label: 'Dashboard', icon: '⚙️' },
    { href: LumiUrlSchema.getUserProfileUrl(activeUser.username), label: 'My Profile', icon: '👤' },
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
              const isActive = pathname === link.href || (link.href !== '/' && link.href.startsWith('/u/') && pathname.startsWith('/u/'));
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

          <div className="relative">
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-2.5 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 p-1.5 pr-3 rounded-2xl transition-all shadow-lg shadow-black/40"
          >
            <img
              src={activeUser.avatarUrl}
              alt={activeUser.displayName}
              className="w-7 h-7 rounded-xl object-cover border border-amber-500/40"
            />
            <div className="text-left hidden sm:block">
              <div className="text-xs font-bold text-slate-200 line-clamp-1">{activeUser.displayName}</div>
              <div className="text-[10px] font-mono text-amber-400 font-semibold">@{activeUser.username}</div>
            </div>
            <span className="text-xs text-slate-400 ml-1">▾</span>
          </button>

          {/* User Switcher Dropdown Menu */}
          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-[#0f121c] border border-amber-500/30 rounded-2xl p-2.5 shadow-2xl space-y-2 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3 py-2 border-b border-slate-800">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Active Account</div>
                <div className="text-sm font-bold text-slate-100">{activeUser.displayName}</div>
                <div className="text-xs text-amber-400 font-mono">@{activeUser.username}</div>
              </div>

              <div className="space-y-1">
                <Link
                  href={LumiUrlSchema.getUserProfileUrl(activeUser.username)}
                  onClick={() => setIsDropdownOpen(false)}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-slate-800 flex items-center gap-2 transition-colors"
                >
                  <span>👤</span> My Profile Page
                </Link>
                <Link
                  href="/account"
                  onClick={() => setIsDropdownOpen(false)}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-slate-800 flex items-center gap-2 transition-colors"
                >
                  <span>⚙️</span> Dashboard & App Settings
                </Link>
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-1">
                <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Switch Account</div>
                {allUsers.map((u) => (
                  <button
                    key={u.username}
                    onClick={() => handleUserSwitch(u.username)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                      u.username === activeUser.username
                        ? 'bg-amber-500/20 text-amber-400 font-bold border border-amber-500/30'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <img src={u.avatarUrl} alt={u.displayName} className="w-5 h-5 rounded-full object-cover" />
                      <span className="font-mono">@{u.username}</span>
                    </div>
                    {u.username === activeUser.username && <span className="text-xs text-amber-400">✓</span>}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  </header>
);
}
