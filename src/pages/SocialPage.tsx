import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowUp, Bell, Flag, Heart, Image as ImageIcon, LoaderCircle,
  MessageCircle, Share2, Sparkles, Users, X
} from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import { getSupabase } from '../lib/supabase';
import { BrandMark } from '../components/brand-mark';
import { validatePostText } from '../lib/social';
import { StoriesStrip } from '../components/social-stories';

type Profile = {
  id: string;
  username: string;
  display_name: string;
  bio: string;
  avatar_url: string | null;
  website: string | null;
};

type MediaAsset = { url: string; path: string; type: string };

type FeedPost = {
  id: string;
  author_id: string;
  body: string;
  media: MediaAsset[];
  created_at: string;
  author_username: string;
  author_display_name: string;
  author_avatar_url: string | null;
  likes_count: number;
  comments_count: number;
  liked?: boolean;
};

const MAX_MEDIA_FILES = 4;
const MAX_MEDIA_BYTES = 25 * 1024 * 1024;
const ALLOWED_MEDIA = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm'];

function errorMessage(error: unknown, fallback: string) {
  const message = error instanceof Error ? error.message : '';
  if (/failed to fetch|network|inactive|timeout/i.test(message))
    return 'The community service is temporarily unavailable. Please try again later.';
  return message || fallback;
}

function timeAgo(value: string) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return 'now';
  if (seconds < 3600) return Math.floor(seconds / 60) + 'm';
  if (seconds < 86400) return Math.floor(seconds / 3600) + 'h';
  if (seconds < 604800) return Math.floor(seconds / 86400) + 'd';
  return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function Avatar({ name, url, size = 'h-10 w-10' }: { name: string; url?: string | null; size?: string }) {
  return (
    <div className={`relative grid ${size} shrink-0 place-items-center overflow-hidden rounded-full border border-white/[.1] bg-[#25252a] text-sm font-semibold text-zinc-300`}>
      {(name || 'U').trim().charAt(0).toUpperCase()}
      {url && (
        <img
          src={url}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      )}
    </div>
  );
}

async function ensureProfile(user: { id: string; email?: string; name?: string; avatarUrl?: string }): Promise<Profile> {
  const supabase = getSupabase();
  const { data } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
  if (data) return data as Profile;
  const username = (user.email?.split('@')[0] || 'member').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 24) || 'member';
  const row = {
    id: user.id,
    username,
    display_name: user.name || username,
    bio: '',
    avatar_url: user.avatarUrl || null,
    website: null
  };
  await supabase.from('profiles').upsert(row);
  return row as Profile;
}

function SocialHeader({ active = 'feed', profile }: { active?: 'feed' | 'profile'; profile?: Profile | null }) {
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-30 border-b border-white/[.08] bg-black/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[62px] max-w-[1320px] items-center justify-between px-4 sm:px-6">
        <Link to="/social" className="flex items-center gap-2.5">
          <BrandMark size={31} />
          <span className="text-[15px] font-semibold tracking-[-.04em]">ZEXILLA</span>
          <span className="hidden rounded-full border border-white/[.1] px-2 py-0.5 text-[9px] uppercase tracking-[.14em] text-zinc-500 sm:inline">
            Social
          </span>
        </Link>
        <nav className="hidden items-center gap-1 sm:flex">
          <Link to="/social" className={`rounded-full px-4 py-2 text-xs ${active === 'feed' ? 'bg-white/[.09] text-white' : 'text-zinc-500 hover:text-white'}`}>
            Feed
          </Link>
          <Link to="/discover" className="rounded-full px-4 py-2 text-xs text-zinc-500 hover:text-white">
            Discover
          </Link>
          <Link to="/videos" className="rounded-full px-4 py-2 text-xs text-zinc-500 hover:text-white">
            Videos
          </Link>
          {user && (
            <Link to="/notifications" className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs text-zinc-500 hover:text-white">
              <Bell size={14} /> Notifications
            </Link>
          )}
          {user && profile && (
            <Link to={'/u/' + profile.username} className="rounded-full px-4 py-2 text-xs text-zinc-500 hover:text-white">
              Profile
            </Link>
          )}
          <Link
            to="/assistant"
            className="ml-2 inline-flex items-center gap-2 rounded-full border border-white/[.1] px-4 py-2 text-xs text-zinc-300 hover:bg-white/[.06]"
          >
            <Sparkles size={13} /> AI workspace
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <Link to="/assistant" className="grid h-9 w-9 place-items-center rounded-full border border-white/[.1] bg-white/[.04] sm:hidden">
              <Sparkles size={15} />
            </Link>
          ) : (
            <Link to="/login" className="rounded-full px-3 py-2 text-xs text-zinc-300 hover:bg-white/[.06]">
              Sign in
            </Link>
          )}
          <Link
            to={user ? (profile ? '/u/' + profile.username : '/social') : '/signup'}
            className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-zinc-200"
          >
            {user ? 'My account' : 'Join ZEXILLA'}
          </Link>
        </div>
      </div>
    </header>
  );
}

