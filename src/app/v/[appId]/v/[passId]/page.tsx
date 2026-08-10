import React from 'react';
import { PlayableAppStage } from '@/components/Vibecoding/PlayableAppStage';

export default async function PassPermalinkPage({
  params,
}: {
  params: Promise<{ appId: string; passId: string }>;
}) {
  const resolvedParams = await params;
  const appId = resolvedParams.appId;
  const passNumber = parseInt(resolvedParams.passId, 10) || 1;
  const title = appId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <PlayableAppStage
      serverUrl="/api/lumi?file=/index.html"
      selections={{
        concept: {
          id: appId,
          title: `${title} (Pass ${passNumber})`,
          desc: `Pass ${passNumber} Snapshot for ${title}`,
          iconName: 'game',
          promptFragment: title,
        },
      }}
      onResetDiscovery={async () => {}}
      onSendFollowUp={async () => {}}
      isBuilding={false}
      passNumber={passNumber}
    />
  );
}
