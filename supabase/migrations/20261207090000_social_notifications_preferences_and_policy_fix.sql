-- Zexilla social reliability: notifications, synced preferences, and block-policy correction.
-- Safe to apply to an existing database; no user content is deleted.

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  event_type text not null check (event_type in ('follow', 'like', 'comment')),
  entity_type text not null check (entity_type in ('profile', 'post', 'comment')),
  entity_id uuid not null,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  constraint notifications_no_self_event check (actor_id is null or actor_id <> recipient_id)
);

create index if not exists notifications_recipient_created_idx
  on public.notifications (recipient_id, created_at desc);
create index if not exists notifications_unread_idx
  on public.notifications (recipient_id, created_at desc)
  where read_at is null;

alter table public.notifications enable row level security;

drop policy if exists "Users read their own notifications" on public.notifications;
create policy "Users read their own notifications"
  on public.notifications for select to authenticated
  using ((select auth.uid()) = recipient_id);

drop policy if exists "Users update read state on their own notifications" on public.notifications;
create policy "Users update read state on their own notifications"
  on public.notifications for update to authenticated
  using ((select auth.uid()) = recipient_id)
  with check ((select auth.uid()) = recipient_id);

drop policy if exists "Users delete their own notifications" on public.notifications;
create policy "Users delete their own notifications"
  on public.notifications for delete to authenticated
  using ((select auth.uid()) = recipient_id);

grant select, delete on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;
revoke insert on public.notifications from anon, authenticated;

create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  preferences jsonb not null default '{}'::jsonb
    check (jsonb_typeof(preferences) = 'object'),
  updated_at timestamptz not null default now()
);

alter table public.user_settings enable row level security;

drop policy if exists "Users manage their own settings" on public.user_settings;
create policy "Users manage their own settings"
  on public.user_settings for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update on public.user_settings to authenticated;

-- Qualify both sides so blocks in either direction are enforced.
drop policy if exists "Users create comments as themselves" on public.post_comments;
create policy "Users create comments as themselves"
  on public.post_comments for insert to authenticated
  with check (
    (select auth.uid()) = post_comments.author_id
    and exists (
      select 1 from public.posts p
      where p.id = post_comments.post_id and p.deleted_at is null
    )
    and not exists (
      select 1
      from public.user_blocks b
      join public.posts p on p.id = post_comments.post_id
      where
        (b.blocker_id = post_comments.author_id and b.blocked_id = p.author_id)
        or
        (b.blocker_id = p.author_id and b.blocked_id = post_comments.author_id)
    )
  );

-- Trigger-only SECURITY DEFINER function; direct API execution is revoked.
create or replace function public.create_social_notification()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_recipient uuid;
  v_actor uuid;
  v_event text;
  v_entity_type text;
  v_entity_id uuid;
begin
  if tg_table_name = 'follows' then
    v_recipient := new.following_id;
    v_actor := new.follower_id;
    v_event := 'follow';
    v_entity_type := 'profile';
    v_entity_id := new.follower_id;
  elsif tg_table_name = 'post_likes' then
    select p.author_id into v_recipient
    from public.posts p
    where p.id = new.post_id and p.deleted_at is null;
    v_actor := new.user_id;
    v_event := 'like';
    v_entity_type := 'post';
    v_entity_id := new.post_id;
  elsif tg_table_name = 'post_comments' then
    select p.author_id into v_recipient
    from public.posts p
    where p.id = new.post_id and p.deleted_at is null;
    v_actor := new.author_id;
    v_event := 'comment';
    v_entity_type := 'comment';
    v_entity_id := new.id;
  else
    return new;
  end if;

  if v_recipient is not null and v_actor is not null and v_recipient <> v_actor then
    insert into public.notifications (recipient_id, actor_id, event_type, entity_type, entity_id)
    values (v_recipient, v_actor, v_event, v_entity_type, v_entity_id);
  end if;
  return new;
end;
$$;

revoke all on function public.create_social_notification() from public, anon, authenticated;

drop trigger if exists social_follow_notification on public.follows;
create trigger social_follow_notification after insert on public.follows
for each row execute function public.create_social_notification();

drop trigger if exists social_like_notification on public.post_likes;
create trigger social_like_notification after insert on public.post_likes
for each row execute function public.create_social_notification();

drop trigger if exists social_comment_notification on public.post_comments;
create trigger social_comment_notification after insert on public.post_comments
for each row execute function public.create_social_notification();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at before update on public.posts
for each row execute function public.set_updated_at();

drop trigger if exists user_settings_set_updated_at on public.user_settings;
create trigger user_settings_set_updated_at before update on public.user_settings
for each row execute function public.set_updated_at();

revoke all on function public.set_updated_at() from public, anon, authenticated;
