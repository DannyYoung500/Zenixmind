import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  Heart,
  Image as ImageIcon,
  MessageCircle,
  Play,
  Search,
  Share2,
  Sparkles,
  Users,
  Video,
  Verified
} from 'lucide-react';
import { BrandMark } from '../components/brand-mark';
import { useAuth } from '../lib/auth-context';

const highlights = [
  { icon: Users, title: 'A network that feels like yours', body: 'Follow friends, creators and people with ideas worth sharing.' },
  { icon: MessageCircle, title: 'Real conversations', body: 'React, reply and take part in discussions around the posts you care about.' },
  { icon: Video, title: 'Discover videos', body: 'Explore short videos and fresh perspectives from the community.' },
  { icon: BriefcaseBusiness, title: 'Professional network', body: 'Build a public presence, share your work and connect around your ambitions.' },
  { icon: ImageIcon, title: 'Share your moments', body: 'Publish photos, updates and the things you want your community to see.' },
  { icon: Sparkles, title: 'AI when you need it', body: 'Get help shaping a post, exploring an idea or creating something new.' }
] as const;

function Avatar({ initials, tone = 'bg-zinc-700' }: { initials: string; tone?: string }) {
  return <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-xs font-bold text-white ${tone}`}>{initials}</div>;
}

function SocialProductPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <div className="absolute -inset-8 rounded-[48px] bg-white/[.04] blur-3xl" />
      <div className="relative overflow-hidden rounded-[26px] border border-white/10 bg-[#101114] shadow-[0_35px_100px_rgba(0,0,0,.55)]">
        <div className="flex items-center justify-between border-b border-white/[.07] px-5 py-4">
          <div className="flex items-center gap-2"><BrandMark size={25} /><span className="text-sm font-bold tracking-wide">ZEXILLA</span></div>
          <div className="flex items-center gap-3 text-zinc-500"><Search size={16}/><Bell size={16}/><Avatar initials="Y" tone="bg-zinc-600"/></div>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_150px]">
          <div className="min-w-0 border-r border-white/[.07]">
            <div className="flex items-center justify-between px-4 pb-2 pt-4"><p className="text-sm font-semibold text-white">Your feed</p><span className="text-[10px] text-zinc-500">For you · Following</span></div>
            <div className="flex gap-3 overflow-hidden px-4 py-3">
              {['Your story','Maya','Daniel','Amara'].map((name, i) => <div key={name} className="flex w-12 shrink-0 flex-col items-center gap-1.5"><div className={`rounded-full p-[2px] ${i === 0 ? 'bg-white/20' : 'bg-gradient-to-tr from-fuchsia-500 via-violet-500 to-sky-400'}`}><Avatar initials={name[0]} tone={i === 0 ? 'bg-zinc-800' : ['bg-rose-800','bg-blue-800','bg-emerald-800'][i-1]}/></div><span className="w-full truncate text-center text-[9px] text-zinc-400">{name}</span></div>)}
            </div>
            <div className="mx-4 rounded-xl border border-white/[.08] bg-white/[.035] p-3">
              <div className="flex items-center gap-2"><Avatar initials="Y"/><span className="text-xs text-zinc-500">Share something with your network…</span></div>
              <div className="mt-3 flex justify-between border-t border-white/[.07] pt-2 text-[10px] text-zinc-400"><span className="flex items-center gap-1"><ImageIcon size={13}/> Photo</span><span className="flex items-center gap-1"><Video size={13}/> Video</span><span className="flex items-center gap-1"><Sparkles size={13}/> Create</span></div>
            </div>
            <article className="px-4 pb-4 pt-4">
              <div className="flex items-center gap-2"><Avatar initials="M" tone="bg-violet-800"/><div className="min-w-0 flex-1"><p className="text-xs font-semibold text-white">Maya Okafor <Verified className="ml-1 inline text-sky-400" size={12}/></p><p className="text-[10px] text-zinc-500">@maya.creates · 12 min</p></div><span className="text-zinc-600">•••</span></div>
              <p className="mt-3 text-xs leading-relaxed text-zinc-300">Big ideas start when people share what they are building. What are you working on this week?</p>
              <div className="mt-3 flex aspect-[16/8] items-center justify-center rounded-xl border border-white/[.06] bg-gradient-to-br from-[#24212f] via-[#171a26] to-[#111318]"><div className="text-center"><div className="mx-auto grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/5"><Play size={17} fill="currentColor"/></div><p className="mt-2 text-[10px] text-zinc-400">A community full of ideas</p></div></div>
              <div className="mt-3 flex items-center justify-between border-b border-white/[.07] pb-3 text-[10px] text-zinc-500"><span>♥  128 reactions</span><span>24 comments · 8 shares</span></div>
              <div className="flex justify-between pt-3 text-[10px] text-zinc-400"><span className="flex items-center gap-1"><Heart size={13}/> Like</span><span className="flex items-center gap-1"><MessageCircle size={13}/> Comment</span><span className="flex items-center gap-1"><Share2 size={13}/> Share</span></div>
            </article>
          </div>
          <aside className="hidden space-y-4 p-3 sm:block">
            <div><p className="text-[10px] font-semibold text-white">People to discover</p>{[['A','Alex Morgan','Designer'],['K','Kemi Ade','Founder'],['J','Jordan Lee','Photographer']].map(([initials,name,role],i)=><div key={name} className="mt-3 flex items-center gap-2"><Avatar initials={initials} tone={['bg-amber-800','bg-emerald-800','bg-sky-800'][i]}/><div className="min-w-0"><p className="truncate text-[9px] font-semibold text-zinc-200">{name}</p><p className="text-[9px] text-zinc-500">{role}</p></div></div>)}</div>
            <div className="rounded-xl border border-white/[.07] bg-white/[.03] p-3"><p className="text-[10px] font-semibold text-white">Build your presence</p><p className="mt-1 text-[9px] leading-relaxed text-zinc-500">Share your work and let the right people find you.</p><span className="mt-2 inline-flex items-center gap-1 text-[9px] text-zinc-200">Complete profile <ArrowUpRight size={11}/></span></div>
          </aside>
        </div>
        <div className="flex items-center justify-around border-t border-white/[.07] px-3 py-3 text-[9px] text-zinc-500 sm:hidden"><span>Home</span><span>Explore</span><span>Videos</span><span>Profile</span></div>
      </div>
      <div className="absolute -bottom-5 -left-3 hidden items-center gap-2 rounded-xl border border-white/10 bg-[#191a1e] px-3 py-2 shadow-xl sm:flex"><div className="grid h-8 w-8 place-items-center rounded-lg bg-white/10"><Users size={15}/></div><div><p className="text-[10px] font-semibold text-white">Your people. Your feed.</p><p className="text-[9px] text-zinc-500">One place to stay connected</p></div></div>
    </div>
  );
}

function PublicHome() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#08090b] text-white selection:bg-white/20">
      <header className="sticky top-0 z-40 border-b border-white/[.07] bg-[#08090b]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" aria-label="Zexilla home" className="flex items-center gap-2.5"><BrandMark size={34} className="logo-mark"/><span className="text-base font-bold tracking-[-.04em]">ZEXILLA</span></Link>
          <nav className="hidden items-center gap-7 text-[13px] text-zinc-400 md:flex">
            <a href="#community" className="transition hover:text-white">Community</a>
            <a href="#features" className="transition hover:text-white">Features</a>
            <Link to="/videos" className="transition hover:text-white">Videos</Link>
            <a href="#professionals" className="transition hover:text-white">Professionals</a>
          </nav>
          <div className="flex items-center gap-2"><Link to="/login" className="rounded-full px-3 py-2 text-xs font-semibold text-zinc-300 hover:text-white sm:px-4 sm:text-sm">Log in</Link><Link to="/signup" className="rounded-full bg-white px-4 py-2.5 text-xs font-bold text-black transition hover:bg-zinc-200 sm:px-5 sm:text-sm">Join Zexilla <ArrowRight className="ml-1 inline" size={14}/></Link></div>
        </div>
        <nav aria-label="Mobile navigation" className="md:hidden flex items-center gap-2 overflow-x-auto border-t border-white/[.06] px-4 py-2 [scrollbar-width:none]">
          <a href="#community" className="inline-flex min-h-[40px] shrink-0 items-center rounded-full bg-white/[.07] px-4 text-xs font-semibold text-white">Community</a>
          <a href="#features" className="inline-flex min-h-[40px] shrink-0 items-center rounded-full px-4 text-xs font-medium text-zinc-400">Features</a>
          <Link to="/videos" className="inline-flex min-h-[40px] shrink-0 items-center rounded-full px-4 text-xs font-medium text-zinc-400">Videos</Link>
          <a href="#professionals" className="inline-flex min-h-[40px] shrink-0 items-center rounded-full px-4 text-xs font-medium text-zinc-400">Professionals</a>
        </nav>
      </header>

      <section id="community" className="relative border-b border-white/[.06]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_78%_35%,rgba(99,102,241,.13),transparent_38%),radial-gradient(ellipse_at_18%_5%,rgba(255,255,255,.06),transparent_35%)]"/>
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[.9fr_1.1fr] lg:gap-16 lg:py-24">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.04] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.16em] text-zinc-300"><Users size={13}/> Your world. Your people. Your voice.</div>
            <h1 className="max-w-xl text-[2.8rem] font-bold leading-[1.02] tracking-[-.06em] sm:text-6xl lg:text-[4.35rem]">More than a feed.<br/><span className="text-zinc-400">A place to belong.</span></h1>
            <p className="mt-6 max-w-lg text-[15px] leading-7 text-zinc-400 sm:text-base">Connect with friends, follow creators, share what matters, discover videos and build your professional presence—all in one social network.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Link to="/signup" className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-black transition hover:bg-zinc-200">Create your free account <ArrowRight size={16}/></Link><Link to="/social" className="inline-flex h-12 items-center gap-2 rounded-full border border-white/15 px-6 text-sm font-semibold text-white transition hover:bg-white/[.06]">Explore the community <ArrowUpRight size={15}/></Link></div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[11px] text-zinc-500"><span>● Share updates</span><span>● Find your people</span><span>● Grow your presence</span></div>
          </div>
          <SocialProductPreview/>
        </div>
      </section>

      <section className="border-b border-white/[.06] bg-[#0d0e11]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 px-4 py-7 sm:px-6 md:grid-cols-4">
          {[['HOME FEED','See what your network shares'],['PEOPLE','Find creators and communities'],['VIDEO','Discover short-form content'],['PROFILES','Showcase who you are']].map(([title,desc])=><div key={title}><p className="text-[10px] font-bold tracking-[.15em] text-zinc-200">{title}</p><p className="mt-1 text-xs text-zinc-500">{desc}</p></div>)}
        </div>
      </section>

      <section id="features" className="border-b border-white/[.06]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="max-w-2xl"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-zinc-500">One network, many ways to connect</p><h2 className="mt-3 text-3xl font-bold tracking-[-.04em] sm:text-4xl">Everything social belongs here.</h2><p className="mt-4 text-sm leading-6 text-zinc-400">From quick updates to meaningful conversations and professional connections, Zexilla brings different parts of your online life together.</p></div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{highlights.map(({icon:Icon,title,body})=><article key={title} className="rounded-2xl border border-white/[.08] bg-[#101114] p-5 transition hover:-translate-y-1 hover:border-white/20"><div className="mb-5 grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[.05] text-zinc-100"><Icon size={18}/></div><h3 className="text-base font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-zinc-500">{body}</p></article>)}</div>
        </div>
      </section>

      <section id="professionals" className="border-b border-white/[.06] bg-[#0d0e11]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-20">
          <div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-zinc-500">For your next opportunity</p><h2 className="mt-3 text-3xl font-bold tracking-[-.04em] sm:text-4xl">Let people see what you bring to the world.</h2><p className="mt-4 max-w-lg text-sm leading-6 text-zinc-400">Create a profile that reflects your interests, skills and work. Share progress, meet collaborators and grow a network around what you do.</p><Link to="/signup" className="mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-black hover:bg-zinc-200">Build your profile <ArrowRight size={15}/></Link></div>
          <div className="rounded-3xl border border-white/10 bg-[#15161a] p-5 shadow-2xl sm:p-7"><div className="flex items-start gap-4"><Avatar initials="AM" tone="bg-sky-900"/><div className="min-w-0 flex-1"><p className="font-semibold">Alex Morgan <Verified className="ml-1 inline text-sky-400" size={14}/></p><p className="mt-1 text-xs text-zinc-500">Product designer · Building useful things</p><p className="mt-3 text-sm leading-6 text-zinc-300">I share design notes, projects and lessons from building products with thoughtful teams.</p></div><span className="rounded-full border border-white/15 px-3 py-1 text-[10px] text-zinc-300">Connect</span></div><div className="mt-6 grid grid-cols-3 gap-2 border-t border-white/[.07] pt-5 text-center"><div><p className="text-lg font-bold">Design</p><p className="text-[10px] text-zinc-500">Focus</p></div><div><p className="text-lg font-bold">Projects</p><p className="text-[10px] text-zinc-500">Portfolio</p></div><div><p className="text-lg font-bold">People</p><p className="text-[10px] text-zinc-500">Network</p></div></div></div>
        </div>
      </section>

      <section className="border-b border-white/[.06]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center md:justify-between"><div><p className="text-2xl font-bold tracking-[-.04em]">Ready to find your people?</p><p className="mt-2 text-sm text-zinc-500">Start your Zexilla profile and join the conversation.</p></div><div className="flex flex-wrap gap-3"><Link to="/videos" className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 px-5 text-sm font-semibold hover:bg-white/[.06]">Discover videos <Play size={14}/></Link><Link to="/signup" className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-black hover:bg-zinc-200">Create your first post <ArrowRight size={15}/></Link></div></div>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-xs text-zinc-600 sm:px-6 md:flex-row md:items-center md:justify-between"><div className="flex items-center gap-2"><BrandMark size={23}/><span className="font-bold tracking-wide text-zinc-300">ZEXILLA</span></div><p>© {new Date().getFullYear()} Zexilla. Connect. Share. Grow.</p><div className="flex gap-5"><Link to="/social" className="hover:text-white">Community</Link><Link to="/videos" className="hover:text-white">Videos</Link><Link to="/login" className="hover:text-white">Log in</Link><Link to="/signup" className="hover:text-white">Sign up</Link></div></footer>
    </main>
  );
}

export function HomePage() {
  const { user, loading } = useAuth();
  if (loading) return <div className="grid min-h-screen place-items-center bg-[#08090b] text-zinc-400"><div className="flex flex-col items-center gap-3"><div className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-white/80"/><span className="text-xs text-zinc-500">Loading Zexilla…</span></div></div>;
  if (user) return <Navigate to="/social" replace/>;
  return <PublicHome/>;
}

export default HomePage;
