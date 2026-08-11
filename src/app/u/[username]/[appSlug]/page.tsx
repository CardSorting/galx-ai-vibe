'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { PlayableAppStage } from '@/components/Vibecoding/PlayableAppStage';
import { UserOwnershipHeader } from '@/components/Vibecoding/UserOwnershipHeader';
import { userOwnershipService, AppOwnership } from '@/lib/lumi/user-ownership';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';
import Link from 'next/link';

export default function UserAppPage() {
  const params = useParams();
  const rawUsername = (params?.username as string) || 'alex_dev';
  const rawAppSlug = (params?.appSlug as string) || 'retro-canvas-game';

  const username = LumiUrlSchema.normalizeUsername(rawUsername);
  const appSlug = LumiUrlSchema.slugifyAppSlug(rawAppSlug);

  const [app, setApp] = useState<AppOwnership | null>(null);

  useEffect(() => {
    async function loadAppData() {
      let loaded = await userOwnershipService.fetchAppBySlugFromSupabase(username, appSlug);

      // Fallback auto-creation for unseeded user apps
      if (!loaded) {
        const title = appSlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
        loaded = userOwnershipService.createOwnedApp({
          title,
          ownerUsername: username,
          description: `Custom ${title} created by @${username}`,
        });
      }

      if (loaded?.appId) {
        userOwnershipService.incrementAppViewsInSupabase(loaded.appId);
      }
      userOwnershipService.incrementAppViews(username, appSlug);
      setApp(loaded);
    }
    loadAppData();
  }, [username, appSlug]);

  if (!app) {
    return (
      <div className="min-h-screen bg-[#08090C] text-slate-100 flex items-center justify-center p-6 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  const webAppJsonLd = LumiUrlSchema.getWebApplicationJsonLd({
    title: app.title,
    description: app.description,
    ownerUsername: app.ownerUsername,
    appSlug: app.appSlug,
  });
  const breadcrumbJsonLd = LumiUrlSchema.getBreadcrumbJsonLd(app.ownerUsername, app.appSlug);

  return (
    <div className="min-h-screen bg-[#08090C] flex flex-col">
      {/* SEO JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Dynamic Top Bar: User & App Ownership Controls */}
      <UserOwnershipHeader app={app} onAppUpdated={(updated) => setApp({ ...updated })} />

      {/* Main Playable Stage */}
      <div className="flex-1">
        <PlayableAppStage
          serverUrl="/api/lumi?file=/index.html"
          selections={{
            concept: {
              id: app.appId,
              title: app.title,
              desc: app.description,
              iconName: 'game',
              promptFragment: app.title,
            },
          }}
          onResetDiscovery={async () => {}}
          onSendFollowUp={async () => {}}
          isBuilding={false}
          passNumber={app.currentPassId}
        />
      </div>
    </div>
  );
}
