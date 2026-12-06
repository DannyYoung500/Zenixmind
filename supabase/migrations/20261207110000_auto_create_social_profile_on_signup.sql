-- Create a public social profile automatically for newly registered accounts.
-- Existing accounts are not bulk-exposed; their profile is created when they enter Social.

create or replace function public.handle_new_auth_user_profile()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_display_name text;
  v_base_username text;
  v_username text;
begin
  v_display_name := left(
    coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Member'
    ),
    50
  );

  v_base_username := lower(
    regexp_replace(
      btrim(coalesce(
        nullif(new.raw_user_meta_data ->> 'username', ''),
        nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
        'member'
      )),
      '[^a-zA-Z0-9_-]+',
      '-',
      'g'
    )
  );
  v_base_username := trim(both '-' from v_base_username);
  if char_length(v_base_username) < 2 then
    v_base_username := 'member';
  end if;

  v_username := left(v_base_username, 11) || '-' || left(replace(new.id::text, '-', ''), 10);

  insert into public.profiles (id, username, display_name, bio, avatar_url)
  values (
    new.id,
    v_username,
    coalesce(nullif(v_display_name, ''), 'Member'),
    '',
    coalesce(
      nullif(new.raw_user_meta_data ->> 'avatar_url', ''),
      nullif(new.raw_user_meta_data ->> 'picture', '')
    )
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_auth_user_profile() from public, anon, authenticated;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute function public.handle_new_auth_user_profile();
