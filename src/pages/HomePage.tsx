import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  Image as ImageIcon,
  MessageCircle,
  Play,
  Share2,
  Users,
  Video,
  Verified,
  Camera
} from 'lucide-react';
import { BrandMark } from '../components/brand-mark';
import { useAuth } from '../lib/auth-context';

function Avatar({ initials, tone = 'bg-slate-700' }: { initials: string; tone?: string }) {
  return (
    <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white ${tone}`}>
      {initials}
    </div>
  );
}

/** Visual media tiles — pure CSS gradients stand in for live photos/videos on the marketing page */
const mediaWall = [
  { kind: 'photo', ratio: 'aspect-[4/5]', tone: 'from-rose-600 via-orange-500 to-amber-400', label: 'Golden hour', user: 'Maya' },
  { kind: 'video', ratio: 'aspect-[9/16]', tone: 'from-indigo-700 via-violet-600 to-fuchsia-500', label: 'Studio session', user: 'Kai' },
  { kind: 'photo', ratio: 'aspect-square', tone: 'from-emerald-700 via-teal-600 to-cyan-500', label: 'Weekend market', user: 'Amara' },
  { kind: 'video', ratio: 'aspect-[4/5]', tone: 'from-sky-700 via-blue-600 to-indigo-500', label: 'City walk', user: 'Noah' },
  { kind: 'photo', ratio: 'aspect-[4/5]', tone: 'from-fuchsia-700 via-pink-600 to-rose-500', label: 'Friends', user: 'Joy' },
  { kind: 'photo', ratio: 'aspect-square', tone: 'from-amber-700 via-orange-600 to-red-500', label: 'Food diary', user: 'Daniel' },
  { kind: 'video', ratio: 'aspect-[9/16]', tone: 'from-slate-700 via-zinc-600 to-neutral-500', label: 'Night drive', user: 'Lina' },
  { kind: 'photo', ratio: 'aspect-[4/5]', tone: 'from-lime-700 via-green-600 to-emerald-500', label: 'Park day', user: 'Chris' },
  { kind: 'photo', ratio: 'aspect-square', tone: 'from-blue-800 via-sky-600 to-cyan-400', label: 'Ocean', user: 'Sofia' }
] as const;

function MediaTile({
  kind,
  ratio,
  tone,
  label,
  user
}: {
  kind: 'photo' | 'video';
  ratio: string;
  tone: string;
  label: string;
  user: string;
}) {
  return (
    <div className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br ${tone} ${ratio} shadow-lg`}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(255,255,255,.22),transparent_50%)]" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
      {kind === 'video' && (
        <div className="absolute inset-0 grid place-items-center">
          <span className="grid h-12 w-12 place-items-center rounded-full border border-white/30 bg-black/30 backdrop-blur-sm">
            <Play size={22} fill="white" className="text-white" />
          </span>
        </div>
      )}
      <div className="absolute bottom-0 left-0 right-0 p-3">
        <p className="text-[11px] font-semibold text-white">{label}</p>
        <p className="text-[10px] text-white/70">@{user.toLowerCase()}</p>
      </div>
    </div>
  );
}

function FeedMockCard() {
  return (
    <article className="overflow-hidden rounded-2xl border border-white/10 bg-[#111722]">
      <div className="flex items-center gap-2.5 px-4 py-3">
        <Avatar initials="M" tone="bg-violet-700" />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold">
            Maya Okafor <Verified className="ml-0.5 inline text-sky-400" size={12} />
          </p>
          <p className="text-[11px] text-zinc-500">@maya.creates · 12 min</p>
        </div>
      </div>
      <p className="px-4 pb-3 text-[14px] leading-relaxed text-zinc-200">
        Shared this from the weekend. Photos and short clips from friends — this is how ZEXILLA feels.
      </p>
      <div className="grid grid-cols-2 gap-0.5 bg-black">
        <div className="aspect-square bg-gradient-to-br from-rose-500 to-orange-400" />
        <div className="aspect-square bg-gradient-to-br from-sky-600 to-indigo-700 relative">
          <span className="absolute inset-0 grid place-items-center">
            <Play size={28} fill="white" className="text-white/90" />
          </span>
        </div>
        <div className="aspect-square bg-gradient-to-br from-emerald-600 to-teal-500" />
        <div className="aspect-square bg-gradient-to-br from-fuchsia-600 to-pink-500" />
      </div>
      <div className="flex items-center justify-between px-4 py-3 text-[12px] text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <Heart size={15} /> 248
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MessageCircle size={15} /> 36
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Share2 size={15} /> Share
        </span>
      </div>
    </article>
  );
}

