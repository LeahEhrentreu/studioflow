-- Server-side validation. Applies to every write, even one that skips our form.
-- Empty phone and email (null) are still allowed.
-- The same rules exist in src/lib/validateClient.ts for quick messages.
alter table public.clients
  add constraint clients_name_not_blank check (name ~ '\S'),
  add constraint clients_phone_valid check (
    phone ~ '^\+?[0-9 ()-]+$'
    and length(regexp_replace(phone, '[^0-9]', '', 'g')) between 9 and 15
  ),
  add constraint clients_email_valid check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$');
