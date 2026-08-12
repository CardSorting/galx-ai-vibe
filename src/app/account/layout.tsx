'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';
import { LayoutDashboard, User, Package, ShieldCheck, ExternalLink, LogIn, ChevronRight, Home } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider';

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, profile } = useAuth();

  const currentUsername = profile?.username || user?.user_metadata?.username || user?.email?.split('@')[0];

  const navItems = [
    {
      href: LumiUrlSchema.getAccountUrl('overview'),
      label: 'Overview',
      icon: LayoutDashboard,
      exact: true,
    },
    {
      href: LumiUrlSchema.getAccountProfileUrl(),
      label: 'Profile Settings',
      icon: User,
      exact: false,
    },
    {
      href: LumiUrlSchema.getAccountAppsUrl(),
      label: 'My Apps & Creation',
      icon: Package,
      exact: false,
    },
    {
      href: LumiUrlSchema.getAccountSecurityUrl(),
      label: 'Security',
      icon: ShieldCheck,
      exact: false,
    },
  ];

  const activeItem = navItems.find((i) => (i.exact ? pathname === i.href : pathname?.startsWith(i.href)));

  return (
    <div className="min-h-screen bg-[#08090C] text-slate-100 p-4 sm:p-8 max-w-7xl mx-auto space-y-8">
      {/* Breadcrumbs Bar */}
      <nav className="flex items-center gap-2 text-xs font-semibold text-slate-400">
        <Link href="/" className="hover:text-amber-400 flex items-center gap-1 transition-colors">
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
        <Link href="/account" className="hover:text-amber-400 transition-colors">
          Account
        </Link>
        {activeItem && !activeItem.exact && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <span className="text-amber-400 font-bold">{activeItem.label}</span>
          </>
        )}
      </nav>

      {/* Top Header Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
              <span>⚙️</span> Account Control Center
            </h1>
          </div>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Manage your personal profile, app ownership catalog, and security settings natively.
          </p>
        </div>

        {/* Public Profile Jump Button or Sign In Button */}
        <div className="flex items-center gap-3">
          {currentUsername ? (
            <Link
              href={LumiUrlSchema.getUserProfileUrl(currentUsername)}
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded-xl text-xs font-bold text-amber-400 hover:bg-slate-800/80 transition-all shadow-sm"
            >
              <span>View Public Profile (@{currentUsername})</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <Link
              href={LumiUrlSchema.getLoginUrl('/account')}
              className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-extrabold transition-all shadow-md shadow-amber-500/20"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In to Sync</span>
            </Link>
          )}
        </div>
      </div>

      {/* Account Navigation Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3 overflow-x-auto scrollbar-none">
        {navItems.map((item) => {
          const isActive = item.exact ? pathname === item.href : pathname?.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30 shadow-md shadow-amber-500/5'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Main Page Content */}
      <main className="w-full animate-in fade-in duration-150">{children}</main>
    </div>
  );
}
