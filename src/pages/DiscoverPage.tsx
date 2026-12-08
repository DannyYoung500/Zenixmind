import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Users, ArrowUpRight, Compass, LoaderCircle, UserPlus, UserCheck } from 'lucide-react';
import { BrandMark } from '../components/brand-mark';
import { useAuth } from '../lib/auth-context';
import { getSupabase } from '../lib/supabase';

type Person = {
  id: string;
  username: string;
  display_name: string;
  bio: string | null;
  avatar_url: string | null;
};

export function DiscoverPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [people, setPeople] = useState<Person[]>([]);
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadFollowing = useCallback(async () => {
    if (!user) {
      setFollowingIds(new Set());
      return;
    }
    const { data } = await getSupabase().from('follows').select('following_id').eq('follower_id', user.id);
    setFollowingIds(new Set((data || []).map((row: { following_id: string }) => row.following_id)));
  }, [user?.id]);

  const search = async (term: string) => {
    setLoading(true);
    setError('');
    try {
      let request = getSupabase()
        .from('profiles')
        .select('id,username,display_name,bio,avatar_url')
        .order('updated_at', { ascending: false })
        .limit(36);
      const clean = term.trim().replace(/[,%()]/g, ' ');
      if (clean) request = request.or(`username.ilike.%${clean}%,display_name.ilike.%${clean}%`);
      if (user) request = request.neq('id', user.id);
      const { data, error: queryError } = await request;
      if (queryError) throw queryError;
      setPeople((data || []) as Person[]);
      await loadFollowing();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'People could not be loaded. Try again.');
      setPeople([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void search(params.get('q') || '');
  }, [user?.id, params]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next = query.trim();
    setParams(next ? { q: next } : {});
  };

  const toggleFollow = async (person: Person) => {
    if (!user) {
      setError('Sign in to follow people.');
      return;
    }
    const isFollowing = followingIds.has(person.id);
    setBusyId(person.id);
    setError('');
    try {
      if (isFollowing) {
        const { error: delErr } = await getSupabase()
          .from('follows')
          .delete()
          .eq('follower_id', user.id)
          .eq('following_id', person.id);
        if (delErr) throw delErr;
        setFollowingIds((prev) => {
          const next = new Set(prev);
          next.delete(person.id);
          return next;
        });
      } else {
        const { error: insErr } = await getSupabase().from('follows').insert({
          follower_id: user.id,
          following_id: person.id
        });
        if (insErr) throw insErr;
        setFollowingIds((prev) => new Set(prev).add(person.id));
        // Best-effort notification for the followed user
        try {
          await getSupabase().from('notifications').insert({
            recipient_id: person.id,
            actor_id: user.id,
            event_type: 'follow',
            entity_type: 'profile',
            entity_id: user.id
          });
        } catch {
          /* optional table */
        }
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not update follow.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="min-h-screen bg-black text-white">
      <header className="sticky top-0 z-30 border-b border-white/[.08] bg-black/90 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:h-16 sm:px-6">
          <Link to="/social" className="flex items-center gap-2.5">
            <BrandMark size={30} />
            <span className="font-bold tracking-[-.04em]">ZEXILLA</span>
          </Link>
          <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
            <Link to="/social" className="rounded-full px-4 py-2 text-sm text-zinc-400 hover:bg-white/[.06] hover:text-white">
              Feed
            </Link>
            <Link to="/discover" aria-current="page" className="rounded-full bg-white/[.09] px-4 py-2 text-sm text-white">
              Discover
            </Link>
            <Link to="/videos" className="rounded-full px-4 py-2 text-sm text-zinc-400 hover:bg-white/[.06] hover:text-white">
              Videos
            </Link>
            {user && (
              <Link to="/notifications" className="rounded-full px-4 py-2 text-sm text-zinc-400 hover:bg-white/[.06] hover:text-white">
                Notifications
              </Link>
            )}
          </nav>
          <Link
            to={user ? '/social' : '/signup'}
            className="rounded-full bg-[#1877F2] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#166fe5]"
          >
            {user ? 'My feed' : 'Join ZEXILLA'}
          </Link>
        </div>
      </header>

      <section className="border-b border-white/[.06] bg-[radial-gradient(ellipse_at_70%_0%,rgba(24,119,242,.2),transparent_45%)]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#1877F2]">Find your people</p>
          <h1 className="mt-3 text-3xl font-bold tracking-[-.05em] sm:text-5xl">
            Discover people.
            <br />
            <span className="text-zinc-400">Follow who inspires you.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-zinc-400">
            Search the community and build your following feed with one tap.
          </p>
          <form
            onSubmit={submit}
            className="mt-7 flex max-w-2xl gap-2 rounded-2xl border border-white/10 bg-[#11151e] p-2 shadow-2xl"
          >
            <Search className="ml-3 mt-3 shrink-0 text-zinc-500" size={19} />
            <input
              aria-label="Search people"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search names or usernames"
              className="min-h-11 min-w-0 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-zinc-600"
            />
            <button
              type="submit"
              className="min-h-11 rounded-xl bg-[#1877F2] px-5 text-sm font-semibold text-white hover:bg-[#166fe5]"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-9 sm:px-6">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              {params.get('q') ? 'Search results' : 'People to discover'}
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              {params.get('q') ? `Matches for “${params.get('q')}”` : 'Meet members of the community'}
            </p>
          </div>
          <span className="text-xs text-zinc-600">{people.length} profiles</span>
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-2xl border border-rose-400/20 bg-rose-400/[.05] p-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-48 items-center justify-center gap-3 text-sm text-zinc-500">
            <LoaderCircle className="animate-spin" size={18} /> Finding people…
          </div>
        ) : people.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {people.map((person) => {
              const isFollowing = followingIds.has(person.id);
              const busy = busyId === person.id;
              return (
                <article
                  key={person.id}
                  className="rounded-2xl border border-white/[.08] bg-[#10131a] p-5 transition hover:border-[#1877F2]/40"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-[#252c3a] text-sm font-bold text-blue-100">
                      {person.display_name?.[0]?.toUpperCase() || 'Z'}
                      {person.avatar_url && (
                        <img
                          src={person.avatar_url}
                          alt=""
                          className="absolute h-12 w-12 rounded-full object-cover"
                          onError={(event) => {
                            event.currentTarget.style.display = 'none';
                          }}
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold">{person.display_name}</h3>
                      <p className="truncate text-xs text-zinc-500">@{person.username}</p>
                    </div>
                  </div>
                  <p className="mt-4 min-h-10 text-xs leading-5 text-zinc-400">
                    {person.bio || 'A member of the ZEXILLA community.'}
                  </p>
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      disabled={busy || !user}
                      onClick={() => void toggleFollow(person)}
                      className={`inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition disabled:opacity-50 ${
                        isFollowing
                          ? 'border border-white/15 bg-white/[.06] text-zinc-200 hover:bg-white/[.1]'
                          : 'bg-[#1877F2] text-white hover:bg-[#166fe5]'
                      }`}
                    >
                      {busy ? (
                        <LoaderCircle size={14} className="animate-spin" />
                      ) : isFollowing ? (
                        <>
                          <UserCheck size={14} /> Following
                        </>
                      ) : (
                        <>
                          <UserPlus size={14} /> Follow
                        </>
                      )}
                    </button>
                    <Link
                      to={'/u/' + person.username}
                      className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-white/10 px-3 text-xs font-semibold text-zinc-200 hover:bg-white/[.06]"
                    >
                      Profile <ArrowUpRight size={14} />
                    </Link>
                  </div>
                  {!user && (
                    <p className="mt-2 text-[10px] text-zinc-600">
                      <Link to="/login" className="text-[#1877F2] hover:underline">
                        Sign in
                      </Link>{' '}
                      to follow
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/10 px-5 py-14 text-center">
            <Users className="mx-auto text-zinc-600" size={26} />
            <h3 className="mt-4 text-sm font-semibold">No profiles found yet</h3>
            <p className="mt-2 text-xs text-zinc-500">Try another name or come back as more people join.</p>
            <Link to="/social" className="mt-5 inline-flex items-center gap-2 text-xs text-[#1877F2]">
              Explore the feed <Compass size={14} />
            </Link>
          </div>
        )}
      </section>

      <footer className="border-t border-white/[.06] py-6 text-center text-[11px] text-zinc-600">
        ZEXILLA · Connect. Share. Grow.
      </footer>
    </main>
  );
}

export default DiscoverPage;
