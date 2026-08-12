import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import { NativeInlineRunner } from '@/components/AppRunner/NativeInlineRunner';
import { Navbar } from '@/components/Vibecoding/Navbar';

export default async function CanonicalUserAppPage({
  params,
}: {
  params: Promise<{ username: string; appSlug: string }>;
}) {
  const { username, appSlug } = await params;
  const supabase = await createClient();

  const { data: appData, error } = await supabase
    .from('apps')
    .select('*')
    .eq('owner_username', username.toLowerCase())
    .eq('app_slug', appSlug.toLowerCase())
    .single();

  if (error || !appData) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#08090c] text-slate-100 flex flex-col">
      <Navbar />
      <main className="flex-1 flex flex-col">
        <NativeInlineRunner appData={appData as any} />
      </main>
    </div>
  );
}
