-- Clients of a studio
create table public.clients (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references public.studios (id) on delete restrict,
  name text not null,
  email text,
  phone text,
  notes text,
  created_at timestamptz not null default now(),
  archived_at timestamptz,
  -- Needed so projects can reference (studio_id, client_id) together
  unique (studio_id, id)
);

-- Photo projects. Each one belongs to a client of the same studio
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references public.studios (id) on delete restrict,
  client_id uuid not null,
  name text not null,
  type text,
  shoot_date date,
  notes text,
  status text not null default 'new' check (
    status in ('new', 'in_progress', 'awaiting_selection', 'album_design', 'completed', 'archived')
  ),
  created_at timestamptz not null default now(),
  foreign key (studio_id, client_id)
    references public.clients (studio_id, id) on delete restrict
);

-- Speeds up "all projects of this client"
create index projects_studio_client_idx on public.projects (studio_id, client_id);

-- RLS on with no policies yet: the app cannot read or write any row
alter table public.clients enable row level security;
alter table public.projects enable row level security;
