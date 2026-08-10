'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { QrShareModal } from '@/components/Vibecoding/QrShareModal';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

export default function UserQrRoutePage() {
  const params = useParams();
  const rawUsername = (params?.username as string) || 'alex_dev';
  const rawAppSlug = (params?.appSlug as string) || 'retro-canvas-game';

  const username = LumiUrlSchema.normalizeUsername(rawUsername);
  const appSlug = LumiUrlSchema.slugifyAppSlug(rawAppSlug);

  return (
    <div className="h-screen w-screen bg-[#08090C] flex items-center justify-center p-4">
      <QrShareModal
        isOpen={true}
        onClose={() => {
          window.location.href = LumiUrlSchema.getUserAppUrl(username, appSlug);
        }}
        serverUrl="/api/lumi?file=/index.html"
      />
    </div>
  );
}
