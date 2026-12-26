-- Proves that the database itself rejects invalid client details.
-- Uses fake data only. The rollback at the end removes all of it.
begin;

insert into public.studios (id, name)
values ('10000000-0000-4000-8000-00000000000c', 'Test studio');

do $$
declare
  studio constant uuid := '10000000-0000-4000-8000-00000000000c';
  bad record;
begin
  -- Valid details are accepted
  insert into public.clients (studio_id, name, phone, email) values
    (studio, 'Mobile', '050-123 4567', 'name@example.com'),
    (studio, 'Landline', '(02) 1234567', null),
    (studio, 'International', '+972501234567', null),
    (studio, 'No details', null, null);

  -- Each of these must be rejected
  for bad in
    select * from (values
      ('Letters in phone', '02/78413513atcgvhybujnkl', null),
      ('Short phone', '12345', null),
      ('Long phone', '1234567890123456', null),
      ('Empty phone', '', null),
      ('Email without domain ending', null, 'name@example'),
      ('Email with space', null, 'na me@example.com'),
      ('   ', null, null)
    ) as t (name, phone, email)
  loop
    begin
      insert into public.clients (studio_id, name, phone, email)
      values (studio, bad.name, bad.phone, bad.email);
    exception when check_violation then
      continue;
    end;
    raise exception 'FAIL: accepted invalid client: %', bad;
  end loop;
end $$;

rollback;

select 'ALL TESTS PASSED' as result;
