import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Users,
  Image as ImageIcon,
  MessageCircle,
  Sparkles,
  Bell,
  Heart,
  Share2,
  Bookmark,
  Verified,
  ArrowRight,
  Globe2,
  Briefcase
} from 'lucide-react';
import { BrandMark } from '../components/brand-mark';
import { useAuth } from '../lib/auth-context';

const features = [
  {
    icon: Users,
    title: 'Your network',
    body: 'Follow people you care about. See posts, updates and conversations in one home feed.'
  },
  {
    icon: ImageIcon,
    title: 'Stories & media',
    body: 'Share moments that last 24 hours, plus photos and video that stay on your profile.'
  },
  {
    icon: MessageCircle,
    title: 'Messages',
    body: 'Private chats and group conversations — stay close without leaving the app.'
  },
  {
    icon: Sparkles,
    title: 'ZEXILLA AI',
    body: 'Write captions, research ideas and create content with AI built into the product.'
  },
  {
    icon: Briefcase,
    title: 'Creator profiles',
    body: 'Professional presence with bio, links, followers and pinned posts — built to grow.'
  },
  {
    icon: Bell,
    title: 'Stay in the loop',
    body: 'Reactions, comments and notifications so nothing important slips by.'
  }
] as const;

function FeedPreviewCard() {
  return (
    <div className="overflow-hidden rounded-[28px] border border-white/[.08] bg-[#0c0c0f] shadow-[0_40px_120px_rgba(0,0,0,.55)]">
      <div className="flex gap-3 overflow-hidden border-b border-white/[.06] px-4 py-3">
        {['You', 'Maya', 'Kai', 'Amara', 'Noah'].map((name, i) => (
          <div key={name} className="flex w-14 shrink-0 flex-col items-center gap-1">
            <div
              className={`grid h-14 w-14 place-items-center rounded-full p-[2px] ${
                i === 0
                  ? 'bg-white/20'
                  : 'bg-gradient-to-tr from-white via-zinc-400 to-zinc-600'
              }`}
            >
              <div className="grid h-full w-full place-items-center rounded-full bg-[#1a1a1e] text-[11px] font-semibold text-zinc-200 ring-2 ring-[#0c0c0f]">
                {name[0]}
              </div>
            </div>
            <span className="w-full truncate text-center text-[9px] text-zinc-500">{name}</span>
          </div>
        ))}
      </div>

      <div className="px-4 py-4">
        <div className="mb-3 flex items-center gap-2.5">
          <div className="grid h-10 w-10 place-items-center rounded-full bg-[#25252a] text-sm font-semibold text-zinc-300">
            Z
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 text-[13px] font-semibold text-zinc-100">
              ZEXILLA
              <Verified size={12} className="text-zinc-400" />
            </div>
            <p className="text-[11px] text-zinc-500">@zexilla · Just now</p>
          </div>
        </div>
        <p className="text-[14px] leading-relaxed text-zinc-200">
          Welcome to ZEXILLA. A new place to connect, create and share — with AI when you need it.
        </p>
        <div className="mt-3 overflow-hidden rounded-2xl border border-white/[.06] bg-gradient-to-br from-zinc-800/80 to-black">
          <div className="flex aspect-[16/10] flex-col items-center justify-center gap-2 p-6 text-center">
            <BrandMark size={48} />
            <p className="text-[13px] font-medium text-zinc-300">Your feed starts here</p>
            <p className="max-w-[240px] text-[11px] text-zinc-500">
              Posts, stories and people you follow — all in one calm, dark timeline.
            </p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between text-zinc-500">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-[11px]">
              <Heart size={15} /> 128
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px]">
              <MessageCircle size={15} /> 14
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px]">
              <Share2 size={15} /> 9
            </span>
          </div>
          <Bookmark size={15} />
        </div>
      </div>
    </div>
  );
}

