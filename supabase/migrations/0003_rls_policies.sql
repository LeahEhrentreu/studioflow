-- Helper lives in a private schema, so it is not exposed through the API
create schema if not exists private;
grant usage on schema private to authenticated;

-- Studios the logged-in user belongs to
create function private.my_studio_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select studio_id from public.studio_members where user_id = auth.uid()
$$;

revoke all on function private.my_studio_ids() from public;
grant execute on function private.my_studio_ids() to authenticated;

-- Table permissions: visitors who are not logged in get nothing,
-- logged-in users get only the actions listed here
revoke all on public.profiles, public.studios, public.studio_members,
  public.clients, public.projects from anon, authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select, update (name) on public.studios to authenticated;
grant select on public.studio_members to authenticated;
grant select, insert, update on public.clients to authenticated;
grant select, insert, update on public.projects to authenticated;

-- profiles: only my own
create policy "Read own profile" on public.profiles
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Create own profile" on public.profiles
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Update own profile" on public.profiles
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- studios: only studios I belong to
create policy "Read my studios" on public.studios
  for select to authenticated using (id in (select private.my_studio_ids()));
create policy "Update my studios" on public.studios
  for update to authenticated
  using (id in (select private.my_studio_ids()))
  with check (id in (select private.my_studio_ids()));

-- studio_members: read only, so nobody can add themselves to a studio
create policy "Read my memberships" on public.studio_members
  for select to authenticated using (user_id = (select auth.uid()));

-- clients: only in my studios. No delete, clients are archived
create policy "Read studio clients" on public.clients
  for select to authenticated using (studio_id in (select private.my_studio_ids()));
create policy "Create studio clients" on public.clients
  for insert to authenticated with check (studio_id in (select private.my_studio_ids()));
create policy "Update studio clients" on public.clients
  for update to authenticated
  using (studio_id in (select private.my_studio_ids()))
  with check (studio_id in (select private.my_studio_ids()));

-- projects: only in my studios. No delete, projects are archived
create policy "Read studio projects" on public.projects
  for select to authenticated using (studio_id in (select private.my_studio_ids()));
create policy "Create studio projects" on public.projects
  for insert to authenticated with check (studio_id in (select private.my_studio_ids()));
create policy "Update studio projects" on public.projects
  for update to authenticated
  using (studio_id in (select private.my_studio_ids()))
  with check (studio_id in (select private.my_studio_ids()));
