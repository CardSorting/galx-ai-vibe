import { redirect } from 'next/navigation';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

export default async function CreateAppPage({
  searchParams,
}: {
  searchParams: Promise<{ prompt?: string; template?: string; fork?: string; sessionId?: string }>;
}) {
  const params = await searchParams;
  const sessionId = params.sessionId || LumiUrlSchema.generateLegibleSessionSlug(params.prompt || params.template);
  const search = new URLSearchParams();
  if (params.prompt) search.set('prompt', params.prompt);
  if (params.template) search.set('template', params.template);
  if (params.fork) search.set('fork', params.fork);
  const qs = search.toString();

  redirect(qs ? `/studio/${sessionId}?${qs}` : `/studio/${sessionId}`);
}
