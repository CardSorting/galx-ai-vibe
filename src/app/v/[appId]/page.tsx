import { redirect } from 'next/navigation';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

export default async function LegacyAppPageRedirect({
  params,
}: {
  params: Promise<{ appId: string }>;
}) {
  const resolvedParams = await params;
  const appId = resolvedParams.appId;
  const targetUrl = LumiUrlSchema.getUserAppUrl('alex_dev', appId);
  redirect(targetUrl);
}

