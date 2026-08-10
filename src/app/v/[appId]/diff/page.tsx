import { redirect } from 'next/navigation';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

export default async function LegacyDiffRedirect({
  params,
}: {
  params: Promise<{ appId: string }>;
}) {
  const resolvedParams = await params;
  const targetUrl = LumiUrlSchema.getUserDiffUrl('alex_dev', resolvedParams.appId);
  redirect(targetUrl);
}

