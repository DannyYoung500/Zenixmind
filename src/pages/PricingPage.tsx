import React from 'react';
import { Link } from 'react-router-dom';
import { BrandMark } from '../components/brand-mark';
import { useAuth } from '../lib/auth-context';
import { Check, ArrowRight, Users, Video, UserRound, Sparkles } from 'lucide-react';

const included = [
  { icon: Users, title: 'Community feed', detail: 'Share updates and join conversations.' },
  { icon: UserRound, title: 'Public profiles', detail: 'Build a profile and follow people.' },
  { icon: Video, title: 'Video discovery', detail: 'Watch and share community videos.' },
  { icon: Sparkles, title: 'AI workspace', detail: 'Use AI tools alongside your social network.' }
];

export function PricingPage() {
  const { user } = useAuth();
  return (
    <main className="min-h-screen bg-[#080a10] text-white">
      <header className="border-b border-white/[.08]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5"><BrandMark size={32}/><span className="font-bold tracking-[-.04em]">ZEXILLA</span></Link>
          <nav className="hidden items-center gap-2 sm:flex">
            <Link to="/social" className="rounded-full px-4 py-2 text-xs text-zinc-400 hover:bg-white/[.06] hover:text-white">Community</Link>
            <Link to="/discover" className="rounded-full px-4 py-2 text-xs text-zinc-400 hover:bg-white/[.06] hover:text-white">Discover</Link>
            <Link to="/videos" className="rounded-full px-4 py-2 text-xs text-zinc-400 hover:bg-white/[.06] hover:text-white">Videos</Link>
          </nav>
          <Link to={user ? '/social' : '/login'} className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/[.06]">{user ? 'Open Zexilla' : 'Sign in'}</Link>
        </div>
      </header>
      <section className="relative overflow-hidden border-b border-white/[.06]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_10%,rgba(59,130,246,.18),transparent_42%)]"/>
        <div className="relative mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-blue-300">Simple, transparent access</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-[1.04] tracking-[-.06em] sm:text-6xl">A place to connect.<br/><span className="text-zinc-400">No paywall to join.</span></h1>
          <p className="mt-6 max-w-2xl text-sm leading-7 text-zinc-400 sm:text-base">Zexilla is currently free to join. Create a profile, explore the community, publish posts and discover videos without entering payment details.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={user ? '/social' : '/signup'} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-blue-500 px-6 text-sm font-bold text-white hover:bg-blue-400">{user ? 'Go to your feed' : 'Create a free account'} <ArrowRight size={16}/></Link>
            <Link to="/discover" className="inline-flex min-h-12 items-center rounded-full border border-white/15 px-6 text-sm font-semibold text-zinc-200 hover:bg-white/[.06]">Explore people</Link>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
          <article className="rounded-3xl border border-blue-400/30 bg-gradient-to-b from-blue-500/[.12] to-[#10131a] p-6 sm:p-8">
            <div className="text-xs font-bold uppercase tracking-[.16em] text-blue-300">Current access</div>
            <h2 className="mt-5 text-3xl font-bold tracking-tight">Free</h2>
            <p className="mt-1 text-4xl font-bold">$0 <span className="text-sm font-medium text-zinc-500">/ always during preview</span></p>
            <p className="mt-5 text-sm leading-6 text-zinc-400">No card required. No paid subscription is being sold at this time.</p>
            <div className="mt-7 flex items-center gap-2 border-t border-white/10 pt-5 text-sm text-zinc-200"><Check size={17} className="text-blue-300"/> Access to the currently available Zexilla features</div>
            <Link to={user ? '/social' : '/signup'} className="mt-7 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-black hover:bg-zinc-200">{user ? 'Open community' : 'Join for free'} <ArrowRight size={15}/></Link>
          </article>
          <article className="rounded-3xl border border-white/[.08] bg-[#10131a] p-6 sm:p-8">
            <h2 className="text-lg font-semibold">What you can use</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-500">These are the product areas available in the current build. Features that are not live are not advertised as included.</p>
            <div className="mt-7 grid gap-5 sm:grid-cols-2">{included.map(({icon:Icon,title,detail})=><div key={title} className="flex gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[.04] text-blue-200"><Icon size={18}/></div><div><h3 className="text-sm font-semibold">{title}</h3><p className="mt-1 text-xs leading-5 text-zinc-500">{detail}</p></div></div>)}</div>
          </article>
        </div>
        <p className="mt-8 text-center text-xs leading-5 text-zinc-600">If Zexilla introduces optional paid plans later, pricing and included features will be published clearly before anyone is charged.</p>
      </section>
      <footer className="border-t border-white/[.06] px-4 py-7 text-center text-xs text-zinc-600">© {new Date().getFullYear()} Zexilla · <Link to="/status" className="hover:text-white">Service status</Link> · <Link to="/social" className="hover:text-white">Community</Link></footer>
    </main>
  );
}

export default PricingPage;
