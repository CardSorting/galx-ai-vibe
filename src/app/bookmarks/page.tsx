import React from 'react';
import { Navbar } from '@/components/Vibecoding/Navbar';
import { BookmarksHub } from '@/components/Bookmarks/BookmarksHub';

export const metadata = {
  title: 'My Bookmarks & Favorites | GALX AI Curated Experiments',
  description: 'Manage and experience your saved sandbox apps and experiments.',
};

export default function BookmarksPage() {
  return (
    <div className="min-h-screen bg-[#08090c] text-slate-100 flex flex-col">
      <Navbar />
      <main className="flex-1">
        <BookmarksHub />
      </main>
    </div>
  );
}