function PublicHome() {
  return (
    <main className="min-h-screen bg-[#050506] text-zinc-100 selection:bg-white/12">
      <header className="sticky top-0 z-40 border-b border-white/[.06] bg-[#050506]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:h-16 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <BrandMark size={32} className="logo-mark" />
            <span className="text-[15px] font-semibold tracking-[-0.03em]">ZEXILLA</span>
          </Link>

          <nav className="hidden items-center gap-6 text-[13px] text-zinc-500 md:flex">
            <a href="#feed" className="hover:text-white">
              Feed
            </a>
            <a href="#features" className="hover:text-white">
              Features
            </a>
            <a href="#creators" className="hover:text-white">
              Creators
            </a>
            <Link to="/pricing" className="hover:text-white">
              Pricing
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="rounded-full px-3.5 py-2 text-[13px] font-medium text-zinc-300 transition hover:bg-white/[.06] hover:text-white"
            >
              Log in
            </Link>
            <Link
              to="/signup"
              className="rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-black transition hover:bg-zinc-200"
            >
              Join ZEXILLA
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-white/[.05]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(255,255,255,0.06),_transparent_55%)]" />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-24">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/[.08] bg-white/[.03] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-400">
              <Globe2 size={12} /> Social · Creators · AI
            </p>
            <h1 className="text-[2.35rem] font-semibold leading-[1.08] tracking-[-0.04em] text-white sm:text-5xl lg:text-[3.25rem]">
              Connect, create
              <br className="hidden sm:block" /> and share on ZEXILLA
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-zinc-400 sm:text-base">
              A modern social network for posts, stories and conversations — with AI to help you write,
              research and create. Built for people and creators.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/signup"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[14px] font-semibold text-black transition hover:bg-zinc-200"
              >
                Create free account
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/login"
                className="inline-flex h-12 items-center rounded-full border border-white/[.12] px-6 text-[14px] font-medium text-zinc-200 transition hover:bg-white/[.05]"
              >
                Log in
              </Link>
            </div>
            <p className="mt-5 text-[12px] text-zinc-600">
              Free to join · No credit card · Open the feed in seconds
            </p>
          </div>

          <div id="feed" className="relative">
            <FeedPreviewCard />
            <div className="pointer-events-none absolute -inset-4 -z-10 rounded-[36px] bg-white/[.03] blur-2xl" />
          </div>
        </div>
      </section>

      <section className="border-b border-white/[.05] bg-[#08080a]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 py-8 sm:px-6">
          {[
            ['Home feed', 'Posts from people you follow'],
            ['24h stories', 'Share moments that fade'],
            ['Profiles', 'Grow your presence'],
            ['AI assist', 'Write and create faster']
          ].map(([title, sub]) => (
            <div key={title} className="min-w-[140px]">
              <p className="text-[13px] font-semibold text-zinc-100">{title}</p>
              <p className="mt-0.5 text-[11px] text-zinc-500">{sub}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="features" className="border-b border-white/[.05]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Everything you expect from a social app
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-zinc-500">
              Familiar patterns from the networks you already use — refined into one dark, calm
              experience with AI when you want it.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="rounded-2xl border border-white/[.07] bg-[#0c0c0f] p-5 transition hover:border-white/[.12]"
              >
                <div className="mb-3 grid h-10 w-10 place-items-center rounded-xl border border-white/[.08] bg-white/[.04] text-zinc-200">
                  <Icon size={18} />
                </div>
                <h3 className="text-[15px] font-semibold text-zinc-100">{title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-500">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="creators" className="border-b border-white/[.05]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-20">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Built for creators and professionals
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-zinc-500">
              Publish updates, pin your best work, grow followers and message collaborators. Use AI
              to draft posts and polish your voice — without leaving your profile.
            </p>
            <ul className="mt-6 space-y-3 text-[13px] text-zinc-400">
              {[
                'Public profiles with bio, links and media grid',
                'Follow graph — build an audience that compounds',
                'AI workspace for research, writing and ideas'
              ].map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/50" />
                  {item}
                </li>
              ))}
            </ul>
            <Link
              to="/signup"
              className="mt-8 inline-flex h-11 items-center rounded-full bg-white px-5 text-[13px] font-semibold text-black transition hover:bg-zinc-200"
            >
              Start your profile
            </Link>
          </div>
          <div className="rounded-[28px] border border-white/[.08] bg-[#0c0c0f] p-6">
            <div className="flex items-start gap-4">
              <div className="grid h-16 w-16 place-items-center rounded-full bg-[#1a1a1e] text-xl font-semibold text-zinc-200 ring-2 ring-white/10">
                Y
              </div>
              <div>
                <p className="text-lg font-semibold text-white">Your name</p>
                <p className="text-[13px] text-zinc-500">@username · Creator</p>
                <p className="mt-2 text-[13px] leading-relaxed text-zinc-400">
                  Tell the world what you make. Pin a post. Link your work. Let people follow along.
                </p>
                <div className="mt-4 flex gap-5 text-[12px]">
                  <span>
                    <strong className="text-zinc-100">0</strong>{' '}
                    <span className="text-zinc-500">posts</span>
                  </span>
                  <span>
                    <strong className="text-zinc-100">0</strong>{' '}
                    <span className="text-zinc-500">followers</span>
                  </span>
                  <span>
                    <strong className="text-zinc-100">0</strong>{' '}
                    <span className="text-zinc-500">following</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(255,255,255,0.05),_transparent_60%)]" />
        <div className="relative mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 sm:py-24">
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-4xl">
            Join ZEXILLA today
          </h2>
          <p className="mx-auto mt-3 max-w-md text-[14px] text-zinc-500">
            Open your feed, share your first post, and meet people creating in public — with AI at
            your side.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/signup"
              className="inline-flex h-12 items-center rounded-full bg-white px-7 text-[14px] font-semibold text-black transition hover:bg-zinc-200"
            >
              Join free
            </Link>
            <Link
              to="/social"
              className="inline-flex h-12 items-center rounded-full border border-white/[.12] px-7 text-[14px] font-medium text-zinc-200 transition hover:bg-white/[.05]"
            >
              Explore feed
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/[.06]">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2">
            <BrandMark size={22} />
            <span className="text-[13px] font-semibold">ZEXILLA</span>
          </div>
          <p className="text-[11px] text-zinc-600">© {new Date().getFullYear()} ZEXILLA. Connect. Create. Share.</p>
          <div className="flex gap-4 text-[12px] text-zinc-500">
            <Link to="/pricing" className="hover:text-white">
              Pricing
            </Link>
            <Link to="/login" className="hover:text-white">
              Log in
            </Link>
            <Link to="/signup" className="hover:text-white">
              Sign up
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}

export function HomePage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="grid min-h-[100dvh] place-items-center bg-[#050506] text-zinc-500">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-white/80" />
          <span className="text-[11px] tracking-wide text-zinc-600">Loading ZEXILLA…</span>
        </div>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/social" replace />;
  }

  return <PublicHome />;
}

export default HomePage;
