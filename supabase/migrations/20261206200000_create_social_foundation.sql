create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (username ~ '^[a-z0-9_][a-z0-9_-]{1,22}[a-z0-9_]$'),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 50),
  bio text not null default '' check (char_length(bio) <= 160),
  avatar_url text,
  website text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index profiles_username_lower_uidx on public.profiles (lower(username));

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null default '' check (char_length(btrim(body)) <= 5000),
  media jsonb not null default '[]'::jsonb check (jsonb_typeof(media) = 'array' and jsonb_array_length(media) <= 4),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint posts_require_text_or_media check (char_length(btrim(body)) > 0 or jsonb_array_length(media) > 0)
);

create table public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  constraint prevent_self_follow check (follower_id <> following_id)
);

create table public.post_likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.follows enable row level security;
alter table public.post_likes enable row level security;
alter table public.post_comments enable row level security;

create policy "Public profiles are readable by everyone"
  on public.profiles for select to anon, authenticated using (true);
create policy "Users create their own profile"
  on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "Users update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Public posts are readable by everyone"
  on public.posts for select to anon, authenticated using (deleted_at is null);
create policy "Users create their own posts"
  on public.posts for insert to authenticated with check ((select auth.uid()) = author_id);
create policy "Authors update their own posts"
  on public.posts for update to authenticated
  using ((select auth.uid()) = author_id)
  with check ((select auth.uid()) = author_id);
create policy "Authors delete their own posts"
  on public.posts for delete to authenticated using ((select auth.uid()) = author_id);

create policy "Follow graph is public"
  on public.follows for select to anon, authenticated using (true);
create policy "Users follow from their own account"
  on public.follows for insert to authenticated with check ((select auth.uid()) = follower_id);
create policy "Users unfollow from their own account"
  on public.follows for delete to authenticated using ((select auth.uid()) = follower_id);

create policy "Post likes are public"
  on public.post_likes for select to anon, authenticated using (true);
create policy "Users like posts as themselves"
  on public.post_likes for insert to authenticated with check ((select auth.uid()) = user_id and exists (select 1 from public.posts p where p.id = post_id and p.deleted_at is null));
create policy "Users remove their own likes"
  on public.post_likes for delete to authenticated using ((select auth.uid()) = user_id);

create policy "Public post comments are readable"
  on public.post_comments for select to anon, authenticated using (deleted_at is null);
create policy "Users create comments as themselves"
  on public.post_comments for insert to authenticated with check ((select auth.uid()) = author_id and exists (select 1 from public.posts p where p.id = post_id and p.deleted_at is null));
create policy "Users delete their own comments"
  on public.post_comments for delete to authenticated using ((select auth.uid()) = author_id);

grant select on public.profiles, public.posts, public.follows, public.post_likes, public.post_comments to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant insert, update, delete on public.posts to authenticated;
grant insert, delete on public.follows, public.post_likes to authenticated;
grant insert, delete on public.post_comments to authenticated;

create index posts_created_at_idx on public.posts (created_at desc) where deleted_at is null;
create index posts_author_created_idx on public.posts (author_id, created_at desc) where deleted_at is null;
create index follows_following_idx on public.follows (following_id, created_at desc);
create index post_likes_post_idx on public.post_likes (post_id);
create index post_comments_post_created_idx on public.post_comments (post_id, created_at) where deleted_at is null;

create view public.social_post_feed with (security_invoker = true) as
select
  p.id,
  p.author_id,
  p.body,
  p.media,
  p.created_at,
  p.updated_at,
  pr.username as author_username,
  pr.display_name as author_display_name,
  pr.avatar_url as author_avatar_url,
  (select count(*)::integer from public.post_likes l where l.post_id = p.id) as likes_count,
  (select count(*)::integer from public.post_comments c where c.post_id = p.id and c.deleted_at is null) as comments_count
from public.posts p
join public.profiles pr on pr.id = p.author_id
where p.deleted_at is null;

grant select on public.social_post_feed to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'social-media',
  'social-media',
  true,
  26214400,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Public social media files are readable"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'social-media');
create policy "Users upload to their own social media folder"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'social-media' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Users update their own social media files"
  on storage.objects for update to authenticated
  using (bucket_id = 'social-media' and owner_id = (select auth.uid())::text)
  with check (bucket_id = 'social-media' and owner_id = (select auth.uid())::text);
create policy "Users delete their own social media files"
  on storage.objects for delete to authenticated
  using (bucket_id = 'social-media' and owner_id = (select auth.uid())::text);
