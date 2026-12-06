import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Camera, LoaderCircle, Plus, X } from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import { getSupabase } from '../lib/supabase';

type MediaAsset = { url: string; path: string; type: string };

export type StoryRow = {
  id: string;
  author_id: string;
  media: MediaAsset[];
  caption: string;
  created_at: string;
  expires_at: string;
  author_username?: string;
  author_display_name?: string;
  author_avatar_url?: string | null;
  viewed?: boolean;
};

export type StoryGroup = {
  authorId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  items: StoryRow[];
  hasUnseen: boolean;
};

function timeAgo(value: string) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return 'now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  return `${Math.floor(seconds / 86400)}d`;
}

function RingAvatar({
  name,
  url,
  size = 64,
  state
}: {
  name: string;
  url?: string | null;
  size?: number;
  state: 'unseen' | 'seen' | 'self';
}) {
  const ring =
    state === 'unseen'
      ? 'bg-gradient-to-tr from-white via-zinc-300 to-zinc-500'
      : state === 'self'
        ? 'bg-white/25'
        : 'bg-zinc-700';
  return (
    <div className={`relative rounded-full p-[2px] ${ring}`} style={{ width: size + 4, height: size + 4 }}>
      <div
        className="grid place-items-center overflow-hidden rounded-full bg-[#1a1a1e] text-sm font-semibold text-zinc-200 ring-2 ring-[#050506]"
        style={{ width: size, height: size }}
      >
        {(name || 'U').charAt(0).toUpperCase()}
        {url && (
          <img
            src={url}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute h-full w-full rounded-full object-cover"
            style={{ width: size, height: size }}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        )}
      </div>
    </div>
  );
}

export async function loadStoryGroups(userId?: string | null): Promise<{
  groups: StoryGroup[];
  available: boolean;
  error?: string;
}> {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('stories')
      .select('id,author_id,media,caption,created_at,expires_at')
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(80);

    if (error) {
      if (/relation|does not exist|permission|schema cache/i.test(error.message)) {
        return { groups: [], available: false, error: error.message };
      }
      return { groups: [], available: false, error: error.message };
    }

    const rows = (data || []) as StoryRow[];
    const authorIds = [...new Set(rows.map((r) => r.author_id))];
    const { data: profiles } = authorIds.length
      ? await supabase
          .from('profiles')
          .select('id,username,display_name,avatar_url')
          .in('id', authorIds)
      : { data: [] as any[] };

    const byId = new Map((profiles || []).map((p: any) => [p.id, p]));

    let viewed = new Set<string>();
    if (userId && rows.length) {
      const { data: views } = await supabase
        .from('story_views')
        .select('story_id')
        .eq('viewer_id', userId)
        .in(
          'story_id',
          rows.map((r) => r.id)
        );
      viewed = new Set((views || []).map((v: any) => v.story_id));
    }

    const map = new Map<string, StoryGroup>();
    for (const row of rows) {
      const profile = byId.get(row.author_id);
      const media = Array.isArray(row.media) ? row.media : [];
      const item: StoryRow = {
        ...row,
        media,
        viewed: viewed.has(row.id),
        author_username: profile?.username,
        author_display_name: profile?.display_name,
        author_avatar_url: profile?.avatar_url
      };
      const g = map.get(row.author_id) || {
        authorId: row.author_id,
        username: profile?.username || 'member',
        displayName: profile?.display_name || 'Member',
        avatarUrl: profile?.avatar_url || null,
        items: [] as StoryRow[],
        hasUnseen: false
      };
      g.items.push(item);
      if (!item.viewed) g.hasUnseen = true;
      map.set(row.author_id, g);
    }

    const groups = [...map.values()].sort((a, b) => {
      if (userId && a.authorId === userId) return -1;
      if (userId && b.authorId === userId) return 1;
      return Number(b.hasUnseen) - Number(a.hasUnseen);
    });

    return { groups, available: true };
  } catch (e) {
    return {
      groups: [],
      available: false,
      error: e instanceof Error ? e.message : 'Stories unavailable'
    };
  }
}

async function markViewed(storyId: string, viewerId: string) {
  try {
    await getSupabase()
      .from('story_views')
      .upsert({ story_id: storyId, viewer_id: viewerId }, { onConflict: 'story_id,viewer_id' });
  } catch {
    /* ignore */
  }
}

