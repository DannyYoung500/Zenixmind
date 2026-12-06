import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Bell, CheckCheck, Heart, MessageCircle, UserPlus, RefreshCw } from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import { getSupabase } from '../lib/supabase';

type NotificationRow = {
  id: string;
  recipient_id: string;
  actor_id: string | null;
  event_type: 'follow' | 'like' | 'comment';
  entity_type: 'profile' | 'post' | 'comment';
  entity_id: string;
  created_at: string;
  read_at: string | null;
};

type ActorProfile = {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
};

type NotificationItem = NotificationRow & { actor: ActorProfile | null };

function describeNotification(item: NotificationItem) {
  const actor = item.actor?.display_name || 'Someone';
  if (item.event_type === 'follow') return { text: `${actor} started following you`, icon: UserPlus };
  if (item.event_type === 'like') return { text: `${actor} liked your post`, icon: Heart };
  return { text: `${actor} commented on your post`, icon: MessageCircle };
}

function timeLabel(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

export function NotificationsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const unreadCount = useMemo(() => items.filter(item => !item.read_at).length, [items]);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setNotice('');
    try {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('notifications')
        .select('id,recipient_id,actor_id,event_type,entity_type,entity_id,created_at,read_at')
        .eq('recipient_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;

      const rows = (data || []) as NotificationRow[];
      const actorIds = [...new Set(rows.map(row => row.actor_id).filter((id): id is string => Boolean(id)))];
      let actors: ActorProfile[] = [];
      if (actorIds.length) {
        const { data: profiles, error: profilesError } = await supabase
          .from('profiles')
          .select('id,username,display_name,avatar_url')
          .in('id', actorIds);
        if (profilesError) throw profilesError;
        actors = (profiles || []) as ActorProfile[];
      }
      const actorMap = new Map(actors.map(actor => [actor.id, actor]));
      setItems(rows.map(row => ({ ...row, actor: row.actor_id ? actorMap.get(row.actor_id) || null : null })));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not load your notifications. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => { void load(); }, [load]);

  const markRead = async (id: string) => {
    if (!user) return;
    setBusy(true);
    setNotice('');
    const readAt = new Date().toISOString();
    const { error } = await getSupabase()
      .from('notifications')
      .update({ read_at: readAt })
      .eq('id', id)
      .eq('recipient_id', user.id);
    if (error) setNotice(error.message || 'Could not update this notification.');
    else setItems(current => current.map(item => item.id === id ? { ...item, read_at: readAt } : item));
    setBusy(false);
  };

  const markAllRead = async () => {
    if (!user || unreadCount === 0) return;
    setBusy(true);
    setNotice('');
    const readAt = new Date().toISOString();
    const { error } = await getSupabase()
      .from('notifications')
      .update({ read_at: readAt })
      .eq('recipient_id', user.id)
      .is('read_at', null);
    if (error) setNotice(error.message || 'Could not mark notifications as read.');
    else setItems(current => current.map(item => item.read_at ? item : { ...item, read_at: readAt }));
    setBusy(false);
  };

  return (
    <div className="min-h-[100dvh] bg-[#080a10] px-3 pb-10 text-zinc-100 sm:px-6">
      <header className="mx-auto flex h-[62px] max-w-[860px] items-center justify-between border-b border-white/[.07]">
        <Link to="/social" className="inline-flex items-center gap-2 text-xs text-zinc-400 hover:text-white"><ArrowLeft size={15}/> Back to feed</Link>
        <Link to="/discover" className="text-xs text-zinc-500 hover:text-white">Discover people</Link>
      </header>
      <main className="mx-auto max-w-[860px] py-7 sm:py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-zinc-400"><Bell size={17}/><span className="text-[11px] uppercase tracking-[.16em]">Your activity</span></div>
            <h1 className="mt-2 text-2xl font-semibold tracking-[-.04em]">Notifications</h1>
            <p className="mt-1 text-xs text-zinc-500">{unreadCount ? `${unreadCount} unread notifications` : 'You are all caught up'}</p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => void load()} disabled={loading || busy} className="inline-flex h-9 items-center gap-2 rounded-full border border-white/[.12] px-3 text-xs text-zinc-300 hover:bg-white/[.05] disabled:opacity-40"><RefreshCw size={13}/> Refresh</button>
            <button type="button" onClick={() => void markAllRead()} disabled={busy || unreadCount === 0} className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-3 text-xs font-semibold text-black hover:bg-zinc-200 disabled:opacity-40"><CheckCheck size={14}/> Mark all as read</button>
          </div>
        </div>

        {notice && <p role="alert" className="mt-5 rounded-xl border border-rose-400/20 bg-rose-400/[.06] px-4 py-3 text-xs text-rose-200">{notice}</p>}

        <section aria-label="Notification list" className="mt-6 overflow-hidden rounded-2xl border border-white/[.08] bg-[#111722]">
          {loading ? (
            <div className="space-y-3 p-5" role="status" aria-live="polite"><div className="h-14 animate-pulse rounded-xl bg-white/[.04]"/><div className="h-14 animate-pulse rounded-xl bg-white/[.04]"/><div className="h-14 animate-pulse rounded-xl bg-white/[.04]"/></div>
          ) : items.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-white/[.08] bg-white/[.03]"><Bell size={19} className="text-zinc-500"/></div>
              <h2 className="mt-4 text-sm font-medium">No notifications yet</h2>
              <p className="mx-auto mt-2 max-w-xs text-xs leading-5 text-zinc-500">When someone follows you, likes a post or comments, you will see it here.</p>
              <Link to="/discover" className="mt-5 inline-flex rounded-full bg-white px-4 py-2 text-xs font-semibold text-black">Find people</Link>
            </div>
          ) : items.map(item => {
            const details = describeNotification(item);
            const Icon = details.icon;
            const destination = item.event_type === 'follow' && item.actor?.username
              ? `/u/${item.actor.username}`
              : '/social';
            return (
              <article key={item.id} className={`flex items-center gap-3 border-b border-white/[.06] px-4 py-4 last:border-0 sm:px-5 ${item.read_at ? '' : 'bg-sky-400/[.035]'}`}>
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/[.08] bg-white/[.04] text-zinc-300"><Icon size={17}/></div>
                <div className="min-w-0 flex-1">
                  <Link to={destination} className="text-sm text-zinc-200 hover:text-white">{details.text}</Link>
                  <p className="mt-1 text-[11px] text-zinc-500">{timeLabel(item.created_at)}</p>
                </div>
                {!item.read_at && <button type="button" onClick={() => void markRead(item.id)} disabled={busy} className="shrink-0 rounded-full border border-white/[.12] px-3 py-1.5 text-[10px] text-zinc-300 hover:bg-white/[.06] disabled:opacity-40">Mark read</button>}
                {!item.read_at && <span aria-label="Unread" className="h-2 w-2 shrink-0 rounded-full bg-sky-400"/>}
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}

export default NotificationsPage;
