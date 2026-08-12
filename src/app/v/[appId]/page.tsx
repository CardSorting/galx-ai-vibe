import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import { NativeInlineRunner } from '@/components/AppRunner/NativeInlineRunner';
import { Navbar } from '@/components/Vibecoding/Navbar';

export default async function AppRunnerPage({
  params,
}: {
  params: Promise<{ appId: string }>;
}) {
  const { appId } = await params;
  const supabase = await createClient();

  // Query app by id OR by app_slug
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(appId);

  let query = supabase.from('apps').select('*');
  if (isUuid) {
    query = query.eq('id', appId);
  } else {
    query = query.eq('app_slug', appId);
  }

  const { data: appData, error } = await query.single();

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
