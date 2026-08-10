import React from 'react';
import { redirect } from 'next/navigation';
import { VibecodingStudio } from '@/components/Vibecoding/VibecodingStudio';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

export default async function StudioSessionPage({
  params,
  searchParams,
}: {
  params: Promise<{ sessionId: string }>;
  searchParams: Promise<{ prompt?: string; template?: string }>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const rawSessionId = resolvedParams.sessionId;
  const cleanSessionId = LumiUrlSchema.normalizeSessionSlug(rawSessionId, resolvedSearchParams.prompt || resolvedSearchParams.template);

  // If incoming session ID is an ugly raw timestamp slug like s_1786387694661_9pmdm, redirect to clean slug
  if (rawSessionId !== cleanSessionId) {
    const search = new URLSearchParams();
    if (resolvedSearchParams.prompt) search.set('prompt', resolvedSearchParams.prompt);
    if (resolvedSearchParams.template) search.set('template', resolvedSearchParams.template);
    const qs = search.toString();
    redirect(qs ? `/studio/${cleanSessionId}?${qs}` : `/studio/${cleanSessionId}`);
  }

  return (
    <VibecodingStudio
      key={cleanSessionId}
      sessionId={cleanSessionId}
      initialPrompt={resolvedSearchParams.prompt}
      initialTemplate={resolvedSearchParams.template}
    />
  );
}