function SocialBottomNav({ profile }: { profile?: Profile | null }) {
  const { user } = useAuth();
  return (
    <nav
      aria-label="Social navigation"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-white/[.08] bg-black/90 px-1 pb-[max(8px,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-xl sm:hidden"
    >
      <Link to="/social" className="flex flex-col items-center gap-0.5 py-1.5 text-white">
        <Users size={20} />
        <span className="text-[9px] font-medium">Home</span>
      </Link>
      <Link to="/discover" className="flex flex-col items-center gap-0.5 py-1.5 text-zinc-500">
        <Users size={20} />
        <span className="text-[9px]">Discover</span>
      </Link>
      <Link to="/social#composer" className="flex flex-col items-center gap-0.5 py-1.5 text-zinc-200">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-black shadow-lg shadow-white/10">
          <ArrowUp size={18} />
        </span>
        <span className="text-[9px] font-medium">Create</span>
      </Link>
      <Link to="/videos" className="flex flex-col items-center gap-0.5 py-1.5 text-zinc-500">
        <ImageIcon size={20} />
        <span className="text-[9px]">Videos</span>
      </Link>
      <Link
        to={user ? (profile ? '/u/' + profile.username : '/social') : '/login'}
        className="flex flex-col items-center gap-0.5 py-1.5 text-zinc-500"
      >
        <Avatar name={profile?.display_name || user?.name || 'You'} url={profile?.avatar_url || user?.avatarUrl} size="h-5 w-5" />
        <span className="text-[9px]">Profile</span>
      </Link>
    </nav>
  );
}

function SocialFrame({ children, active, profile }: { children: React.ReactNode; active?: 'feed' | 'profile'; profile?: Profile | null }) {
  return (
    <div className="min-h-[100dvh] bg-black pb-20 text-[#E7E9EA] sm:pb-8">
      <SocialHeader active={active} profile={profile} />
      {children}
      <SocialBottomNav profile={profile} />
    </div>
  );
}

function PostComposer({ onPosted, profile }: { onPosted: () => void; profile: Profile | null }) {
  const { user } = useAuth();
  const [body, setBody] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const remaining = 5000 - body.length;

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const next = [...files, ...Array.from(list)];
    if (next.length > MAX_MEDIA_FILES) {
      setNotice('You can attach up to four photos or videos.');
      return;
    }
    if (next.some((file) => !ALLOWED_MEDIA.includes(file.type))) {
      setNotice('Use JPG, PNG, WebP, GIF, MP4 or WebM files.');
      return;
    }
    if (next.some((file) => file.size > MAX_MEDIA_BYTES)) {
      setNotice('Each media file must be 25 MB or smaller.');
      return;
    }
    setNotice('');
    setFiles(next);
  };

  const submit = async () => {
    if (!user) return;
    let text = '';
    try {
      text = body.trim() ? validatePostText(body) : '';
    } catch (error) {
      setNotice(errorMessage(error, 'Write something first.'));
      return;
    }
    if (!text && files.length === 0) {
      setNotice('Write something or add a photo or video.');
      return;
    }
    setBusy(true);
    setNotice('');
    const uploadedPaths: string[] = [];
    try {
      const supabase = getSupabase();
      const media: MediaAsset[] = [];
      for (const [index, file] of files.entries()) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-').slice(-80);
        const path = `${user.id}/${Date.now()}-${index}-${safeName}`;
        const { error: uploadError } = await supabase.storage
          .from('social-media')
          .upload(path, file, { cacheControl: '3600', upsert: false, contentType: file.type });
        if (uploadError) throw uploadError;
        uploadedPaths.push(path);
        const { data } = supabase.storage.from('social-media').getPublicUrl(path);
        media.push({ url: data.publicUrl, path, type: file.type });
      }
      const { error } = await supabase.from('posts').insert({ author_id: user.id, body: text, media });
      if (error) throw error;
      setBody('');
      setFiles([]);
      if (fileRef.current) fileRef.current.value = '';
      onPosted();
    } catch (error) {
      if (uploadedPaths.length) {
        await getSupabase().storage.from('social-media').remove(uploadedPaths);
      }
      setNotice(errorMessage(error, 'Your post could not be published.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="composer" className="rounded-2xl border border-[#2F3336] bg-[#16181C] p-4 sm:p-5">
      <div className="flex gap-3">
        <Avatar name={profile?.display_name || user?.name || 'You'} url={profile?.avatar_url || user?.avatarUrl} />
        <div className="min-w-0 flex-1">
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value.slice(0, 5000))}
            placeholder="What's happening?"
            rows={3}
            className="min-h-[86px] w-full resize-y bg-transparent py-1 text-[15px] leading-6 text-zinc-100 outline-none placeholder:text-zinc-600"
          />
          {files.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {files.map((file, index) => (
                <div
                  key={`${file.name}-${index}`}
                  className="flex items-center gap-2 rounded-lg border border-white/[.08] bg-white/[.04] px-2.5 py-2 text-[10px] text-zinc-300"
                >
                  <span className="max-w-[140px] truncate">{file.name}</span>
                  <button type="button" onClick={() => setFiles((c) => c.filter((_, i) => i !== index))}>
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[.07] pt-3">
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-white">
                <ImageIcon size={16} /> Media
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
                multiple
                className="hidden"
                onChange={(e) => addFiles(e.target.files)}
              />
              <span className={`text-[10px] tabular-nums ${remaining < 100 ? 'text-amber-400' : 'text-zinc-600'}`}>{remaining}</span>
            </div>
            <button
              type="button"
              onClick={() => void submit()}
              disabled={busy || (!body.trim() && files.length === 0)}
              className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-4 text-xs font-semibold text-black transition hover:bg-zinc-200 disabled:opacity-40"
            >
              {busy ? <LoaderCircle size={14} className="animate-spin" /> : <ArrowUp size={15} />}
              {busy ? 'Publishing' : 'Post'}
            </button>
          </div>
        </div>
      </div>
      {notice && (
        <p role="alert" className="mt-3 text-xs text-rose-300">
          {notice}
        </p>
      )}
    </section>
  );
}

function PostCard({ post, onLike }: { post: FeedPost; onLike: (post: FeedPost) => void }) {
  const navigate = useNavigate();
  const media = Array.isArray(post.media) ? post.media : [];
  return (
    <article className="border-b border-[#2F3336] px-4 py-4 sm:px-5" id={`post-${post.id}`}>
      <div className="flex items-start gap-3">
        <button type="button" onClick={() => navigate(`/u/${post.author_username}`)}>
          <Avatar name={post.author_display_name} url={post.author_avatar_url} />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-1.5">
            <Link to={`/u/${post.author_username}`} className="truncate text-[13px] font-semibold text-zinc-100 hover:underline">
              {post.author_display_name}
            </Link>
            <Link to={`/u/${post.author_username}`} className="truncate text-[11px] text-zinc-600">
              @{post.author_username}
            </Link>
            <span className="text-[10px] text-zinc-700">·</span>
            <time className="shrink-0 text-[10px] text-zinc-600" dateTime={post.created_at}>
              {timeAgo(post.created_at)}
            </time>
          </div>
          {post.body && <p className="mt-1.5 whitespace-pre-wrap break-words text-[15px] leading-[1.4] text-[#E7E9EA]">{post.body}</p>}
          {media.length > 0 && (
            <div className={`mt-3 grid gap-1.5 overflow-hidden rounded-xl ${media.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
              {media.map((item, index) =>
                item.type.startsWith('video/') ? (
                  <video key={item.path || index} src={item.url} controls playsInline preload="metadata" className="max-h-[440px] w-full rounded-lg bg-black object-contain" />
                ) : (
                  <img key={item.path || index} src={item.url} alt="" loading="lazy" className="max-h-[440px] w-full rounded-lg bg-black object-cover" />
                )
              )}
            </div>
          )}
          <div className="mt-3 flex max-w-md items-center justify-between text-[#71767B]">
            <span className="inline-flex items-center gap-1.5 text-[13px] hover:text-sky-400">
              <MessageCircle size={17} />
              {post.comments_count || 0}
            </span>
            <button
              type="button"
              onClick={() => onLike(post)}
              className={`inline-flex items-center gap-1.5 text-[13px] ${post.liked ? 'text-rose-500' : 'hover:text-rose-400'}`}
            >
              <Heart size={17} fill={post.liked ? 'currentColor' : 'none'} />
              <span>{post.likes_count || 0}</span>
            </button>
            <span className="inline-flex items-center gap-1.5 text-[13px] hover:text-emerald-400">
              <Share2 size={16} />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

export function SocialPage() {
  const { user, loading: authLoading } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const tab: 'for-you' | 'following' = searchParams.get('tab') === 'following' ? 'following' : 'for-you';
  const setTab = (next: 'for-you' | 'following') =>
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        if (next === 'following') params.set('tab', 'following');
        else params.delete('tab');
        return params;
      },
      { replace: true }
    );

  useEffect(() => {
    if (!user) {
      setProfile(null);
      return;
    }
    void ensureProfile(user)
      .then(setProfile)
      .catch((error) => setNotice(errorMessage(error, 'Could not prepare your public profile.')));
  }, [user?.id]);

  const loadFeed = useCallback(async () => {
    setLoading(true);
    setNotice('');
    const supabase = getSupabase();
    try {
      let followingIds: string[] = [];
      if (tab === 'following') {
        if (!user) {
          setPosts([]);
          setNotice('Sign in to see posts from people you follow.');
          setLoading(false);
          return;
        }
        const { data: follows, error: followError } = await supabase
          .from('follows')
          .select('following_id')
          .eq('follower_id', user.id);
        if (followError) throw followError;
        followingIds = (follows || []).map((row: any) => row.following_id);
        if (!followingIds.length) {
          setPosts([]);
          setNotice('Follow people to build your Following feed.');
          setLoading(false);
          return;
        }
      }
      let query = supabase.from('social_post_feed').select('*').order('created_at', { ascending: false }).limit(50);
      if (tab === 'following') query = query.in('author_id', followingIds);
      const { data, error } = await query;
      if (error) throw error;
      const rows = (data || []) as FeedPost[];
      if (user && rows.length) {
        const { data: likes } = await supabase
          .from('post_likes')
          .select('post_id')
          .eq('user_id', user.id)
          .in(
            'post_id',
            rows.map((post) => post.id)
          );
        const liked = new Set((likes || []).map((row: any) => row.post_id));
        rows.forEach((post) => {
          post.liked = liked.has(post.id);
        });
      }
      setPosts(rows);
    } catch (error) {
      setNotice(errorMessage(error, 'Could not load the community feed.'));
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, [tab, user?.id]);

  useEffect(() => {
    void loadFeed();
  }, [loadFeed]);

  const toggleLike = async (post: FeedPost) => {
    if (!user) {
      setNotice('Sign in to like posts.');
      return;
    }
    const liked = !post.liked;
    setPosts((current) =>
      current.map((item) =>
        item.id === post.id
          ? { ...item, liked, likes_count: Math.max(0, item.likes_count + (liked ? 1 : -1)) }
          : item
      )
    );
    const result = liked
      ? await getSupabase().from('post_likes').insert({ post_id: post.id, user_id: user.id })
      : await getSupabase().from('post_likes').delete().eq('post_id', post.id).eq('user_id', user.id);
    if (result.error) void loadFeed();
  };

  return (
    <SocialFrame active="feed" profile={profile}>
      <main className="mx-auto grid max-w-[1100px] gap-6 px-3 py-4 sm:px-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <section className="min-w-0">
          <div className="mb-3 overflow-hidden rounded-2xl border border-white/[.08] bg-black">
            <StoriesStrip profile={profile} onRefreshFeed={() => void loadFeed()} />
          </div>
          {user && profile && (
            <div className="mb-4">
              <PostComposer profile={profile} onPosted={() => void loadFeed()} />
            </div>
          )}
          <div className="mb-3 flex gap-1 rounded-full border border-white/[.08] bg-[#0b0b0d] p-1">
            <button
              type="button"
              onClick={() => setTab('for-you')}
              className={`flex-1 rounded-full py-2 text-xs ${tab === 'for-you' ? 'bg-white text-black' : 'text-zinc-500 hover:text-white'}`}
            >
              For you
            </button>
            <button
              type="button"
              onClick={() => setTab('following')}
              className={`flex-1 rounded-full py-2 text-xs ${tab === 'following' ? 'bg-white text-black' : 'text-zinc-500 hover:text-white'}`}
            >
              Following
            </button>
          </div>
          {notice && (
            <p role="alert" className="mb-3 rounded-xl border border-rose-400/15 bg-rose-400/[.05] px-3 py-2 text-xs text-rose-200">
              {notice}
            </p>
          )}
          <div className="overflow-hidden border-y border-[#2F3336] bg-black sm:rounded-2xl sm:border">
            {loading || authLoading ? (
              <div className="space-y-4 p-6">
                <div className="h-4 w-32 animate-pulse rounded bg-white/[.06]" />
                <div className="h-16 animate-pulse rounded bg-white/[.04]" />
                <div className="h-16 animate-pulse rounded bg-white/[.04]" />
              </div>
            ) : posts.length ? (
              posts.map((post) => <PostCard key={post.id} post={post} onLike={toggleLike} />)
            ) : (
              <div className="px-5 py-14 text-center">
                <Users size={20} className="mx-auto text-zinc-500" />
                <p className="mt-4 text-sm font-medium">{notice || 'It is quiet here for now'}</p>
                <p className="mx-auto mt-2 max-w-sm text-xs text-zinc-600">Be among the first to share something with the world.</p>
              </div>
            )}
          </div>
        </section>
        <aside className="hidden space-y-4 lg:block">
          <div className="rounded-2xl border border-[#2F3336] bg-[#16181C] p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-zinc-600">Welcome to ZEXILLA</p>
            <h2 className="mt-3 text-lg font-semibold leading-6">Your voice belongs here.</h2>
            <p className="mt-2 text-xs leading-5 text-zinc-500">Follow people, share what you are making and find conversations beyond your timeline.</p>
          </div>
          <div className="rounded-2xl border border-[#2F3336] bg-[#16181C] p-5">
            <p className="text-xs font-semibold">Your AI workspace</p>
            <p className="mt-1 text-[11px] leading-5 text-zinc-500">Need help creating a post or idea? ZEXILLA AI is one tap away.</p>
            <Link to="/assistant" className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/[.1] px-3 py-2 text-[10px] text-zinc-300">
              <Sparkles size={13} /> Open AI chat
            </Link>
          </div>
        </aside>
      </main>
    </SocialFrame>
  );
}

export function VideosPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) void ensureProfile(user).then(setProfile).catch(() => undefined);
  }, [user?.id]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const { data } = await getSupabase()
          .from('social_post_feed')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(80);
        const rows = ((data || []) as FeedPost[]).filter((p) =>
          (Array.isArray(p.media) ? p.media : []).some((m) => m.type?.startsWith('video/'))
        );
        setPosts(rows);
      } catch {
        setPosts([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <SocialFrame profile={profile}>
      <main className="mx-auto max-w-2xl px-3 py-4 sm:px-4">
        <h1 className="mb-4 text-lg font-semibold">Videos</h1>
        {loading ? (
          <p className="text-sm text-zinc-500">Loading…</p>
        ) : posts.length ? (
          posts.map((post) => <PostCard key={post.id} post={post} onLike={() => undefined} />)
        ) : (
          <p className="rounded-2xl border border-[#2F3336] bg-[#16181C] px-4 py-10 text-center text-sm text-zinc-500">
            No videos yet. Share one from the feed composer.
          </p>
        )}
      </main>
    </SocialFrame>
  );
}

export function SocialProfilePage() {
  const { username } = useParams();
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [me, setMe] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) void ensureProfile(user).then(setMe).catch(() => undefined);
  }, [user?.id]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const supabase = getSupabase();
        const { data: prof } = await supabase.from('profiles').select('*').eq('username', username).maybeSingle();
        setProfile((prof as Profile) || null);
        if (prof) {
          const { data } = await supabase
            .from('social_post_feed')
            .select('*')
            .eq('author_id', (prof as Profile).id)
            .order('created_at', { ascending: false })
            .limit(40);
          setPosts((data || []) as FeedPost[]);
        } else setPosts([]);
      } catch {
        setProfile(null);
        setPosts([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [username]);

  return (
    <SocialFrame active="profile" profile={me}>
      <main className="mx-auto max-w-2xl px-3 py-6 sm:px-4">
        <Link to="/social" className="mb-4 inline-flex items-center gap-2 text-xs text-zinc-500 hover:text-white">
          <ArrowLeft size={14} /> Feed
        </Link>
        {loading ? (
          <p className="text-sm text-zinc-500">Loading profile…</p>
        ) : !profile ? (
          <p className="text-sm text-zinc-500">Profile not found.</p>
        ) : (
          <>
            <div className="mb-6 flex items-start gap-4">
              <Avatar name={profile.display_name} url={profile.avatar_url} size="h-20 w-20" />
              <div>
                <h1 className="text-xl font-semibold">{profile.display_name}</h1>
                <p className="text-sm text-zinc-500">@{profile.username}</p>
                {profile.bio && <p className="mt-2 text-sm text-zinc-300">{profile.bio}</p>}
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-[#2F3336] bg-black">
              {posts.length ? posts.map((p) => <PostCard key={p.id} post={p} onLike={() => undefined} />) : (
                <p className="px-4 py-10 text-center text-sm text-zinc-500">No posts yet.</p>
              )}
            </div>
          </>
        )}
      </main>
    </SocialFrame>
  );
}

export default SocialPage;
