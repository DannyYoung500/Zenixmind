import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Bell, BriefcaseBusiness, Heart, Image as ImageIcon, MessageCircle, Play, Search, Share2, Sparkles, Users, Video, Verified, Compass } from 'lucide-react';
import { BrandMark } from '../components/brand-mark';
import { useAuth } from '../lib/auth-context';

const highlights = [
  { icon: Users, title: 'Your community, in one feed', body: 'Follow people, see what they share and join conversations that matter to you.' },
  { icon: Compass, title: 'Discover people', body: 'Find creators, professionals and new voices beyond the people you already know.' },
  { icon: Video, title: 'Videos worth finding', body: 'Explore short-form videos and share your own moments with the community.' },
  { icon: BriefcaseBusiness, title: 'Build your presence', body: 'Create a profile that shows your interests, skills, projects and work.' },
  { icon: MessageCircle, title: 'Conversations that connect', body: 'Respond to posts, exchange ideas and grow relationships around shared interests.' },
  { icon: Sparkles, title: 'AI tools alongside your network', body: 'Open the integrated AI workspace when you need help creating or exploring an idea.' }
] as const;

function Avatar({ initials, tone = 'bg-slate-700' }: { initials: string; tone?: string }) {
  return <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-xs font-bold text-white ${tone}`}>{initials}</div>;
}

function NetworkPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[610px]">
      <div className="absolute -inset-10 rounded-[50px] bg-blue-500/[.16] blur-3xl"/>
      <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#111722] shadow-[0_40px_120px_rgba(0,0,0,.6)]">
        <div className="flex items-center justify-between border-b border-white/[.08] px-5 py-4">
          <div className="flex items-center gap-2.5"><BrandMark size={26}/><span className="text-sm font-bold tracking-wide">ZEXILLA</span></div>
          <div className="flex items-center gap-3 text-zinc-500"><Search size={16}/><Bell size={16}/><Avatar initials="Y" tone="bg-blue-700"/></div>
        </div>
        <div className="relative h-[190px] overflow-hidden sm:h-[245px]">
          <img src="https://images.pexels.com/photos/36729918/pexels-photo-36729918.jpeg?auto=compress&cs=tinysrgb&w=1600" alt="Zexilla community friends sharing a moment together" loading="eager" fetchPriority="high" className="h-full w-full object-cover object-center"/>
          <div className="absolute inset-0 bg-gradient-to-t from-[#111722] via-black/10 to-black/5"/>
          <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4"><div><p className="text-[9px] font-bold uppercase tracking-[.2em] text-blue-200">Made for real connections</p><p className="mt-1 text-lg font-bold tracking-tight text-white sm:text-2xl">Your community, closer.</p></div><span className="hidden rounded-full border border-white/25 bg-black/30 px-3 py-2 text-[10px] text-white backdrop-blur sm:inline-flex">Connect · Share · Belong</span></div>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_155px]">
          <div className="min-w-0 border-r border-white/[.07]">
            <div className="flex items-center justify-between px-4 pb-2 pt-4"><div><p className="text-sm font-semibold">Your feed</p><p className="mt-0.5 text-[10px] text-zinc-500">A little closer to your world</p></div><span className="rounded-full bg-blue-400/10 px-2.5 py-1 text-[9px] text-blue-200">For you</span></div>
            <div className="flex gap-3 overflow-hidden px-4 py-3">
              {['Your story','Maya','Daniel','Amara'].map((name,i)=><div key={name} className="flex w-12 shrink-0 flex-col items-center gap-1.5"><div className={`rounded-full p-[2px] ${i===0?'bg-white/20':'bg-gradient-to-tr from-blue-400 via-violet-500 to-fuchsia-500'}`}><Avatar initials={name[0]} tone={['bg-slate-800','bg-rose-800','bg-sky-800','bg-emerald-800'][i]}/></div><span className="w-full truncate text-center text-[9px] text-zinc-400">{name}</span></div>)}
            </div>
            <div className="mx-4 rounded-xl border border-white/[.08] bg-white/[.035] p-3">
              <div className="flex items-center gap-2"><Avatar initials="Y" tone="bg-blue-700"/><span className="text-xs text-zinc-500">Share something with your network…</span></div>
              <div className="mt-3 flex justify-between border-t border-white/[.07] pt-2 text-[10px] text-zinc-400"><span className="flex items-center gap-1"><ImageIcon size={13}/> Photo</span><span className="flex items-center gap-1"><Video size={13}/> Video</span><span className="flex items-center gap-1"><Sparkles size={13}/> Create</span></div>
            </div>
            <article className="px-4 pb-4 pt-4">
              <div className="flex items-center gap-2"><Avatar initials="M" tone="bg-violet-800"/><div className="min-w-0 flex-1"><p className="text-xs font-semibold">Maya Okafor <Verified className="ml-1 inline text-sky-400" size={12}/></p><p className="text-[10px] text-zinc-500">@maya.creates · 12 min</p></div><span className="text-zinc-600">•••</span></div>
              <p className="mt-3 text-xs leading-relaxed text-zinc-300">Big ideas start when people share what they are building. What are you working on this week?</p>
              <div className="mt-3 flex aspect-[16/8] items-center justify-center rounded-xl border border-white/[.06] bg-[radial-gradient(ellipse_at_65%_30%,rgba(59,130,246,.45),transparent_42%),linear-gradient(135deg,#252b3b,#141b2a_60%,#10131a)]"><div className="rounded-full border border-white/20 bg-black/20 p-3"><Play size={21} fill="white"/></div></div>
              <div className="mt-3 flex items-center justify-between border-t border-white/[.07] pt-3 text-[10px] text-zinc-500"><span className="flex items-center gap-1"><Heart size={13}/> 128</span><span className="flex items-center gap-1"><MessageCircle size={13}/> 24 replies</span><span className="flex items-center gap-1"><Share2 size={13}/> Share</span></div>
            </article>
          </div>
          <aside className="hidden space-y-4 p-3 sm:block">
            <div className="rounded-xl border border-white/[.08] bg-white/[.025] p-3"><p className="text-[10px] font-semibold">People to discover</p>{[['A','Amara E.'],['D','Daniel K.'],['J','Joy O.']].map(([initial,name],i)=><div key={name} className="mt-3 flex items-center gap-2"><Avatar initials={initial} tone={['bg-emerald-800','bg-sky-800','bg-rose-800'][i]}/><span className="min-w-0 flex-1 truncate text-[9px] text-zinc-300">{name}</span><span className="text-blue-300">+</span></div>)}<div className="mt-3 border-t border-white/[.07] pt-3 text-[9px] text-blue-200">Discover more people ↗</div></div>
            <div className="rounded-xl border border-white/[.08] bg-white/[.025] p-3"><p className="text-[10px] font-semibold">Your profile</p><p className="mt-2 text-[9px] leading-4 text-zinc-500">Build a profile that reflects what you do and what matters to you.</p><div className="mt-3 h-1.5 rounded-full bg-white/10"><div className="h-1.5 w-2/3 rounded-full bg-blue-400"/></div></div>
          </aside>
        </div>
        <div className="flex items-center justify-between border-t border-white/[.07] bg-black/20 px-4 py-3 text-[9px] text-zinc-500"><span>Feed · Discover · Videos · Profiles</span><span className="text-blue-200">One network. Many ways to connect.</span></div>
      </div>
    </div>
  );
}

function PublicHome() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#080a10] text-white selection:bg-blue-400/30">
      <header className="sticky top-0 z-40 border-b border-white/[.07] bg-[#080a10]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[70px] max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" aria-label="Zexilla home" className="flex items-center gap-2.5"><BrandMark size={35}/><span className="text-lg font-extrabold tracking-[-.06em]">ZEXILLA</span></Link>
          <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
            <a href="#community" className="rounded-full px-4 py-2.5 text-sm text-zinc-400 transition hover:bg-white/[.05] hover:text-white">Community</a>
            <Link to="/discover" className="rounded-full px-4 py-2.5 text-sm text-zinc-400 transition hover:bg-white/[.05] hover:text-white">Discover people</Link>
            <Link to="/videos" className="rounded-full px-4 py-2.5 text-sm text-zinc-400 transition hover:bg-white/[.05] hover:text-white">Videos</Link>
            <a href="#professionals" className="rounded-full px-4 py-2.5 text-sm text-zinc-400 transition hover:bg-white/[.05] hover:text-white">Professional network</a>
            <Link to="/pricing" className="rounded-full px-4 py-2.5 text-sm text-zinc-400 transition hover:bg-white/[.05] hover:text-white">Pricing</Link>
          </nav>
          <div className="flex items-center gap-2"><Link to="/login" className="rounded-full px-3 py-2.5 text-xs font-semibold text-zinc-300 hover:text-white sm:px-4 sm:text-sm">Log in</Link><Link to="/signup" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-blue-500 px-4 text-xs font-bold text-white shadow-lg shadow-blue-950/40 transition hover:bg-blue-400 sm:px-5 sm:text-sm">Join Zexilla <ArrowRight size={15}/></Link></div>
        </div>
        <nav aria-label="Mobile navigation" className="flex gap-2 overflow-x-auto border-t border-white/[.06] px-4 py-2 [scrollbar-width:none] lg:hidden">
          <a href="#community" className="shrink-0 rounded-full bg-white/[.08] px-4 py-2.5 text-xs font-semibold text-white">Community</a>
          <Link to="/discover" className="shrink-0 rounded-full px-4 py-2.5 text-xs text-zinc-400">Discover</Link>
          <Link to="/videos" className="shrink-0 rounded-full px-4 py-2.5 text-xs text-zinc-400">Videos</Link>
          <a href="#professionals" className="shrink-0 rounded-full px-4 py-2.5 text-xs text-zinc-400">Professionals</a>
          <Link to="/pricing" className="shrink-0 rounded-full px-4 py-2.5 text-xs text-zinc-400">Pricing</Link>
        </nav>
      </header>

      <section id="community" className="relative border-b border-white/[.06]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_76%_35%,rgba(59,130,246,.2),transparent_38%),radial-gradient(ellipse_at_15%_5%,rgba(139,92,246,.12),transparent_34%)]"/>
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[.88fr_1.12fr] lg:gap-12 lg:py-24">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-400/[.07] px-3.5 py-2 text-[10px] font-bold uppercase tracking-[.16em] text-blue-200"><Users size={13}/> Your world. Your people. Your voice.</div>
            <h1 className="max-w-xl text-[2.8rem] font-extrabold leading-[.99] tracking-[-.07em] sm:text-6xl lg:text-[4.45rem]">Your people.<br/><span className="bg-gradient-to-r from-blue-300 via-sky-200 to-violet-300 bg-clip-text text-transparent">Your next chapter.</span></h1>
            <p className="mt-6 max-w-lg text-[15px] leading-7 text-zinc-400 sm:text-base">A social network to share everyday moments, discover new voices, watch videos and build meaningful connections—personally and professionally.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Link to="/signup" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-blue-500 px-6 text-sm font-bold text-white shadow-lg shadow-blue-950/40 transition hover:bg-blue-400">Create your free account <ArrowRight size={16}/></Link><Link to="/social" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/15 px-6 text-sm font-semibold text-white transition hover:bg-white/[.06]">Explore the feed <ArrowUpRight size={15}/></Link></div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-[11px] text-zinc-500"><span className="flex items-center gap-2"><Users size={14} className="text-blue-300"/> Meet people</span><span className="flex items-center gap-2"><Video size={14} className="text-blue-300"/> Discover videos</span><span className="flex items-center gap-2"><BriefcaseBusiness size={14} className="text-blue-300"/> Grow your network</span></div>
          </div>
          <NetworkPreview/>
        </div>
      </section>

      <section className="border-b border-white/[.06] bg-[#0d111a]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 px-4 py-7 sm:px-6 md:grid-cols-4">
          {[['COMMUNITY','A feed shaped by people'],['DISCOVERY','Find voices beyond your circle'],['VIDEO','Watch and share moments'],['PROFILES','Show the world what you do']].map(([title,desc])=><div key={title}><p className="text-[10px] font-extrabold tracking-[.16em] text-blue-200">{title}</p><p className="mt-1 text-xs text-zinc-500">{desc}</p></div>)}
        </div>
      </section>

      <section id="features" className="border-b border-white/[.06]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="max-w-2xl"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-blue-300">One network, many ways to connect</p><h2 className="mt-3 text-3xl font-bold tracking-[-.05em] sm:text-4xl">A little more than scrolling.</h2><p className="mt-4 text-sm leading-6 text-zinc-400">Zexilla brings your conversations, interests, creative work and professional identity into one connected community.</p></div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{highlights.map(({icon:Icon,title,body},index)=><article key={title} className="group rounded-2xl border border-white/[.08] bg-[#101621] p-6 transition hover:-translate-y-1 hover:border-blue-300/30"><div className="mb-6 grid h-11 w-11 place-items-center rounded-xl border border-blue-300/15 bg-blue-400/[.08] text-blue-200"><Icon size={19}/></div><p className="text-[10px] font-bold text-blue-300/70">0{index+1}</p><h3 className="mt-2 text-base font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-zinc-500">{body}</p></article>)}</div>
        </div>
      </section>

      <section id="professionals" className="border-b border-white/[.06] bg-[#0d111a]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-20">
          <div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-blue-300">For your next opportunity</p><h2 className="mt-3 text-3xl font-bold tracking-[-.05em] sm:text-4xl">Build your presence. Open new doors.</h2><p className="mt-4 max-w-lg text-sm leading-7 text-zinc-400">Create a profile that reflects your interests, skills and work. Share what you are learning, meet collaborators and grow a network around what you do.</p><Link to="/signup" className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-black hover:bg-zinc-200">Build your profile <ArrowRight size={15}/></Link></div>
          <div className="rounded-3xl border border-white/10 bg-[#141b27] p-5 shadow-2xl sm:p-7"><div className="flex items-start gap-4"><Avatar initials="AM" tone="bg-sky-900"/><div className="min-w-0 flex-1"><p className="font-semibold">Alex Morgan <Verified className="ml-1 inline text-sky-400" size={14}/></p><p className="mt-1 text-xs text-zinc-500">Product designer · Building useful things</p><p className="mt-3 text-sm leading-6 text-zinc-300">I share design notes, projects and lessons from building products with thoughtful teams.</p></div><span className="rounded-full border border-white/15 px-3 py-1 text-[10px] text-zinc-300">Connect</span></div><div className="mt-6 grid grid-cols-3 gap-2 border-t border-white/[.07] pt-5 text-center"><div><p className="text-lg font-bold">Design</p><p className="text-[10px] text-zinc-500">Focus</p></div><div><p className="text-lg font-bold">Projects</p><p className="text-[10px] text-zinc-500">Portfolio</p></div><div><p className="text-lg font-bold">People</p><p className="text-[10px] text-zinc-500">Network</p></div></div></div>
        </div>
      </section>

      <section className="border-b border-white/[.06]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center md:justify-between"><div><p className="text-2xl font-bold tracking-[-.04em]">Find your people. Start something.</p><p className="mt-2 text-sm text-zinc-500">Join the community and make your corner of Zexilla yours.</p></div><div className="flex flex-wrap gap-3"><Link to="/discover" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-5 text-sm font-semibold hover:bg-white/[.06]">Discover people <Users size={14}/></Link><Link to="/videos" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-5 text-sm font-semibold hover:bg-white/[.06]">Watch videos <Play size={14}/></Link><Link to="/signup" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-blue-500 px-5 text-sm font-bold text-white hover:bg-blue-400">Join Zexilla <ArrowRight size={15}/></Link></div></div>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-xs text-zinc-600 sm:px-6 md:flex-row md:items-center md:justify-between"><div className="flex items-center gap-2"><BrandMark size={24}/><span className="font-extrabold tracking-wide text-zinc-300">ZEXILLA</span></div><p>© {new Date().getFullYear()} Zexilla. Connect. Share. Grow.</p><div className="flex flex-wrap gap-5"><Link to="/social" className="hover:text-white">Community</Link><Link to="/discover" className="hover:text-white">Discover</Link><Link to="/videos" className="hover:text-white">Videos</Link><Link to="/pricing" className="hover:text-white">Pricing</Link><Link to="/status" className="hover:text-white">Status</Link><Link to="/login" className="hover:text-white">Log in</Link></div></footer>
    </main>
  );
}

export function HomePage() {
  const { user, loading } = useAuth();
  if (loading) return <div className="grid min-h-screen place-items-center bg-[#080a10] text-zinc-400"><div className="flex flex-col items-center gap-3"><div className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-blue-300"/><span className="text-xs text-zinc-500">Loading Zexilla…</span></div></div>;
  if (user) return <Navigate to="/social" replace/>;
  return <PublicHome/>;
}

export default HomePage;
