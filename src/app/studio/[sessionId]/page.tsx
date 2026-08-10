import React from 'react';
import { VibecodingStudio } from '@/components/Vibecoding/VibecodingStudio';

export default async function StudioSessionPage({
  params,
  searchParams,
}: {
  params: Promise<{ sessionId: string }>;
  searchParams: Promise<{ prompt?: string; template?: string }>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  return (
    <VibecodingStudio
      key={resolvedParams.sessionId}
      sessionId={resolvedParams.sessionId}
      initialPrompt={resolvedSearchParams.prompt}
      initialTemplate={resolvedSearchParams.template}
    />
  );
}