export function StoryViewer({
  group,
  onClose,
  onViewed
}: {
  group: StoryGroup;
  onClose: () => void;
  onViewed?: () => void;
}) {
  const { user } = useAuth();
  const [index, setIndex] = useState(0);
  const item = group.items[index];

  useEffect(() => {
    if (!item || !user) return;
    if (!item.viewed) {
      void markViewed(item.id, user.id).then(() => onViewed?.());
    }
  }, [item?.id, user?.id]);

  if (!item) return null;
  const media = item.media?.[0];

  const next = () => {
    if (index < group.items.length - 1) setIndex((i) => i + 1);
    else onClose();
  };
  const prev = () => {
    if (index > 0) setIndex((i) => i - 1);
    else onClose();
  };

  return (
    <div className="fixed inset-0 z-[120] flex flex-col bg-black">
      <div className="flex gap-1 px-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
        {group.items.map((s, i) => (
          <div key={s.id} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/25">
            <div
              className="h-full bg-white transition-all duration-300"
              style={{ width: i <= index ? '100%' : '0%' }}
            />
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 px-3 py-2">
        <div className="relative">
          <RingAvatar
            name={group.displayName}
            url={group.avatarUrl}
            size={32}
            state={group.hasUnseen ? 'unseen' : 'seen'}
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold text-white">{group.username}</p>
          <p className="text-[10px] text-zinc-400">{timeAgo(item.created_at)}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="grid h-9 w-9 place-items-center rounded-full text-zinc-300 hover:bg-white/10"
          aria-label="Close story"
        >
          <X size={18} />
        </button>
      </div>
      <div className="relative min-h-0 flex-1">
        <button type="button" className="absolute inset-y-0 left-0 z-10 w-1/3" onClick={prev} aria-label="Previous" />
        <button type="button" className="absolute inset-y-0 right-0 z-10 w-2/3" onClick={next} aria-label="Next" />
        {media?.type?.startsWith('video/') ? (
          <video src={media.url} className="h-full w-full object-contain" controls playsInline autoPlay />
        ) : media?.url ? (
          <img src={media.url} alt="" className="h-full w-full object-contain" />
        ) : (
          <div className="grid h-full place-items-center text-zinc-500">No media</div>
        )}
        {item.caption && (
          <p className="pointer-events-none absolute bottom-16 left-0 right-0 px-5 text-center text-[14px] text-white drop-shadow-lg">
            {item.caption}
          </p>
        )}
      </div>
      <p className="pb-[max(1rem,env(safe-area-inset-bottom))] text-center text-[11px] text-zinc-500">
        Tap sides to move · closes after last
      </p>
    </div>
  );
}

export function StoriesStrip({
  profile,
  onRefreshFeed
}: {
  profile?: { id: string; username: string; display_name: string; avatar_url: string | null } | null;
  onRefreshFeed?: () => void;
}) {
  const { user } = useAuth();
  const [groups, setGroups] = useState<StoryGroup[]>([]);
  const [available, setAvailable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [viewer, setViewer] = useState<StoryGroup | null>(null);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState('');
  const fileRef = React.useRef<HTMLInputElement>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    const result = await loadStoryGroups(user?.id);
    setGroups(result.groups);
    setAvailable(result.available);
    if (!result.available && result.error) {
      setNotice('Stories need a one-time database setup. See docs/stories-schema.sql');
    } else {
      setNotice('');
    }
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const uploadStory = async (file: File) => {
    if (!user) {
      setNotice('Sign in to add a story.');
      return;
    }
    if (!available) {
      setNotice('Run docs/stories-schema.sql in Supabase first.');
      return;
    }
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm'];
    if (!allowed.includes(file.type)) {
      setNotice('Use JPG, PNG, WebP, GIF, MP4 or WebM.');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setNotice('Keep stories under 25 MB.');
      return;
    }
    setUploading(true);
    setNotice('');
    try {
      const supabase = getSupabase();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-').slice(-80);
      const path = `${user.id}/stories/${Date.now()}-${safeName}`;
      const { error: upErr } = await supabase.storage
        .from('social-media')
        .upload(path, file, { cacheControl: '3600', upsert: false, contentType: file.type });
      if (upErr) throw upErr;
      const { data: pub } = supabase.storage.from('social-media').getPublicUrl(path);
      const media = [{ url: pub.publicUrl, path, type: file.type }];
      const { error } = await supabase.from('stories').insert({
        author_id: user.id,
        media,
        caption: '',
        expires_at: new Date(Date.now() + 24 * 3600 * 1000).toISOString()
      });
      if (error) throw error;
      await reload();
      onRefreshFeed?.();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Could not publish story.');
    } finally {
      setUploading(false);
    }
  };

  const myGroup = useMemo(
    () => (user ? groups.find((g) => g.authorId === user.id) : undefined),
    [groups, user?.id]
  );

  return (
    <div className="border-b border-white/[.06]">
      <div className="flex gap-3 overflow-x-auto px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="flex w-[4.6rem] shrink-0 flex-col items-center gap-1.5"
        >
          <div className="relative">
            {myGroup ? (
              <span
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation();
                  setViewer(myGroup);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setViewer(myGroup);
                  }
                }}
                className="relative inline-block"
              >
                <RingAvatar
                  name={profile?.display_name || user?.name || 'You'}
                  url={profile?.avatar_url || user?.avatarUrl}
                  size={64}
                  state="self"
                />
              </span>
            ) : (
              <div className="grid h-16 w-16 place-items-center rounded-full border border-dashed border-white/20 bg-white/[.04]">
                {uploading ? (
                  <LoaderCircle size={20} className="animate-spin text-zinc-400" />
                ) : (
                  <Plus size={22} className="text-zinc-300" />
                )}
              </div>
            )}
            <span className="absolute -bottom-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full bg-white text-black shadow">
              <Camera size={11} />
            </span>
          </div>
          <span className="w-full truncate text-center text-[10px] text-zinc-500">Your story</span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void uploadStory(f);
            e.target.value = '';
          }}
        />

        {loading && (
          <div className="flex items-center px-4 text-[11px] text-zinc-600">Loading stories…</div>
        )}

        {!loading &&
          groups
            .filter((g) => g.authorId !== user?.id)
            .map((g) => (
              <button
                key={g.authorId}
                type="button"
                onClick={() => setViewer(g)}
                className="flex w-[4.6rem] shrink-0 flex-col items-center gap-1.5"
              >
                <RingAvatar
                  name={g.displayName}
                  url={g.avatarUrl}
                  size={64}
                  state={g.hasUnseen ? 'unseen' : 'seen'}
                />
                <span className="w-full truncate text-center text-[10px] text-zinc-400">
                  {g.username}
                </span>
              </button>
            ))}
      </div>
      {notice && (
        <p className="px-4 pb-2 text-[10px] text-zinc-500" role="status">
          {notice}
        </p>
      )}
      {viewer && (
        <StoryViewer
          group={viewer}
          onClose={() => {
            setViewer(null);
            void reload();
          }}
          onViewed={() => void reload()}
        />
      )}
    </div>
  );
}

export default StoriesStrip;
