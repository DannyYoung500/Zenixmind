import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowUp, Bell, Camera, Check, Flag, Heart, Image as ImageIcon, LoaderCircle, MessageCircle, Send, Share2, Sparkles, UserPlus, Users, Video, X } from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import { getSupabase } from '../lib/supabase';
import { BrandMark } from '../components/brand-mark';
import { isValidUsername, normalizeUsername, validatePostText } from '../lib/social';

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

type Comment = { id: string; post_id: string; author_id: string; body: string; created_at: string; username: string; display_name: string; avatar_url: string | null };

const MAX_MEDIA_FILES = 4;
const MAX_MEDIA_BYTES = 25 * 1024 * 1024;
const ALLOWED_MEDIA = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm'];

function errorMessage(error: unknown, fallback: string) {
  const message = error instanceof Error ? error.message : '';
  if (/failed to fetch|network|inactive|timeout/i.test(message)) return 'The community service is temporarily unavailable. Please try again later.';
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
      {url && <img src={url} alt="" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" onError={(event) => { event.currentTarget.style.display = 'none'; }} />}
    </div>
  );
}

function SocialHeader({ active = 'feed', profile }: { active?: 'feed' | 'profile'; profile?: Profile | null }) {
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-30 border-b border-white/[.07] bg-[#0b101a]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[62px] max-w-[1320px] items-center justify-between px-4 sm:px-6">
        <Link to="/social" className="flex items-center gap-2.5">
          <BrandMark size={31} />
          <span className="text-[15px] font-semibold tracking-[-.04em]">Zexilla</span>
          <span className="hidden rounded-full border border-white/[.1] px-2 py-0.5 text-[9px] uppercase tracking-[.14em] text-zinc-500 sm:inline">Social</span>
        </Link>
        <nav className="hidden items-center gap-1 sm:flex">
          <Link to="/social" aria-current={active === 'feed' ? 'page' : undefined} className={`rounded-full px-4 py-2 text-xs ${active === 'feed' ? 'bg-white/[.09] text-white' : 'text-zinc-500 hover:text-white'}`}>Feed</Link>
          <Link to="/discover" className="rounded-full px-4 py-2 text-xs text-zinc-500 hover:text-white">Discover</Link>
          <Link to="/videos" className="rounded-full px-4 py-2 text-xs text-zinc-500 hover:text-white">Videos</Link>
          {user && <Link to="/notifications" className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs text-zinc-500 hover:text-white"><Bell size={14}/> Notifications</Link>}
          {user && profile && <Link to={'/u/' + profile.username} className="rounded-full px-4 py-2 text-xs text-zinc-500 hover:text-white">Profile</Link>}
          <Link to="/assistant" className="ml-2 inline-flex items-center gap-2 rounded-full border border-white/[.1] px-4 py-2 text-xs text-zinc-300 hover:bg-white/[.06]"><Sparkles size={13}/> AI workspace</Link>
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <Link to="/assistant" title="Open AI workspace" className="grid h-9 w-9 place-items-center rounded-full border border-white/[.1] bg-white/[.04] sm:hidden"><Sparkles size={15}/></Link>
          ) : (
            <Link to="/login" className="rounded-full px-3 py-2 text-xs text-zinc-300 hover:bg-white/[.06]">Sign in</Link>
          )}
          <Link to={user ? (profile ? '/u/' + profile.username : '/social') : '/signup'} className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-zinc-200">{user ? 'My account' : 'Join Zexilla'}</Link>
        </div>
      </div>
    </header>
  );
}

