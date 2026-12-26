-- Proves that photographer A cannot reach photographer B's data.
-- Uses fake data only. The rollback at the end removes all of it.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-00000000000a', 'a@example.test'),
  ('00000000-0000-4000-8000-00000000000b', 'b@example.test');
insert into public.studios (id, name) values
  ('10000000-0000-4000-8000-00000000000a', 'Studio A'),
  ('10000000-0000-4000-8000-00000000000b', 'Studio B');
insert into public.studio_members (studio_id, user_id) values
  ('10000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-00000000000a'),
  ('10000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-00000000000b');
insert into public.clients (id, studio_id, name) values
  ('20000000-0000-4000-8000-00000000000a', '10000000-0000-4000-8000-00000000000a', 'Client A'),
  ('20000000-0000-4000-8000-00000000000b', '10000000-0000-4000-8000-00000000000b', 'Client B');
insert into public.projects (studio_id, client_id, name) values
  ('10000000-0000-4000-8000-00000000000a', '20000000-0000-4000-8000-00000000000a', 'Project A'),
  ('10000000-0000-4000-8000-00000000000b', '20000000-0000-4000-8000-00000000000b', 'Project B');

-- From here on, act as photographer A
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-00000000000a","role":"authenticated"}', true);
set local role authenticated;

do $$
declare
  changed integer;
begin
  -- A sees her own data, and only hers
  if (select array_agg(name) from public.studios) is distinct from array['Studio A'] then
    raise exception 'FAIL: wrong studios visible';
  end if;
  if (select array_agg(name) from public.clients) is distinct from array['Client A'] then
    raise exception 'FAIL: wrong clients visible';
  end if;
  if (select array_agg(name) from public.projects) is distinct from array['Project A'] then
    raise exception 'FAIL: wrong projects visible';
  end if;
  if (select count(*) from public.studio_members) <> 1 then
    raise exception 'FAIL: wrong memberships visible';
  end if;

  -- A can add a client to her own studio
  insert into public.clients (studio_id, name)
  values ('10000000-0000-4000-8000-00000000000a', 'New client');

  -- A cannot change B's client
  update public.clients set name = 'Hacked'
  where id = '20000000-0000-4000-8000-00000000000b';
  get diagnostics changed = row_count;
  if changed <> 0 then
    raise exception 'FAIL: A changed a client of B';
  end if;

  -- A cannot add a client to B's studio
  begin
    insert into public.clients (studio_id, name)
    values ('10000000-0000-4000-8000-00000000000b', 'Intruder');
    raise exception 'FAIL: A added a client to studio B';
  exception when insufficient_privilege then null;
  end;

  -- A cannot move her client into B's studio
  begin
    update public.clients set studio_id = '10000000-0000-4000-8000-00000000000b'
    where name = 'New client';
    raise exception 'FAIL: A moved a client to studio B';
  exception when insufficient_privilege then null;
  end;

  -- A cannot link her project to B's client
  begin
    insert into public.projects (studio_id, client_id, name)
    values ('10000000-0000-4000-8000-00000000000a',
            '20000000-0000-4000-8000-00000000000b', 'Mixed');
    raise exception 'FAIL: project linked to a client of another studio';
  exception when foreign_key_violation then null;
  end;

  -- A cannot make herself a member of B's studio
  begin
    insert into public.studio_members (studio_id, user_id)
    values ('10000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-00000000000a');
    raise exception 'FAIL: A joined studio B';
  exception when insufficient_privilege then null;
  end;
end $$;

-- A visitor who is not logged in cannot read anything
set local role anon;
do $$
begin
  begin
    perform 1 from public.clients;
    raise exception 'FAIL: visitor can read clients';
  exception when insufficient_privilege then null;
  end;
end $$;

rollback;

select 'ALL TESTS PASSED' as result;
