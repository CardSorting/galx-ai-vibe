import { redirect } from 'next/navigation';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

export default async function LegacyEmbedRedirect({
  params,
}: {
  params: Promise<{ appId: string }>;
}) {
  const resolvedParams = await params;
  const targetUrl = LumiUrlSchema.getUserEmbedUrl('alex_dev', resolvedParams.appId);
  redirect(targetUrl);
}

