import React from 'react';
import { VibecodingStudio } from '@/components/Vibecoding/VibecodingStudio';

export default async function StudioSessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const resolvedParams = await params;
  return <VibecodingStudio key={resolvedParams.sessionId} />;
}
