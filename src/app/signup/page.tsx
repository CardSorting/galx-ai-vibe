import { redirect } from 'next/navigation';

export default async function LegacySignupPage({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  const params = await searchParams;
  const target = params?.redirect ? `/auth/signup?redirect=${encodeURIComponent(params.redirect)}` : '/auth/signup';
  redirect(target);
}
