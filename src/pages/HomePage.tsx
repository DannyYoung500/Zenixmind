import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { BrandMark } from '../components/brand-mark';
import { useAuth } from '../lib/auth-context';
import { ArrowRight, ArrowUpRight, Bot, Globe2, MessageCircle, Play, Users, Video, Image as ImageIcon } from 'lucide-react';

const features = [
  { icon: Users, title: 'Find your people', body: 'Follow creators, meet communities and keep up with the conversations that matter.' },
  { icon: Video, title: 'Watch and share', body: 'Discover short videos today, with a home for longer creator videos as the platform grows.' },
  { icon: MessageCircle, title: 'Join the conversation', body: 'Share updates, photos and ideas. Reply, react and build your audience.' },
  { icon: Bot, title: 'Create with AI', body: 'Get help with ideas, writing and creative work without leaving your social space.' }
];

function PublicHome() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#07080b] text-white">
      <header className="relative z-10 mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link to="/" className="flex items-center gap-3" aria-label="Zexilla home">
          <BrandMark size={36} />
          <span className="text-lg font-bold tracking-[-.04em]">ZEXILLA</span>
        </Link>
        <nav className="hidden items-center gap-7 text-sm text-zinc-400 md:flex">
          <Link to="/social" className="transition hover:text-white">Explore feed</Link>
          <Link to="/videos" className="transition hover:text-white">Videos</Link>
          <a href="#features" className="transition hover:text-white">What you can do</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/login" className="rounded-full px-4 py-2.5 text-sm text-zinc-300 transition hover:bg-white/[.06]">Log in</Link>
          <Link to="/signup" className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200">Join free</Link>
        </div>
      </header>

      <section className="relative px-5 pb-24 pt-20 sm:px-8 sm:pb-32 sm:pt-28">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[620px] w-[900px] -translate-x-1/2 rounded-full bg-violet-500/[.10] blur-[130px]" />
        <div className="relative mx-auto max-w-5xl text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/[.1] bg-white/[.035] px-4 py-2 text-[11px] font-medium tracking-wide text-zinc-300">
            <Globe2 size={14} className="text-violet-300" /> A new world of connection
          </div>
          <h1 className="mx-auto mt-8 max-w-4xl text-[clamp(3.2rem,8vw,6.8rem)] font-semibold leading-[.94] tracking-[-.075em]">
            Your world.<br /><span className="text-zinc-500">Your people. Your stories.</span>
          </h1>
          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-zinc-400 sm:text-lg">
            Discover people, share what matters, watch videos and build your community — all in one place.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/social" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-black transition hover:bg-zinc-200">
              Explore Zexilla <ArrowRight size={16} />
            </Link>
            <Link to="/videos" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/[.14] bg-white/[.035] px-7 text-sm font-medium text-white transition hover:bg-white/[.08]">
              <Play size={15} /> Watch videos
            </Link>
          </div>
          <p className="mt-5 text-xs text-zinc-600">Free to join. No custom domain needed to get started.</p>
        </div>
      </section>

      <section id="features" className="border-t border-white/[.07] bg-[#090a0e] px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[.24em] text-violet-300">One connected platform</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-.055em] sm:text-5xl">Everything you want to share, discover and create.</h2>
            <p className="mt-5 text-sm leading-7 text-zinc-400 sm:text-base">Zexilla brings social updates, creator videos, communities and useful AI tools into one growing experience.</p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, body }) => (
              <article key={title} className="rounded-[24px] border border-white/[.08] bg-[#101116] p-6">
                <div className="grid h-11 w-11 place-items-center rounded-2xl border border-white/[.08] bg-white/[.04] text-violet-200"><Icon size={19} /></div>
                <h3 className="mt-6 text-sm font-semibold">{title}</h3>
                <p className="mt-3 text-xs leading-6 text-zinc-500">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 rounded-[30px] border border-white/[.08] bg-gradient-to-br from-[#171522] to-[#101116] p-7 sm:p-12 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[.22em] text-violet-300">Your next connection starts here</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-.05em] sm:text-4xl">Come be part of the beginning.</h2>
            <p className="mt-4 text-sm leading-7 text-zinc-400">Create your profile, share your first post and help shape the Zexilla community.</p>
          </div>
          <Link to="/signup" className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-black transition hover:bg-zinc-200">Create your account <ArrowUpRight size={16} /></Link>
        </div>
      </section>

      <footer className="border-t border-white/[.07] px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3"><BrandMark size={27} /><span className="text-sm font-bold tracking-wide">ZEXILLA</span></div>
          <p className="text-[11px] text-zinc-600">Connect. Create. Discover.</p>
        </div>
      </footer>
    </main>
  );
}

export function HomePage() {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="grid min-h-screen place-items-center bg-[#07080b] text-zinc-400"><div className="flex flex-col items-center gap-4"><BrandMark size={48} /><div className="h-6 w-6 animate-spin rounded-full border-2 border-white/10 border-t-white/75" /><p className="text-xs tracking-wide text-zinc-500">Loading Zexilla…</p></div></div>;
  }
  if (user) return <Navigate to="/social" replace />;
  return <PublicHome />;
}
