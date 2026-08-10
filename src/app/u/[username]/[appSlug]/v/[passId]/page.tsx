'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { PlayableAppStage } from '@/components/Vibecoding/PlayableAppStage';
import { UserOwnershipHeader } from '@/components/Vibecoding/UserOwnershipHeader';
import { userOwnershipService, AppOwnership } from '@/lib/lumi/user-ownership';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';
import Link from 'next/link';

export default function UserAppPassPermalinkPage() {
  const params = useParams();
  const rawUsername = (params?.username as string) || 'alex_dev';
  const rawAppSlug = (params?.appSlug as string) || 'retro-canvas-game';
  const passIdStr = (params?.passId as string) || '1';

  const username = LumiUrlSchema.normalizeUsername(rawUsername);
  const appSlug = LumiUrlSchema.slugifyAppSlug(rawAppSlug);
  const passId = parseInt(passIdStr, 10) || 1;

  const [app, setApp] = useState<AppOwnership | null>(null);

  useEffect(() => {
    let loaded = userOwnershipService.getAppBySlug(username, appSlug);

    if (!loaded) {
      const title = appSlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      loaded = userOwnershipService.createOwnedApp({
        title,
        ownerUsername: username,
      });
    }

    setApp(loaded);
  }, [username, appSlug]);

  if (!app) return null;

  return (
    <div className="min-h-screen bg-[#08090C] flex flex-col">
      {/* Header Banner showcasing immutable snapshot status */}
      <UserOwnershipHeader app={app} />

      <div className="bg-amber-500/10 border-b border-amber-500/20 text-amber-300 text-xs px-4 py-1.5 flex items-center justify-between font-mono">
        <span>📌 Immutable Snapshot Permalink: Pass #{passId}</span>
        <Link
          href={LumiUrlSchema.getUserAppUrl(app.ownerUsername, app.appSlug)}
          className="underline hover:text-amber-200"
        >
          View Latest Pass #{app.currentPassId} ↗
        </Link>
      </div>

      <div className="flex-1">
        <PlayableAppStage
          serverUrl="/api/lumi?file=/index.html"
          selections={{
            concept: {
              id: app.appId,
              title: `${app.title} (Pass #${passId})`,
              desc: app.description,
              iconName: 'game',
              promptFragment: app.title,
            },
          }}
          onResetDiscovery={async () => {}}
          onSendFollowUp={async () => {}}
          isBuilding={false}
          passNumber={passId}
        />
      </div>
    </div>
  );
}
