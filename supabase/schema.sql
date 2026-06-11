-- Run this in Supabase SQL editor once.

create extension if not exists "pgcrypto";

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  client text,
  location text,
  created_at timestamptz not null default now()
);

create table if not exists sections (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  title text not null,
  sort_order int not null default 0
);

create table if not exists line_items (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references sections(id) on delete cascade,
  item_code text,
  description text not null,
  unit text,
  qty_total numeric not null default 0,
  qty_done numeric not null default 0,
  total_unit numeric,
  total_qty numeric,
  sort_order int not null default 0
);

create index if not exists idx_sections_project on sections(project_id);
create index if not exists idx_items_section on line_items(section_id);

-- RLS: only owner can see their own projects
alter table projects enable row level security;
alter table sections enable row level security;
alter table line_items enable row level security;

drop policy if exists "owner_projects" on projects;
create policy "owner_projects" on projects
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists "owner_sections" on sections;
create policy "owner_sections" on sections
  for all using (exists (select 1 from projects p where p.id = sections.project_id and p.owner_id = auth.uid()))
  with check (exists (select 1 from projects p where p.id = sections.project_id and p.owner_id = auth.uid()));

drop policy if exists "owner_items" on line_items;
create policy "owner_items" on line_items
  for all using (exists (
    select 1 from sections s join projects p on p.id = s.project_id
    where s.id = line_items.section_id and p.owner_id = auth.uid()))
  with check (exists (
    select 1 from sections s join projects p on p.id = s.project_id
    where s.id = line_items.section_id and p.owner_id = auth.uid()));
