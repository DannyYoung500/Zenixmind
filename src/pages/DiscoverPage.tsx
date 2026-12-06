import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Users, ArrowUpRight, Sparkles, Video, Compass, LoaderCircle } from 'lucide-react';
import { BrandMark } from '../components/brand-mark';
import { useAuth } from '../lib/auth-context';
import { getSupabase } from '../lib/supabase';

type Person = { id: string; username: string; display_name: string; bio: string | null; avatar_url: string | null };

export function DiscoverPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [people, setPeople] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const search = async (term: string) => {
    setLoading(true);
    setError('');
    try {
      let request = getSupabase().from('profiles').select('id,username,display_name,bio,avatar_url').order('updated_at', { ascending: false }).limit(24);
      const clean = term.trim().replace(/[,%()]/g, ' ');
      if (clean) request = request.or(`username.ilike.%${clean}%,display_name.ilike.%${clean}%`);
      if (user) request = request.neq('id', user.id);
      const { data, error: queryError } = await request;
      if (queryError) throw queryError;
      setPeople((data || []) as Person[]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'People could not be loaded. Try again.');
      setPeople([]);
    } finally { setLoading(false); }
  };

  useEffect(() => { void search(params.get('q') || ''); }, [user?.id, params]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next = query.trim();
    setParams(next ? { q: next } : {});
  };

  return (
    <main className="min-h-screen bg-[#080a10] text-white">
      <header className="sticky top-0 z-30 border-b border-white/[.08] bg-[#080a10]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/social" className="flex items-center gap-2.5"><BrandMark size={32}/><span className="font-bold tracking-[-.04em]">ZEXILLA</span></Link>
          <nav aria-label="Main navigation" className="hidden items-center gap-2 md:flex">
            <Link to="/social" className="rounded-full px-4 py-2 text-sm text-zinc-400 hover:bg-white/[.06] hover:text-white">Feed</Link>
            <Link to="/discover" aria-current="page" className="rounded-full bg-white/[.09] px-4 py-2 text-sm text-white">Discover</Link>
            <Link to="/videos" className="rounded-full px-4 py-2 text-sm text-zinc-400 hover:bg-white/[.06] hover:text-white">Videos</Link>
            <Link to="/assistant" className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-zinc-300 hover:bg-white/[.06]"><Sparkles size={14}/> AI tools</Link>
          </nav>
          <Link to={user ? '/social' : '/signup'} className="rounded-full bg-white px-4 py-2.5 text-xs font-bold text-black">{user ? 'My feed' : 'Join Zexilla'}</Link>
        </div>
        <nav aria-label="Mobile navigation" className="flex gap-2 overflow-x-auto border-t border-white/[.06] px-4 py-2 md:hidden">
          <Link to="/social" className="shrink-0 rounded-full px-4 py-2 text-xs text-zinc-400">Feed</Link>
          <Link to="/discover" aria-current="page" className="shrink-0 rounded-full bg-white/[.09] px-4 py-2 text-xs text-white">Discover</Link>
          <Link to="/videos" className="shrink-0 rounded-full px-4 py-2 text-xs text-zinc-400">Videos</Link>
        </nav>
      </header>
      <section className="border-b border-white/[.06] bg-[radial-gradient(ellipse_at_70%_0%,rgba(59,130,246,.18),transparent_45%)]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-blue-300">Find your people</p>
          <h1 className="mt-3 text-4xl font-bold tracking-[-.06em] sm:text-5xl">Discover people.<br/><span className="text-zinc-400">Find your next connection.</span></h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-zinc-400">Explore creators, professionals and interesting voices across the Zexilla community.</p>
          <form onSubmit={submit} className="mt-8 flex max-w-2xl gap-2 rounded-2xl border border-white/10 bg-[#11151e] p-2 shadow-2xl">
            <Search className="ml-3 mt-3 shrink-0 text-zinc-500" size={19}/>
            <input aria-label="Search people" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search names or usernames" className="min-h-11 min-w-0 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-zinc-600"/>
            <button type="submit" className="min-h-11 rounded-xl bg-blue-500 px-5 text-sm font-semibold text-white hover:bg-blue-400">Search</button>
          </form>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-9 sm:px-6">
        <div className="mb-5 flex items-end justify-between gap-4"><div><h2 className="text-xl font-semibold tracking-tight">{params.get('q') ? 'Search results' : 'People to discover'}</h2><p className="mt-1 text-xs text-zinc-500">{params.get('q') ? `Matches for “${params.get('q')}”` : 'Meet members of the community'}</p></div><span className="text-xs text-zinc-600">{people.length} profiles</span></div>
        {loading ? <div className="flex min-h-48 items-center justify-center gap-3 text-sm text-zinc-500"><LoaderCircle className="animate-spin" size={18}/> Finding people…</div> : error ? <div role="alert" className="rounded-2xl border border-rose-400/20 bg-rose-400/[.05] p-5 text-sm text-rose-200">{error}</div> : people.length ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{people.map(person => <article key={person.id} className="rounded-2xl border border-white/[.08] bg-[#10131a] p-5 transition hover:-translate-y-0.5 hover:border-blue-400/30"><div className="flex items-center gap-3"><div className="relative grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-[#252c3a] text-sm font-bold text-blue-100">{person.display_name?.[0]?.toUpperCase() || 'Z'}{person.avatar_url && <img src={person.avatar_url} alt="" className="absolute h-12 w-12 rounded-full object-cover" onError={event => { event.currentTarget.style.display = 'none'; }}/>}</div><div className="min-w-0"><h3 className="truncate text-sm font-semibold">{person.display_name}</h3><p className="truncate text-xs text-zinc-500">@{person.username}</p></div></div><p className="mt-4 min-h-10 text-xs leading-5 text-zinc-400">{person.bio || 'A member of the Zexilla community.'}</p><Link to={'/u/' + person.username} className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/10 text-xs font-semibold text-zinc-200 hover:bg-white/[.06]">View profile <ArrowUpRight size={14}/></Link></article>)}</div> : <div className="rounded-2xl border border-dashed border-white/10 px-5 py-14 text-center"><Users className="mx-auto text-zinc-600" size={26}/><h3 className="mt-4 text-sm font-semibold">No profiles found yet</h3><p className="mt-2 text-xs text-zinc-500">Try another name or come back as more people join.</p><Link to="/social" className="mt-5 inline-flex items-center gap-2 text-xs text-blue-300">Explore the feed <Compass size={14}/></Link></div>}
      </section>
      <footer className="border-t border-white/[.06] py-6 text-center text-[11px] text-zinc-600">Zexilla · Connect. Share. Grow.</footer>
    </main>
  );
}

export default DiscoverPage;
