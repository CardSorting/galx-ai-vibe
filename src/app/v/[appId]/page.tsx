import React from 'react';
import { PlayableAppStage } from '@/components/Vibecoding/PlayableAppStage';

export default async function CanonicalAppPage({
  params,
}: {
  params: Promise<{ appId: string }>;
}) {
  const resolvedParams = await params;
  const appId = resolvedParams.appId;
  const title = appId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <PlayableAppStage
      serverUrl="/api/lumi?file=/index.html"
      selections={{
        concept: {
          id: appId,
          title,
          desc: `Playable ${title} Application`,
          iconName: 'game',
          promptFragment: title,
        },
      }}
      onResetDiscovery={async () => {}}
      onSendFollowUp={async () => {}}
      isBuilding={false}
      passNumber={1}
    />
  );
}