function PublicHome() {
  return (
    <main className="min-h-screen bg-black text-white selection:bg-blue-500/30">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-white/[.08] bg-black/90 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:h-16 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5" aria-label="ZEXILLA home">
            <BrandMark size={32} />
            <span className="text-[15px] font-extrabold tracking-[-.04em]">ZEXILLA</span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            <a href="#feed" className="rounded-full px-3.5 py-2 text-[13px] text-zinc-400 hover:bg-white/[.06] hover:text-white">
              Feed
            </a>
            <a href="#photos" className="rounded-full px-3.5 py-2 text-[13px] text-zinc-400 hover:bg-white/[.06] hover:text-white">
              Photos
            </a>
            <a href="#videos" className="rounded-full px-3.5 py-2 text-[13px] text-zinc-400 hover:bg-white/[.06] hover:text-white">
              Videos
            </a>
            <Link to="/discover" className="rounded-full px-3.5 py-2 text-[13px] text-zinc-400 hover:bg-white/[.06] hover:text-white">
              People
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/login" className="rounded-full px-3.5 py-2 text-[13px] font-medium text-zinc-300 hover:text-white">
              Log in
            </Link>
            <Link
              to="/signup"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#1877F2] px-4 text-[13px] font-bold text-white hover:bg-[#166fe5]"
            >
              Join ZEXILLA
            </Link>
          </div>
        </div>
      </header>

      {/* Hero — Facebook-style: outcome + media */}
      <section className="border-b border-white/[.06]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:py-16">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.04] px-3 py-1.5 text-[11px] font-semibold text-zinc-300">
              <Camera size={13} /> Photos · Videos · Friends
            </p>
            <h1 className="text-[2.5rem] font-extrabold leading-[1.05] tracking-[-.04em] sm:text-5xl lg:text-[3.4rem]">
              See photos and videos from people you care about
            </h1>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-zinc-400">
              ZEXILLA is a place to share everyday moments, scroll a feed of friends, and discover new voices — simple,
              visual, and built for community.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/signup"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#1877F2] px-6 text-[14px] font-bold text-white hover:bg-[#166fe5]"
              >
                Create account <ArrowRight size={16} />
              </Link>
              <Link
                to="/social"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/15 px-6 text-[14px] font-semibold hover:bg-white/[.06]"
              >
                Open the feed <ArrowUpRight size={15} />
              </Link>
            </div>
            <p className="mt-4 text-[12px] text-zinc-600">Free · Share photos and video · Find people</p>
          </div>

          <div id="feed" className="space-y-3">
            <FeedMockCard />
            <div className="flex gap-2 overflow-hidden rounded-2xl border border-white/10 bg-[#111722] p-2">
              {['Stories', 'Photos', 'Videos', 'Friends'].map((t, i) => (
                <span
                  key={t}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${i === 0 ? 'bg-white text-black' : 'text-zinc-400'}`}
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Scrolling photo / video wall */}
      <section id="photos" className="border-b border-white/[.06] bg-[#0a0a0c]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[.18em] text-[#1877F2]">Moments</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Photos and videos that feel alive</h2>
              <p className="mt-2 max-w-lg text-[14px] text-zinc-500">
                Scroll a visual feed — grids of photos, short clips, and stories from people around you.
              </p>
            </div>
            <Link to="/videos" className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#1877F2] hover:underline">
              Watch videos <Video size={15} />
            </Link>
          </div>

          {/* Horizontal scroll strip — phone-friendly */}
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
            {mediaWall.slice(0, 5).map((m) => (
              <div key={m.label + m.user} className="w-[42vw] max-w-[200px] shrink-0 sm:w-[180px]">
                <MediaTile {...m} />
              </div>
            ))}
          </div>

          {/* Masonry-style grid on larger screens */}
          <div className="mt-6 hidden gap-3 sm:grid sm:grid-cols-3 lg:grid-cols-4">
            {mediaWall.map((m) => (
              <MediaTile key={m.label + m.user + 'g'} {...m} />
            ))}
          </div>
        </div>
      </section>

      {/* Video focus strip */}
      <section id="videos" className="border-b border-white/[.06]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className={`relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-b ${
                    ['from-violet-700 to-indigo-900', 'from-rose-600 to-orange-700', 'from-cyan-700 to-blue-900'][i]
                  } aspect-[9/16]`}
                >
                  <div className="absolute inset-0 grid place-items-center">
                    <Play size={28} fill="white" className="text-white/90" />
                  </div>
                  <p className="absolute bottom-2 left-2 right-2 text-[10px] font-medium text-white/90">Clip {i + 1}</p>
                </div>
              ))}
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[.18em] text-[#1877F2]">Watch</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Short videos in your feed</h2>
              <p className="mt-3 text-[14px] leading-relaxed text-zinc-500">
                Catch up on clips from friends and creators without leaving the timeline. Post your own photos and
                videos in a few taps.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/signup"
                  className="inline-flex h-11 items-center rounded-full bg-[#1877F2] px-5 text-[13px] font-bold text-white hover:bg-[#166fe5]"
                >
                  Start sharing
                </Link>
                <Link
                  to="/videos"
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 px-5 text-[13px] font-semibold hover:bg-white/[.06]"
                >
                  <Play size={14} /> Open videos
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Simple pillars — no AI */}
      <section className="border-b border-white/[.06] bg-[#0a0a0c]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Built around people and media</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Users, title: 'Friends & community', body: 'Follow people you know and discover new ones.' },
              { icon: ImageIcon, title: 'Photo posts', body: 'Share single shots or multi-photo grids in the feed.' },
              { icon: Video, title: 'Videos', body: 'Watch and post short clips that play right in the timeline.' },
              { icon: MessageCircle, title: 'Reactions', body: 'Like, comment and share moments that matter.' }
            ].map(({ icon: Icon, title, body }) => (
              <article key={title} className="rounded-2xl border border-white/[.08] bg-[#111722] p-5">
                <div className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-[#1877F2]/15 text-[#1877F2]">
                  <Icon size={18} />
                </div>
                <h3 className="text-[15px] font-semibold">{title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-500">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-b border-white/[.06]">
        <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">Join ZEXILLA</h2>
          <p className="mx-auto mt-3 max-w-md text-[14px] text-zinc-500">
            Create your free account, open the feed, and share your first photo or video.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/signup"
              className="inline-flex h-12 items-center rounded-full bg-[#1877F2] px-7 text-[14px] font-bold text-white hover:bg-[#166fe5]"
            >
              Sign up
            </Link>
            <Link
              to="/login"
              className="inline-flex h-12 items-center rounded-full border border-white/15 px-7 text-[14px] font-semibold hover:bg-white/[.06]"
            >
              Log in
            </Link>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-[12px] text-zinc-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2">
          <BrandMark size={22} />
          <span className="font-bold text-zinc-300">ZEXILLA</span>
        </div>
        <p>© {new Date().getFullYear()} ZEXILLA. Connect. Share. Grow.</p>
        <div className="flex flex-wrap gap-4">
          <Link to="/social" className="hover:text-white">
            Feed
          </Link>
          <Link to="/discover" className="hover:text-white">
            People
          </Link>
          <Link to="/videos" className="hover:text-white">
            Videos
          </Link>
          <Link to="/login" className="hover:text-white">
            Log in
          </Link>
        </div>
      </footer>
    </main>
  );
}

export function HomePage() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-black text-zinc-500">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-[#1877F2]" />
          <span className="text-xs">Loading ZEXILLA…</span>
        </div>
      </div>
    );
  }
  if (user) return <Navigate to="/social" replace />;
  return <PublicHome />;
}

export default HomePage;
