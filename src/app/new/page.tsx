import React from 'react';
import { redirect } from 'next/navigation';

export default async function NewAppPage({
  searchParams,
}: {
  searchParams: Promise<{ prompt?: string; template?: string; fork?: string; sessionId?: string }>;
}) {
  const params = await searchParams;
  const search = new URLSearchParams();
  if (params.prompt) search.set('prompt', params.prompt);
  if (params.template) search.set('template', params.template);
  if (params.fork) search.set('fork', params.fork);
  if (params.sessionId) search.set('sessionId', params.sessionId);
  const qs = search.toString();

  redirect(qs ? `/create?${qs}` : '/create');
}
