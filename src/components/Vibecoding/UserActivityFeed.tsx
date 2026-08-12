'use client';

import React from 'react';
import Link from 'next/link';
import { UserProfile, AppOwnership } from '@/lib/lumi/user-ownership';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';
import { sanitizeDisplayMessage } from '@/components/Vibecoding/VoiceConversationAgent';

interface UserActivityFeedProps {
  profile: UserProfile;
  apps: AppOwnership[];
}

export function UserActivityFeed({ profile, apps }: UserActivityFeedProps) {
  const [remoteLogs, setRemoteLogs] = React.useState<any[]>([]);

  React.useEffect(() => {
    async function loadLogs() {
      try {
        const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
        if (!isSupabaseConfigured()) return;

        const supabase = createClient();
        const { data } = await (supabase as any)
          .from('user_activity_logs')
          .select('*')
          .eq('username', profile.username)
          .order('created_at', { ascending: false });

        if (data && data.length > 0) {
          setRemoteLogs(
            data.map((log: any) => ({
              id: log.id,
              type: log.event_type,
              title: log.title,
              appSlug: log.app_slug || '',
              ownerUsername: log.username,
              timestamp: new Date(log.created_at).getTime(),
              detail: log.detail,
            }))
          );
        }
      } catch (err) {
        console.warn('Could not load user activity logs from Supabase:', err);
      }
    }
    loadLogs();
  }, [profile.username]);

  const localEvents = apps.flatMap((a) => [
    {
      id: `evt_create_${a.appId}`,
      type: 'created',
      title: `Published ${a.title}`,
      appSlug: a.appSlug,
      ownerUsername: a.ownerUsername,
      timestamp: a.createdAt,
      detail: `Synthesized initial pass code under @${a.ownerUsername}/${a.appSlug}`,
    },
    ...(a.forkedFrom
      ? [
          {
            id: `evt_fork_${a.appId}`,
            type: 'forked',
            title: `Remixed from @${a.forkedFrom.ownerUsername}/${a.forkedFrom.appSlug}`,
            appSlug: a.appSlug,
            ownerUsername: a.ownerUsername,
            timestamp: a.createdAt + 1000,
            detail: `Forked base concept: ${a.forkedFrom.title}`,
          },
        ]
      : []),
  ]);

  const events = [...remoteLogs, ...localEvents].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="bg-[#0f121c]/80 border border-slate-800 rounded-2xl p-6 space-y-4">
      <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
        <span>📜</span> Activity & Creation Ledger
      </h3>

      {events.length === 0 ? (
        <div className="text-xs text-slate-500 italic">No activity recorded for @{profile.username} yet.</div>
      ) : (
        <div className="space-y-3">
          {events.map((evt) => (
            <div key={evt.id} className="flex items-start gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800 text-xs">
              <span className="text-base">{evt.type === 'created' ? '🚀' : evt.type === 'starred' ? '⭐' : '⌥'}</span>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  {evt.appSlug ? (
                    <Link
                      href={LumiUrlSchema.getUserAppUrl(evt.ownerUsername, evt.appSlug)}
                      className="font-bold text-slate-200 hover:text-amber-400"
                    >
                      {evt.title}
                    </Link>
                  ) : (
                    <span className="font-bold text-slate-200">{evt.title}</span>
                  )}
                  <span className="text-[10px] font-mono text-slate-500">
                    {new Date(evt.timestamp).toLocaleDateString()}
                  </span>
                </div>
                <div className="text-slate-400 text-[11px] mt-0.5 break-words whitespace-pre-wrap">{sanitizeDisplayMessage(evt.detail)}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