function SocialBottomNav({ profile }: { profile?: Profile | null }) {
  const { user } = useAuth();
  return (
    <nav aria-label="Social navigation" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-white/[.08] bg-[#09090b]/95 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl sm:hidden">
      <Link to="/social" className="flex flex-col items-center gap-1 py-1.5 text-zinc-200"><Users size={18}/><span className="text-[9px]">Feed</span></Link>
      <Link to="/discover" className="flex flex-col items-center gap-1 py-1.5 text-zinc-500"><Users size={18}/><span className="text-[9px]">Discover</span></Link>
      <Link to="/videos" className="flex flex-col items-center gap-1 py-1.5 text-zinc-500"><ImageIcon size={18}/><span className="text-[9px]">Videos</span></Link>
      {user && <Link to="/notifications" className="flex flex-col items-center gap-1 py-1.5 text-zinc-500"><Bell size={18}/><span className="text-[9px]">Alerts</span></Link>}
      {!user && <Link to="/login" className="flex flex-col items-center gap-1 py-1.5 text-zinc-500"><Bell size={18}/><span className="text-[9px]">Alerts</span></Link>}
      <Link to="/assistant" className="flex flex-col items-center gap-1 py-1.5 text-zinc-500"><Sparkles size={18}/><span className="text-[9px]">AI</span></Link>
      <Link to={user ? (profile ? '/u/' + profile.username : '/social') : '/login'} className="flex flex-col items-center gap-1 py-1.5 text-zinc-500"><Avatar name={profile?.display_name || user?.name || 'You'} url={profile?.avatar_url || user?.avatarUrl} size="h-[19px] w-[19px]"/><span className="text-[9px]">Profile</span></Link>
    </nav>
  );
}

function SocialFrame({ children, active, profile }: { children: React.ReactNode; active?: 'feed' | 'profile'; profile?: Profile | null }) {
  return (
    <div className="min-h-[100dvh] bg-[#080a10] pb-20 text-zinc-100 sm:pb-8">
      <SocialHeader active={active} profile={profile}/>
      {children}
      <SocialBottomNav profile={profile}/>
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
    if (next.length > MAX_MEDIA_FILES) { setNotice('You can attach up to four photos or videos.'); return; }
    if (next.some(file => !ALLOWED_MEDIA.includes(file.type))) { setNotice('Use JPG, PNG, WebP, GIF, MP4 or WebM files.'); return; }
    if (next.some(file => file.size > MAX_MEDIA_BYTES)) { setNotice('Each media file must be 25 MB or smaller.'); return; }
    setNotice('');
    setFiles(next);
  };

  const submit = async () => {
    if (!user) return;
    let text = '';
    try { text = body.trim() ? validatePostText(body) : ''; }
    catch (error) { setNotice(errorMessage(error, 'Write something first.')); return; }
    if (!text && files.length === 0) { setNotice('Write something or add a photo or video.'); return; }
    setBusy(true);
    setNotice('');
    const uploadedPaths: string[] = [];
    try {
      const supabase = getSupabase();
      const media: MediaAsset[] = [];
      for (const [index, file] of files.entries()) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-').slice(-80);
        const path = `${user.id}/${Date.now()}-${index}-${safeName}`;
        const { error: uploadError } = await supabase.storage.from('social-media').upload(path, file, { cacheControl: '3600', upsert: false, contentType: file.type });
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
        const { error: cleanupError } = await getSupabase().storage.from('social-media').remove(uploadedPaths);
        if (cleanupError) console.warn('Could not clean up unpublished media.');
      }
      setNotice(errorMessage(error, 'Your post could not be published.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-2xl border border-white/[.09] bg-[#111722] p-4 sm:p-5">
      <div className="flex gap-3">
        <Avatar name={profile?.display_name || user?.name || 'You'} url={profile?.avatar_url || user?.avatarUrl}/>
        <div className="min-w-0 flex-1">
          <textarea value={body} onChange={event => setBody(event.target.value.slice(0, 5000))} placeholder="What's happening?" rows={3} className="min-h-[86px] w-full resize-y bg-transparent py-1 text-[15px] leading-6 text-zinc-100 outline-none placeholder:text-zinc-600" aria-label="Write a post"/>
          {files.length > 0 && <div className="mb-3 flex flex-wrap gap-2">{files.map((file, index) => <div key={`${file.name}-${index}`} className="flex items-center gap-2 rounded-lg border border-white/[.08] bg-white/[.04] px-2.5 py-2 text-[10px] text-zinc-300"><span className="max-w-[140px] truncate">{file.name}</span><button type="button" onClick={() => setFiles(current => current.filter((_, i) => i !== index))} aria-label={`Remove ${file.name}`}><X size={12}/></button></div>)}</div>}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[.07] pt-3">
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-white"><ImageIcon size={16}/> Media</button>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm" multiple className="hidden" onChange={event => addFiles(event.target.files)}/>
              <span className={`text-[10px] tabular-nums ${remaining < 100 ? 'text-amber-400' : 'text-zinc-600'}`}>{remaining}</span>
            </div>
            <button type="button" onClick={() => void submit()} disabled={busy || (!body.trim() && files.length === 0)} className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-4 text-xs font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40">
              {busy ? <LoaderCircle size={14} className="animate-spin"/> : <ArrowUp size={15}/>} {busy ? 'Publishing' : 'Post'}
            </button>
          </div>
        </div>
      </div>
      {notice && <p role="alert" className="mt-3 text-xs text-rose-300">{notice}</p>}
    </section>
  );
}

function PostCard({ post, onLike, onComment, onReport }: { post: FeedPost; onLike: (post: FeedPost) => void; onComment: (post: FeedPost) => void; onReport: (post: FeedPost) => void }) {
  const [shareNotice, setShareNotice] = useState('');
  const navigate = useNavigate();
  const media = Array.isArray(post.media) ? post.media : [];
  const share = async () => {
    const url = window.location.origin + '/social?post=' + encodeURIComponent(post.id);
    try {
      if (navigator.share) await navigator.share({ title: 'Zexilla post', url });
      else { await navigator.clipboard.writeText(url); setShareNotice('Link copied'); }
    } catch { /* user cancelled share */ }
  };
  return (
    <article className="border-b border-white/[.075] px-4 py-5 sm:px-5" id={`post-${post.id}`}>
      <div className="flex items-start gap-3">
        <button type="button" onClick={() => navigate(`/u/${post.author_username}`)} aria-label={`View ${post.author_display_name}'s profile`}><Avatar name={post.author_display_name} url={post.author_avatar_url}/></button>
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-1.5">
            <Link to={`/u/${post.author_username}`} className="truncate text-[13px] font-semibold text-zinc-100 hover:underline">{post.author_display_name}</Link>
            <Link to={`/u/${post.author_username}`} className="truncate text-[11px] text-zinc-600 hover:text-zinc-400">@{post.author_username}</Link>
            <span className="text-[10px] text-zinc-700">·</span>
            <time className="shrink-0 text-[10px] text-zinc-600" dateTime={post.created_at}>{timeAgo(post.created_at)}</time>

          </div>
          {post.body && <p className="mt-2 whitespace-pre-wrap break-words text-[13px] leading-6 text-zinc-200">{post.body}</p>}
          {media.length > 0 && <div className={`mt-3 grid gap-1.5 overflow-hidden rounded-xl ${media.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>{media.map((item, index) => item.type.startsWith('video/') ? <video key={item.path || index} src={item.url} controls playsInline preload="metadata" className="max-h-[440px] w-full rounded-lg bg-black object-contain"/> : <img key={item.path || index} src={item.url} alt="" loading="lazy" className="max-h-[440px] w-full rounded-lg bg-black object-cover"/>)}</div>}
          <div className="mt-4 flex items-center justify-between">
            <button type="button" onClick={() => onComment(post)} className="inline-flex items-center gap-2 text-[11px] text-zinc-500 hover:text-white"><MessageCircle size={16}/><span>{post.comments_count || 0}</span></button>

            <button type="button" onClick={() => onLike(post)} className={`inline-flex items-center gap-2 text-[11px] ${post.liked ? 'text-rose-400' : 'text-zinc-500 hover:text-rose-300'}`} aria-pressed={!!post.liked}><Heart size={16} fill={post.liked ? 'currentColor' : 'none'}/><span>{post.likes_count || 0}</span></button>
            <button type="button" onClick={() => void share()} className="inline-flex items-center gap-2 text-[11px] text-zinc-500 hover:text-white"><Share2 size={15}/><span className="hidden xs:inline">Share</span></button><button type="button" onClick={() => onReport(post)} aria-label="Report post" title="Report post" className="inline-flex items-center gap-1.5 text-[11px] text-zinc-600 hover:text-rose-300"><Flag size={14}/><span className="hidden sm:inline">Report</span></button>
          </div>
          {shareNotice && <p className="mt-2 text-[10px] text-emerald-300" role="status">{shareNotice}</p>}
        </div>
      </div>
    </article>
  );
}

function CommentsPanel({ post, onClose, onCountChange }: { post: FeedPost; onClose: () => void; onCountChange: (postId: string, count: number) => void }) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const load = useCallback(async () => {
    const supabase = getSupabase();
    const { data, error } = await supabase.from('post_comments').select('id,post_id,author_id,body,created_at').eq('post_id', post.id).is('deleted_at', null).order('created_at', { ascending: true }).limit(100);
    if (error) { setNotice(errorMessage(error, 'Could not load replies.')); return; }
    const rows = data || [];
    const ids = [...new Set(rows.map(row => row.author_id))];
    const { data: profiles } = ids.length ? await supabase.from('profiles').select('id,username,display_name,avatar_url').in('id', ids) : { data: [] as any[] };
    const byId = new Map<string, any>((profiles || []).map(profile => [profile.id, profile] as [string, any]));
    setComments(rows.map(row => ({ ...row, username: byId.get(row.author_id)?.username || 'member', display_name: byId.get(row.author_id)?.display_name || 'Member', avatar_url: byId.get(row.author_id)?.avatar_url || null })));
    onCountChange(post.id, rows.length);
  }, [post.id, onCountChange]);

  useEffect(() => { void load(); }, [load]);

  const send = async () => {
    const text = value.trim();
    if (!user) { setNotice('Sign in to reply.'); return; }
    if (!text) return;
    if (text.length > 2000) { setNotice('Replies must be 2000 characters or fewer.'); return; }
    setBusy(true); setNotice('');
    const { error } = await getSupabase().from('post_comments').insert({ post_id: post.id, author_id: user.id, body: text });
    if (error) setNotice(errorMessage(error, 'Could not publish your reply.'));
    else { setValue(''); await load(); }
    setBusy(false);
  };

  return (
    <div className="mt-4 rounded-xl border border-white/[.07] bg-black/20 p-3 sm:p-4">
      <div className="mb-3 flex items-center justify-between"><p className="text-xs font-semibold">Replies</p><button type="button" onClick={onClose} aria-label="Close replies" className="text-zinc-500 hover:text-white"><X size={15}/></button></div>
      <div className="max-h-64 space-y-3 overflow-y-auto">
        {comments.map(comment => <div key={comment.id} className="flex gap-2.5"><Avatar name={comment.display_name} url={comment.avatar_url} size="h-7 w-7"/><div className="min-w-0 flex-1"><p className="text-[10px] text-zinc-500"><strong className="text-zinc-300">{comment.display_name}</strong> @{comment.username} · {timeAgo(comment.created_at)}</p><p className="mt-1 whitespace-pre-wrap break-words text-xs leading-5 text-zinc-300">{comment.body}</p></div></div>)}
        {!comments.length && <p className="py-3 text-center text-xs text-zinc-600">No replies yet. Start the conversation.</p>}
      </div>
      {user ? <div className="mt-3 flex gap-2"><input value={value} onChange={event => setValue(event.target.value.slice(0, 2000))} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void send(); } }} placeholder="Write a reply…" className="min-w-0 flex-1 rounded-full border border-white/[.09] bg-white/[.035] px-4 py-2.5 text-xs outline-none placeholder:text-zinc-600 focus:border-white/20"/><button type="button" onClick={() => void send()} disabled={busy || !value.trim()} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-black disabled:opacity-40">{busy ? <LoaderCircle size={14} className="animate-spin"/> : <Send size={14}/>}</button></div> : <Link to="/login" className="mt-3 block text-xs text-zinc-400 hover:text-white">Sign in to reply</Link>}
      {notice && <p role="alert" className="mt-2 text-[10px] text-rose-300">{notice}</p>}
    </div>
  );
}

async function ensureProfile(user: { id: string; name?: string; email: string; avatarUrl?: string }): Promise<Profile | null> {
  const supabase = getSupabase();
  const { data: existing, error: lookupError } = await supabase.from('profiles').select('id,username,display_name,bio,avatar_url,website').eq('id', user.id).maybeSingle();
  if (lookupError) throw lookupError;
  if (existing) return existing as Profile;
  const displayName = (user.name || user.email.split('@')[0] || 'Member').trim().slice(0, 50) || 'Member';
  const base = normalizeUsername(displayName).slice(0, 16) || 'member';
  const username = `${base}-${user.id.replace(/-/g, '').slice(0, 6)}`;
  const { data, error } = await supabase.from('profiles').insert({ id: user.id, username, display_name: displayName, bio: '', avatar_url: user.avatarUrl || null }).select('id,username,display_name,bio,avatar_url,website').single();
  if (error) {
    const { data: raced } = await supabase.from('profiles').select('id,username,display_name,bio,avatar_url,website').eq('id', user.id).maybeSingle();
    if (raced) return raced as Profile;
    throw error;
  }
  return data as Profile;
}

export function SocialPage() {
  const { user, loading: authLoading } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const tab: 'for-you' | 'following' = searchParams.get('tab') === 'following' ? 'following' : 'for-you';
  const setTab = (next: 'for-you' | 'following') => setSearchParams(current => { const params = new URLSearchParams(current); if (next === 'following') params.set('tab', 'following'); else params.delete('tab'); return params; }, { replace: true });
  const [replyingTo, setReplyingTo] = useState<FeedPost | null>(null);

  useEffect(() => {
    if (!user) { setProfile(null); return; }
    void ensureProfile(user).then(setProfile).catch(error => setNotice(errorMessage(error, 'Could not prepare your public profile.')));
  }, [user?.id]);

  const loadFeed = useCallback(async () => {
    setLoading(true); setNotice('');
    const supabase = getSupabase();
    try {
      let followingIds: string[] = [];
      if (tab === 'following') {
        if (!user) { setPosts([]); setNotice('Sign in to see posts from people you follow.'); setLoading(false); return; }
        const { data: follows, error: followError } = await supabase.from('follows').select('following_id').eq('follower_id', user.id);
        if (followError) throw followError;
        followingIds = (follows || []).map(row => row.following_id);
        if (!followingIds.length) { setPosts([]); setNotice('Follow people to build your Following feed.'); setLoading(false); return; }
      }
      let query = supabase.from('social_post_feed').select('*').order('created_at', { ascending: false }).limit(50);
      if (tab === 'following') query = query.in('author_id', followingIds);
      const { data, error } = await query;
      if (error) throw error;
      const rows = (data || []) as FeedPost[];
      if (user && rows.length) {
        const { data: likes, error: likesError } = await supabase.from('post_likes').select('post_id').eq('user_id', user.id).in('post_id', rows.map(post => post.id));
        if (likesError) throw likesError;
        const liked = new Set((likes || []).map(row => row.post_id));
        rows.forEach(post => { post.liked = liked.has(post.id); });
      }
      setPosts(rows);
    } catch (error) {
      setNotice(errorMessage(error, 'Could not load the community feed.'));
      setPosts([]);
    } finally { setLoading(false); }
  }, [tab, user?.id]);

  useEffect(() => { void loadFeed(); }, [loadFeed]);

  const toggleLike = async (post: FeedPost) => {
    if (!user) { setNotice('Sign in to like posts.'); return; }
    const liked = !post.liked;
    setPosts(current => current.map(item => item.id === post.id ? { ...item, liked, likes_count: Math.max(0, item.likes_count + (liked ? 1 : -1)) } : item));
    const result = liked
      ? await getSupabase().from('post_likes').insert({ post_id: post.id, user_id: user.id })
      : await getSupabase().from('post_likes').delete().eq('post_id', post.id).eq('user_id', user.id);
    if (result.error) { setPosts(current => current.map(item => item.id === post.id ? { ...item, liked: !liked, likes_count: Math.max(0, item.likes_count + (liked ? -1 : 1)) } : item)); setNotice(errorMessage(result.error, 'Could not update your like.')); }
  };

  const reportPost = async (post: FeedPost) => {
    if (!user) { setNotice('Sign in to report content.'); return; }
    const details = window.prompt('Tell us why this post should be reviewed. Please do not include private information.');
    if (details === null) return;
    const { error } = await getSupabase().from('content_reports').insert({ reporter_id: user.id, target_type: 'post', target_id: post.id, reason: 'other', details: details.trim().slice(0, 1000) });
    setNotice(error ? errorMessage(error, 'Could not submit your report.') : 'Thanks. Your report has been submitted for review.');
  };

  const updateCommentCount = useCallback((postId: string, count: number) => {
    setPosts(current => current.map(item => item.id === postId ? { ...item, comments_count: count } : item));
  }, []);
  useEffect(() => {
    const postId = searchParams.get('post');
    if (postId && posts.some(post => post.id === postId)) document.getElementById('post-' + postId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [posts, searchParams]);

  return (
    <SocialFrame profile={profile}>
      <main className="mx-auto grid max-w-[1180px] gap-6 px-3 py-5 sm:px-6 lg:grid-cols-[minmax(0,680px)_280px] lg:py-8">
        <section className="min-w-0">
          <div className="mb-5 flex items-end justify-between gap-3 px-1">
            <div><p className="text-[10px] font-semibold uppercase tracking-[.2em] text-zinc-600">The public square</p><h1 className="mt-1 text-2xl font-semibold tracking-[-.05em] sm:text-3xl">Community</h1><p className="mt-1 text-xs text-zinc-500">Ideas, conversations and creators from everywhere.</p></div>
            <Link to="/assistant" className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-white/[.1] px-3 py-2 text-[10px] text-zinc-400 hover:text-white sm:hidden"><Sparkles size={13}/> AI</Link>
          </div>
          {user && profile && <div className="mb-4"><PostComposer profile={profile} onPosted={() => void loadFeed()}/></div>}
          {user && !profile && <div className="mb-4 rounded-2xl border border-white/[.08] bg-[#111722] px-4 py-4 text-xs text-zinc-500">{notice || 'Preparing your public profile…'}</div>}
          {!user && <div className="mb-4 rounded-2xl border border-white/[.09] bg-[#111722] p-4"><p className="text-sm font-medium">Join the conversation</p><p className="mt-1 text-xs text-zinc-500">Anyone can explore public posts. Sign in to publish, follow creators and reply.</p><div className="mt-3 flex gap-2"><Link to="/signup" className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-black">Create account</Link><Link to="/login" className="rounded-full border border-white/[.1] px-4 py-2 text-xs text-zinc-300">Sign in</Link></div></div>}
          {notice && posts.length > 0 && <p role="alert" className="mb-3 rounded-xl border border-rose-400/15 bg-rose-400/[.05] px-3 py-2 text-xs text-rose-200">{notice}</p>}
          <div className="mb-3 flex gap-1 rounded-full border border-white/[.08] bg-[#0b0b0d] p-1">
            <button type="button" onClick={() => setTab('for-you')} aria-pressed={tab === 'for-you'} className={`flex-1 rounded-full py-2 text-xs ${tab === 'for-you' ? 'bg-white text-black' : 'text-zinc-500 hover:text-white'}`}>For you</button>
            <button type="button" onClick={() => setTab('following')} aria-pressed={tab === 'following'} className={`flex-1 rounded-full py-2 text-xs ${tab === 'following' ? 'bg-white text-black' : 'text-zinc-500 hover:text-white'}`}>Following</button>
          </div>
          <div className="overflow-hidden rounded-2xl border border-white/[.08] bg-[#0e131d]">
            {loading || authLoading ? <div className="space-y-4 p-6"><div className="h-4 w-32 animate-pulse rounded bg-white/[.06]"/><div className="h-16 animate-pulse rounded bg-white/[.04]"/><div className="h-16 animate-pulse rounded bg-white/[.04]"/></div> : posts.length ? posts.map(post => <div key={post.id}><PostCard post={post} onLike={toggleLike} onComment={setReplyingTo} onReport={reportPost}/>{replyingTo?.id === post.id && <div className="px-4 pb-4"><CommentsPanel post={post} onClose={() => setReplyingTo(null)} onCountChange={updateCommentCount}/></div>}</div>) : <div className="px-5 py-14 text-center"><div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-white/[.08] bg-white/[.03]"><Users size={20} className="text-zinc-500"/></div><p className="mt-4 text-sm font-medium">{notice ? 'Community feed unavailable' : 'It is quiet here for now'}</p><p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-zinc-600">{notice || 'Be among the first to share something with the world.'}</p>{notice && <button type="button" onClick={() => void loadFeed()} className="mt-4 rounded-full border border-white/[.12] px-4 py-2 text-xs text-zinc-300">Try again</button>}</div>}
          </div>
        </section>
        <aside className="hidden space-y-4 lg:block">
          <div className="rounded-2xl border border-white/[.08] bg-[#111722] p-5"><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-zinc-600">Welcome to Zexilla</p><h2 className="mt-3 text-lg font-semibold leading-6">Your voice belongs here.</h2><p className="mt-2 text-xs leading-5 text-zinc-500">Follow people, share what you are making and find conversations beyond your timeline.</p><Link to="/signup" className="mt-4 inline-flex items-center gap-2 text-xs text-zinc-200 hover:text-white">Create your account <ArrowUp size={13}/></Link></div>
          <div className="rounded-2xl border border-white/[.08] bg-[#111722] p-5"><p className="text-xs font-semibold">Your AI workspace</p><p className="mt-1 text-[11px] leading-5 text-zinc-500">Need help creating a post, image or idea? Zexilla AI is one tap away.</p><Link to="/assistant" className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/[.1] px-3 py-2 text-[10px] text-zinc-300"><Sparkles size={13}/> Open AI chat</Link></div>
          <p className="px-2 text-[10px] leading-5 text-zinc-700">Be respectful. You can block, report and manage your privacy as community safety tools are rolled out.</p>
        </aside>
      </main>
    </SocialFrame>
  );
}


function AutoPlaySocialVideo({ src }: { src: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = videoRef.current;
    if (!video || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) void video.play().catch(() => undefined);
        else video.pause();
      }
    }, { threshold: [0, 0.6, 1] });
    observer.observe(video);
    return () => { observer.disconnect(); video.pause(); };
  }, []);
  return <video ref={videoRef} src={src} controls muted loop playsInline preload="metadata" className="max-h-[76dvh] w-full bg-black object-contain"/>;
}

export function VideosPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  const loadVideos = useCallback(async () => {
    setLoading(true);
    setNotice('');
    try {
      const { data, error } = await getSupabase().from('social_post_feed').select('*').order('created_at', { ascending: false }).limit(100);
      if (error) throw error;
      const rows = ((data || []) as FeedPost[]).filter(post => Array.isArray(post.media) && post.media.some(item => item.type.startsWith('video/')));
      if (user && rows.length) {
        const { data: likes, error: likesError } = await getSupabase().from('post_likes').select('post_id').eq('user_id', user.id).in('post_id', rows.map(post => post.id));
        if (likesError) throw likesError;
        const liked = new Set((likes || []).map(row => row.post_id));
        rows.forEach(post => { post.liked = liked.has(post.id); });
      }
      setPosts(rows);
    } catch (error) {
      setPosts([]);
      setNotice(errorMessage(error, 'Could not load videos.'));
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => { void loadVideos(); }, [loadVideos]);

  const toggleLike = async (post: FeedPost) => {
    if (!user) { navigate('/login'); return; }
    const liked = !post.liked;
    setPosts(current => current.map(item => item.id === post.id ? { ...item, liked, likes_count: Math.max(0, item.likes_count + (liked ? 1 : -1)) } : item));
    const result = liked
      ? await getSupabase().from('post_likes').insert({ post_id: post.id, user_id: user.id })
      : await getSupabase().from('post_likes').delete().eq('post_id', post.id).eq('user_id', user.id);
    if (result.error) void loadVideos();
  };

  const report = async (post: FeedPost) => {
    if (!user) { navigate('/login'); return; }
    const details = window.prompt('Tell us why this video should be reviewed.');
    if (details === null) return;
    const { error } = await getSupabase().from('content_reports').insert({ reporter_id: user.id, target_type: 'post', target_id: post.id, reason: 'other', details: details.trim().slice(0, 1000) });
    setNotice(error ? errorMessage(error, 'Could not submit your report.') : 'Your report has been submitted for review.');
  };

  return (
    <SocialFrame>
      <main className="mx-auto max-w-[720px] px-3 py-5 pb-10 sm:px-6">
        <section className="relative mb-6 min-h-[210px] overflow-hidden rounded-2xl border border-white/[.09] bg-[#111722] sm:min-h-[260px]">
          <img src="https://images.pexels.com/photos/36729918/pexels-photo-36729918.jpeg?auto=compress&cs=tinysrgb&w=1600" alt="Friends enjoying a shared moment outdoors" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-center"/>
          <div className="absolute inset-0 bg-gradient-to-r from-[#080a10]/95 via-[#080a10]/65 to-[#080a10]/10"/>
          <div className="relative flex min-h-[210px] max-w-xl flex-col items-start justify-center p-5 sm:min-h-[260px] sm:p-8">
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-blue-200">Watch and discover</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-[-.06em] text-white sm:text-4xl">Discover videos from your community</h1>
            <p className="mt-3 max-w-sm text-xs leading-5 text-zinc-300 sm:text-sm">Watch real moments, meet new creators and share videos with people who care about what you make.</p>
            <Link to="/social" className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full bg-blue-500 px-4 text-xs font-bold text-white transition hover:bg-blue-400">Share a video <Video size={14}/></Link>
          </div>
        </section>
        {loading || authLoading ? <div className="h-[65dvh] animate-pulse rounded-2xl bg-white/[.04]"/> : posts.length ? (
          <div className="grid snap-y snap-proximity gap-5 md:grid-cols-1">
            {posts.flatMap(post => post.media.filter(item => item.type.startsWith('video/')).map((item, index) => (
              <article key={post.id + '-' + index} className="snap-start overflow-hidden rounded-2xl border border-white/[.08] bg-[#111722]">
                <div className="bg-black"><AutoPlaySocialVideo src={item.url}/></div>
                <div className="p-4">
                  <div className="flex items-center gap-2">
                    <Avatar name={post.author_display_name} url={post.author_avatar_url} size="h-8 w-8"/>
                    <div className="min-w-0 flex-1"><Link to={'/u/' + post.author_username} className="block truncate text-xs font-semibold hover:underline">{post.author_display_name}</Link><p className="text-[10px] text-zinc-600">@{post.author_username} · {timeAgo(post.created_at)}</p></div>
                    <button type="button" onClick={() => void report(post)} className="text-zinc-600 hover:text-rose-300" aria-label="Report video"><Flag size={15}/></button>
                  </div>
                  {post.body && <p className="mt-3 whitespace-pre-wrap break-words text-xs leading-5 text-zinc-300">{post.body}</p>}
                  <div className="mt-3 flex items-center gap-5">
                    <button type="button" onClick={() => void toggleLike(post)} aria-pressed={!!post.liked} className={post.liked ? 'inline-flex items-center gap-1.5 text-xs text-rose-400' : 'inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-rose-300'}><Heart size={15} fill={post.liked ? 'currentColor' : 'none'}/>{post.likes_count}</button>
                    <Link to={'/social?post=' + post.id} className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-white"><MessageCircle size={15}/>{post.comments_count}</Link>
                    <button type="button" onClick={() => { void navigator.clipboard?.writeText(window.location.origin + '/social?post=' + post.id); }} className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-white"><Share2 size={14}/>Share</button>
                  </div>
                </div>
              </article>
            )))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/[.08] bg-[#111722] px-5 py-16 text-center">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-white/[.08] bg-white/[.03]"><ImageIcon size={20} className="text-zinc-500"/></div>
            <p className="mt-4 text-sm font-medium">{notice ? 'Videos unavailable' : 'No videos yet'}</p>
            <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-zinc-600">{notice || 'Share the first short video with the Zexilla community.'}</p>
            {notice ? <button type="button" onClick={() => void loadVideos()} className="mt-4 rounded-full border border-white/[.12] px-4 py-2 text-xs text-zinc-300">Try again</button> : <Link to="/social" className="mt-4 inline-flex rounded-full bg-white px-4 py-2 text-xs font-semibold text-black">Create a video post</Link>}
          </div>
        )}
      </main>
    </SocialFrame>
  );
}

export function SocialProfilePage() {
  const { username = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [handle, setHandle] = useState('');
  const [bio, setBio] = useState('');
  const [website, setWebsite] = useState('');
  const [replyingTo, setReplyingTo] = useState<FeedPost | null>(null);
  const updateProfileCommentCount = useCallback((postId: string, count: number) => setPosts(current => current.map(item => item.id === postId ? { ...item, comments_count: count } : item)), []);
  const avatarInput = useRef<HTMLInputElement>(null);
  const isOwn = !!user && profile?.id === user.id;

  const load = useCallback(async () => {
    setLoading(true); setNotice('');
    const supabase = getSupabase();
    try {
      const { data: found, error } = await supabase.from('profiles').select('id,username,display_name,bio,avatar_url,website').eq('username', username.toLowerCase()).maybeSingle();
      if (error) throw error;
      if (!found) { setProfile(null); setPosts([]); setLoading(false); return; }
      const nextProfile = found as Profile;
      setProfile(nextProfile);
      setDisplayName(nextProfile.display_name); setHandle(nextProfile.username); setBio(nextProfile.bio || ''); setWebsite(nextProfile.website || '');
      const { data: feed, error: feedError } = await supabase.from('social_post_feed').select('*').eq('author_id', nextProfile.id).order('created_at', { ascending: false }).limit(50);
      if (feedError) throw feedError;
      const rows = (feed || []) as FeedPost[];
      if (user && rows.length) {
        const { data: likes } = await supabase.from('post_likes').select('post_id').eq('user_id', user.id).in('post_id', rows.map(post => post.id));
        const liked = new Set((likes || []).map(row => row.post_id));
        rows.forEach(post => { post.liked = liked.has(post.id); });
      }
      setPosts(rows);
      if (user && user.id !== nextProfile.id) {
        const { data: relation, error: followError } = await supabase.from('follows').select('follower_id').eq('follower_id', user.id).eq('following_id', nextProfile.id).maybeSingle();
        if (followError) throw followError;
        setFollowing(!!relation);
        const { data: blockRelation, error: blockError } = await supabase.from('user_blocks').select('blocker_id').eq('blocker_id', user.id).eq('blocked_id', nextProfile.id).maybeSingle();
        if (blockError) throw blockError;
        setBlocked(!!blockRelation);
      }
    } catch (error) { setNotice(errorMessage(error, 'Could not load this profile.')); }
    finally { setLoading(false); }
  }, [username, user?.id]);

  useEffect(() => { void load(); }, [load]);

  const toggleFollow = async () => {
    if (!user || !profile) { navigate('/login'); return; }
    const next = !following;
    setFollowing(next);
    const result = next
      ? await getSupabase().from('follows').insert({ follower_id: user.id, following_id: profile.id })
      : await getSupabase().from('follows').delete().eq('follower_id', user.id).eq('following_id', profile.id);
    if (result.error) { setFollowing(!next); setNotice(errorMessage(result.error, 'Could not update follow.')); }
  };

  const toggleBlock = async () => {
    if (!user || !profile) { navigate('/login'); return; }
    const next = !blocked;
    setBlocked(next);
    const result = next
      ? await getSupabase().from('user_blocks').insert({ blocker_id: user.id, blocked_id: profile.id })
      : await getSupabase().from('user_blocks').delete().eq('blocker_id', user.id).eq('blocked_id', profile.id);
    if (result.error) { setBlocked(!next); setNotice(errorMessage(result.error, 'Could not update your block list.')); }
    else if (next) {
      await getSupabase().from('follows').delete().eq('follower_id', user.id).eq('following_id', profile.id);
      setFollowing(false);
    }
  };

  const reportProfile = async () => {
    if (!user || !profile) { navigate('/login'); return; }
    const details = window.prompt('Tell us why this profile should be reviewed. Please do not include private information.');
    if (details === null) return;
    const { error } = await getSupabase().from('content_reports').insert({ reporter_id: user.id, target_type: 'profile', target_id: profile.id, reason: 'other', details: details.trim().slice(0, 1000) });
    setNotice(error ? errorMessage(error, 'Could not submit your report.') : 'Thanks. Your report has been submitted for review.');
  };

  const reportPost = async (post: FeedPost) => {
    if (!user) { navigate('/login'); return; }
    const details = window.prompt('Tell us why this post should be reviewed. Please do not include private information.');
    if (details === null) return;
    const { error } = await getSupabase().from('content_reports').insert({ reporter_id: user.id, target_type: 'post', target_id: post.id, reason: 'other', details: details.trim().slice(0, 1000) });
    setNotice(error ? errorMessage(error, 'Could not submit your report.') : 'Thanks. Your report has been submitted for review.');
  };

  const saveProfile = async () => {
    if (!user || !profile) return;
    const nextHandle = normalizeUsername(handle);
    if (!isValidUsername(nextHandle)) { setNotice('Usernames must be 3–24 characters and use letters, numbers, underscores or hyphens.'); return; }
    if (!displayName.trim() || displayName.trim().length > 50 || bio.length > 160) { setNotice('Check your display name and 160-character bio limit.'); return; }
    setSaving(true); setNotice('');
    const { data, error } = await getSupabase().from('profiles').update({ username: nextHandle, display_name: displayName.trim(), bio: bio.trim(), website: website.trim() || null, updated_at: new Date().toISOString() }).eq('id', user.id).select('id,username,display_name,bio,avatar_url,website').single();
    if (error) setNotice(/duplicate|unique/i.test(error.message) ? 'That username is already taken.' : errorMessage(error, 'Could not save your profile.'));
    else { setProfile(data as Profile); setEditing(false); navigate(`/u/${nextHandle}`, { replace: true }); }
    setSaving(false);
  };

  const uploadAvatar = async (file?: File) => {
    if (!user || !file || !profile) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) { setNotice('Choose a JPG, PNG or WebP image under 5 MB.'); return; }
    setSaving(true); setNotice('');
    const path = `${user.id}/avatar-${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`;
    const supabase = getSupabase();
    const { error: uploadError } = await supabase.storage.from('social-media').upload(path, file, { upsert: false, contentType: file.type });
    if (uploadError) { setNotice(errorMessage(uploadError, 'Could not upload your profile photo.')); setSaving(false); return; }
    const { data } = supabase.storage.from('social-media').getPublicUrl(path);
    const { data: updated, error } = await supabase.from('profiles').update({ avatar_url: data.publicUrl }).eq('id', user.id).select('id,username,display_name,bio,avatar_url,website').single();
    if (error) setNotice(errorMessage(error, 'Photo uploaded, but profile could not be updated.'));
    else setProfile(updated as Profile);
    setSaving(false);
  };

  return (
    <SocialFrame active="profile" profile={profile}>
      <main className="mx-auto max-w-[920px] px-3 py-5 sm:px-6 sm:py-8">
        <Link to="/social" className="mb-5 inline-flex items-center gap-2 text-xs text-zinc-500 hover:text-white"><ArrowLeft size={14}/> Back to community</Link>
        {loading ? <div className="h-48 animate-pulse rounded-2xl bg-white/[.04]"/> : !profile ? <div className="rounded-2xl border border-white/[.08] bg-[#111722] px-5 py-14 text-center"><p className="text-sm font-medium">{notice ? 'Profile temporarily unavailable' : 'Profile not found'}</p><p className="mt-2 text-xs text-zinc-600">{notice || 'This account may not exist.'}</p><Link to="/social" className="mt-4 inline-block text-xs text-zinc-300">Return to the feed</Link></div> : <>
          <section className="overflow-hidden rounded-2xl border border-white/[.08] bg-[#111722]">
            <div aria-hidden="true" className="h-28 bg-[radial-gradient(ellipse_at_75%_25%,rgba(96,165,250,.55),transparent_40%),radial-gradient(ellipse_at_15%_80%,rgba(139,92,246,.3),transparent_42%),linear-gradient(120deg,#172033,#20283a_55%,#151b28)] sm:h-36"/>
            <div className="p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-4"><div className="relative"><Avatar name={profile.display_name} url={profile.avatar_url} size="h-20 w-20 sm:h-24 sm:w-24"/>{isOwn && <button type="button" onClick={() => avatarInput.current?.click()} title="Change profile photo" className="absolute -bottom-1 -right-1 grid h-8 w-8 place-items-center rounded-full border border-[#0c0c0f] bg-white text-black"><Camera size={14}/></button>}<input ref={avatarInput} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={event => void uploadAvatar(event.target.files?.[0])}/></div><div className="min-w-0"><h1 className="truncate text-xl font-semibold tracking-[-.04em]">{profile.display_name}</h1><p className="mt-1 text-xs text-zinc-500">@{profile.username}</p><p className="mt-2 text-[11px] text-zinc-600">Zexilla member</p></div></div>
              {isOwn ? <button type="button" onClick={() => setEditing(value => !value)} className="rounded-full border border-white/[.13] px-4 py-2 text-xs text-zinc-200 hover:bg-white/[.05]">{editing ? 'Cancel' : 'Edit profile'}</button> : <div className="flex flex-wrap gap-2">{user ? <><button type="button" onClick={() => void toggleFollow()} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ${following ? 'border border-white/[.15] text-zinc-200' : 'bg-white text-black'}`}>{following ? <Check size={13}/> : <UserPlus size={13}/>} {following ? 'Following' : 'Follow'}</button><button type="button" onClick={() => void toggleBlock()} className="rounded-full border border-white/[.13] px-3 py-2 text-xs text-zinc-300">{blocked ? 'Unblock' : 'Block'}</button><button type="button" onClick={() => void reportProfile()} className="rounded-full border border-white/[.13] px-3 py-2 text-xs text-zinc-300">Report</button></> : <Link to="/login" className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-black">Follow</Link>}</div>}
            </div>
            {profile.bio && <p className="mt-5 max-w-2xl whitespace-pre-wrap text-sm leading-6 text-zinc-300">{profile.bio}</p>}
            {profile.website && <a href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`} target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs text-sky-300 hover:underline">{profile.website}</a>}
            {editing && isOwn && <div className="mt-6 grid gap-3 border-t border-white/[.08] pt-5"><label className="grid gap-1.5 text-[11px] text-zinc-500">Display name<input value={displayName} onChange={event => setDisplayName(event.target.value)} maxLength={50} className="rounded-xl border border-white/[.1] bg-black/30 px-3 py-2.5 text-sm text-white outline-none"/></label><label className="grid gap-1.5 text-[11px] text-zinc-500">Username<input value={handle} onChange={event => setHandle(event.target.value)} maxLength={24} className="rounded-xl border border-white/[.1] bg-black/30 px-3 py-2.5 text-sm text-white outline-none"/></label><label className="grid gap-1.5 text-[11px] text-zinc-500">Bio<textarea value={bio} onChange={event => setBio(event.target.value.slice(0, 160))} rows={3} className="rounded-xl border border-white/[.1] bg-black/30 px-3 py-2.5 text-sm text-white outline-none"/></label><label className="grid gap-1.5 text-[11px] text-zinc-500">Website<input value={website} onChange={event => setWebsite(event.target.value)} placeholder="https://" className="rounded-xl border border-white/[.1] bg-black/30 px-3 py-2.5 text-sm text-white outline-none"/></label><div className="flex items-center justify-between"><span className="text-[10px] text-zinc-600">{bio.length}/160 characters</span><button type="button" onClick={() => void saveProfile()} disabled={saving} className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-black disabled:opacity-40">{saving ? 'Saving…' : 'Save profile'}</button></div></div>}
            </div>
          </section>
          {notice && <p role="alert" className="mt-3 text-xs text-rose-300">{notice}</p>}
          <div className="mt-6 overflow-hidden rounded-2xl border border-white/[.08] bg-[#0e131d]"><div className="border-b border-white/[.07] px-5 py-4"><h2 className="text-xs font-semibold">Posts</h2></div>{posts.length ? posts.map(post => <div key={post.id}><PostCard post={post} onReport={reportPost} onLike={async item => { if (!user) { navigate('/login'); return; } const liked = !item.liked; setPosts(current => current.map(p => p.id === item.id ? { ...p, liked, likes_count: Math.max(0, p.likes_count + (liked ? 1 : -1)) } : p)); const result = liked ? await getSupabase().from('post_likes').insert({ post_id: item.id, user_id: user.id }) : await getSupabase().from('post_likes').delete().eq('post_id', item.id).eq('user_id', user.id); if (result.error) void load(); }} onComment={setReplyingTo}/>{replyingTo?.id === post.id && <div className="px-4 pb-4"><CommentsPanel post={post} onClose={() => setReplyingTo(null)} onCountChange={updateProfileCommentCount}/></div>})</div>) : <div className="px-5 py-12 text-center text-xs text-zinc-600">No posts yet.</div>}</div>
        </>}
      </main>
    </SocialFrame>
  );
}

export default SocialPage;
