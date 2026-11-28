-- Soul Seeking Masterclass: sign-ups table.
-- Run this once in Supabase → SQL Editor.

create table if not exists public.masterclass_registrations (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  email text not null check (position('@' in email) > 1),
  whatsapp text not null,
  class_name text not null default 'Soul Seeking Masterclass',
  class_date timestamptz,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  joined_whatsapp boolean not null default false,
  attended boolean not null default false,
  created_at timestamptz not null default now(),
  constraint unique_email_per_class unique (email, class_name)
);

create index if not exists masterclass_registrations_created_at_idx
  on public.masterclass_registrations (created_at desc);

alter table public.masterclass_registrations enable row level security;

-- The public form can add a row, nothing else. Reading the list needs the dashboard or the service role.
drop policy if exists "Public can register" on public.masterclass_registrations;
create policy "Public can register"
  on public.masterclass_registrations
  for insert
  to anon
  with check (true);

-- The REST API also needs table privileges for the anon role.
grant insert on public.masterclass_registrations to anon;
