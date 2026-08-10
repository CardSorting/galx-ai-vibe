'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { AstCodeDiffInspectorModal } from '@/components/Vibecoding/AstCodeDiffInspectorModal';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

export default function UserDiffRoutePage() {
  const params = useParams();
  const rawUsername = (params?.username as string) || 'alex_dev';
  const rawAppSlug = (params?.appSlug as string) || 'retro-canvas-game';

  const username = LumiUrlSchema.normalizeUsername(rawUsername);
  const appSlug = LumiUrlSchema.slugifyAppSlug(rawAppSlug);

  return (
    <div className="h-screen w-screen bg-[#08090C] flex items-center justify-center p-4">
      <AstCodeDiffInspectorModal
        isOpen={true}
        onClose={() => {
          window.location.href = LumiUrlSchema.getUserAppUrl(username, appSlug);
        }}
        passNumber={1}
        promptSummary={`AST Code Modifications for @${username}/${appSlug}`}
      />
    </div>
  );
}
