import { redirect } from 'next/navigation';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

export default async function LegacyQrRedirect({
  params,
}: {
  params: Promise<{ appId: string }>;
}) {
  const resolvedParams = await params;
  const targetUrl = LumiUrlSchema.getUserQrUrl('alex_dev', resolvedParams.appId);
  redirect(targetUrl);
}

