import { redirect } from 'next/navigation';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

export default async function LegacyPassPermalinkRedirect({
  params,
}: {
  params: Promise<{ appId: string; passId: string }>;
}) {
  const resolvedParams = await params;
  const { appId, passId } = resolvedParams;
  const numPass = parseInt(passId, 10) || 1;
  const targetUrl = LumiUrlSchema.getUserPassPermalink('alex_dev', appId, numPass);
  redirect(targetUrl);
}

