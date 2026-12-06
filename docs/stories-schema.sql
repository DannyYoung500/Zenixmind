-- ZenixMind 24-hour stories
-- Run in Supabase SQL editor (Dashboard → SQL)

create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users (id) on delete cascade,
  media jsonb not null default '[]'::jsonb,
  caption text not null default '',
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);

create index if not exists stories_author_created_idx on public.stories (author_id, created_at desc);
create index if not exists stories_expires_idx on public.stories (expires_at);

create table if not exists public.story_views (
  story_id uuid not null references public.stories (id) on delete cascade,
  viewer_id uuid not null references auth.users (id) on delete cascade,
  viewed_at timestamptz not null default now(),
  primary key (story_id, viewer_id)
);

alter table public.stories enable row level security;
alter table public.story_views enable row level security;

-- Anyone signed-in can read non-expired stories
drop policy if exists "stories_select_active" on public.stories;
create policy "stories_select_active" on public.stories
  for select to authenticated
  using (expires_at > now());

-- Authors manage their own stories
drop policy if exists "stories_insert_own" on public.stories;
create policy "stories_insert_own" on public.stories
  for insert to authenticated
  with check (auth.uid() = author_id);

drop policy if exists "stories_delete_own" on public.stories;
create policy "stories_delete_own" on public.stories
  for delete to authenticated
  using (auth.uid() = author_id);

drop policy if exists "story_views_select" on public.story_views;
create policy "story_views_select" on public.story_views
  for select to authenticated
  using (true);

drop policy if exists "story_views_insert_own" on public.story_views;
create policy "story_views_insert_own" on public.story_views
  for insert to authenticated
  with check (auth.uid() = viewer_id);

-- Optional: auto-clean expired rows (run periodically or via cron)
-- delete from public.stories where expires_at < now();
