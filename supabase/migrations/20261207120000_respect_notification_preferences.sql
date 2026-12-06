-- Respect each user's persisted notification preferences when creating inbox events.
-- Missing preference values default to enabled so existing accounts keep receiving notifications.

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
  v_preference_key text;
  v_enabled boolean := true;
begin
  if tg_table_name = 'follows' then
    v_recipient := new.following_id;
    v_actor := new.follower_id;
    v_event := 'follow';
    v_entity_type := 'profile';
    v_entity_id := new.follower_id;
    v_preference_key := 'follows';
  elsif tg_table_name = 'post_likes' then
    select p.author_id into v_recipient
    from public.posts p
    where p.id = new.post_id and p.deleted_at is null;
    v_actor := new.user_id;
    v_event := 'like';
    v_entity_type := 'post';
    v_entity_id := new.post_id;
    v_preference_key := 'likes';
  elsif tg_table_name = 'post_comments' then
    select p.author_id into v_recipient
    from public.posts p
    where p.id = new.post_id and p.deleted_at is null;
    v_actor := new.author_id;
    v_event := 'comment';
    v_entity_type := 'comment';
    v_entity_id := new.id;
    v_preference_key := 'comments';
  else
    return new;
  end if;

  if v_recipient is not null and v_actor is not null and v_recipient <> v_actor then
    select not coalesce(
      (preferences -> 'notifications' -> v_preference_key) = 'false'::jsonb,
      false
    )
    into v_enabled
    from public.user_settings
    where user_id = v_recipient;

    if coalesce(v_enabled, true) then
      insert into public.notifications (recipient_id, actor_id, event_type, entity_type, entity_id)
      values (v_recipient, v_actor, v_event, v_entity_type, v_entity_id);
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.create_social_notification() from public, anon, authenticated;
