-- Keep project-file ownership checks stable per statement for better RLS performance.
drop policy if exists "Users manage their own project files" on public.project_files;
create policy "Users manage their own project files"
  on public.project_files for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
