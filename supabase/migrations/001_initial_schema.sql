-- ============================================================================
-- VK Real Estates — Supabase Database Schema, Storage Bucket & RLS Policies
-- Configured for Supabase Third-Party Auth with Firebase (Project: vk-real-estates)
-- ============================================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. TABLES
-- ----------------------------------------------------------------------------

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique,
  description text not null default '',
  price numeric not null default 0,
  price_label text not null default '',
  area_value numeric not null default 0,
  area_unit text not null default 'Sq. Yds' check (area_unit in ('Sq. Yds', 'Acres', 'Sq. Ft')),
  location text not null,
  approval_type text not null default 'HMDA' check (approval_type in ('HMDA', 'DTCP', 'RERA', 'GHMC', 'Clear Title')),
  rera_number text,
  facing text not null default 'East / North',
  road_width text not null default '40 ft & 60 ft Blacktop',
  status text not null default 'Available' check (status in ('Available', 'Fast Selling', 'Sold')),
  amenities jsonb not null default '[]'::jsonb,
  nearby_landmarks jsonb not null default '[]'::jsonb,
  latitude double precision,
  longitude double precision,
  google_maps_url text,
  video_url text,
  cover_image text,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.property_media (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  media_type text not null check (media_type in ('image', 'video')),
  url text not null,
  storage_path text,
  caption text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete set null,
  property_title text,
  name text not null,
  email text not null,
  phone text not null,
  message text not null default '',
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now()
);

-- Indexes for common queries
create index if not exists idx_properties_status on public.properties(status);
create index if not exists idx_properties_location on public.properties(location);
create index if not exists idx_property_media_property_id on public.property_media(property_id, sort_order);
create index if not exists idx_inquiries_created_at on public.inquiries(created_at desc);

-- Auto-update `updated_at` timestamp
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_properties_updated_at on public.properties;
create trigger trg_properties_updated_at
before update on public.properties
for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------

alter table public.properties enable row level security;
alter table public.property_media enable row level security;
alter table public.inquiries enable row level security;

grant usage on schema public to anon, authenticated;
grant select on table public.properties to anon, authenticated;
grant insert, update, delete on table public.properties to authenticated;
grant select on table public.property_media to anon, authenticated;
grant insert, update, delete on table public.property_media to authenticated;
grant insert on table public.inquiries to anon, authenticated;
grant select, update, delete on table public.inquiries to authenticated;

-- Public read access for properties
drop policy if exists "Public can view properties" on public.properties;
create policy "Public can view properties"
on public.properties
for select
to anon, authenticated
using (true);

-- Admin write access for properties
drop policy if exists "Admins can insert properties" on public.properties;
create policy "Admins can insert properties"
on public.properties
for insert
to authenticated
with check ((auth.jwt() ->> 'app_role') = 'admin');

drop policy if exists "Admins can update properties" on public.properties;
create policy "Admins can update properties"
on public.properties
for update
to authenticated
using ((auth.jwt() ->> 'app_role') = 'admin')
with check ((auth.jwt() ->> 'app_role') = 'admin');

drop policy if exists "Admins can delete properties" on public.properties;
create policy "Admins can delete properties"
on public.properties
for delete
to authenticated
using ((auth.jwt() ->> 'app_role') = 'admin');

-- Public read access for property_media
drop policy if exists "Public can view property media" on public.property_media;
create policy "Public can view property media"
on public.property_media
for select
to anon, authenticated
using (true);

-- Admin write access for property_media
drop policy if exists "Admins can insert property media" on public.property_media;
create policy "Admins can insert property media"
on public.property_media
for insert
to authenticated
with check ((auth.jwt() ->> 'app_role') = 'admin');

drop policy if exists "Admins can update property media" on public.property_media;
create policy "Admins can update property media"
on public.property_media
for update
to authenticated
using ((auth.jwt() ->> 'app_role') = 'admin')
with check ((auth.jwt() ->> 'app_role') = 'admin');

drop policy if exists "Admins can delete property media" on public.property_media;
create policy "Admins can delete property media"
on public.property_media
for delete
to authenticated
using ((auth.jwt() ->> 'app_role') = 'admin');

-- Public lead submission (INSERT only) for inquiries
drop policy if exists "Public can submit inquiries" on public.inquiries;
create policy "Public can submit inquiries"
on public.inquiries
for insert
to anon, authenticated
with check (true);

-- Admin-only read/update/delete for inquiries
drop policy if exists "Admins can view inquiries" on public.inquiries;
create policy "Admins can view inquiries"
on public.inquiries
for select
to authenticated
using ((auth.jwt() ->> 'app_role') = 'admin');

drop policy if exists "Admins can update inquiries" on public.inquiries;
create policy "Admins can update inquiries"
on public.inquiries
for update
to authenticated
using ((auth.jwt() ->> 'app_role') = 'admin')
with check ((auth.jwt() ->> 'app_role') = 'admin');

drop policy if exists "Admins can delete inquiries" on public.inquiries;
create policy "Admins can delete inquiries"
on public.inquiries
for delete
to authenticated
using ((auth.jwt() ->> 'app_role') = 'admin');

-- ----------------------------------------------------------------------------
-- 3. SUPABASE STORAGE BUCKET (`property-media`) & STORAGE RLS
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('property-media', 'property-media', true)
on conflict (id) do update set public = true;

-- Public read access to property-media bucket
drop policy if exists "Public can view property-media" on storage.objects;
create policy "Public can view property-media"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'property-media');

-- Strictly restrict INSERT / UPDATE / DELETE on property-media to Firebase admins
drop policy if exists "Admins can upload property-media" on storage.objects;
create policy "Admins can upload property-media"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'property-media'
  and (auth.jwt() ->> 'app_role') = 'admin'
);

drop policy if exists "Admins can update property-media" on storage.objects;
create policy "Admins can update property-media"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'property-media'
  and (auth.jwt() ->> 'app_role') = 'admin'
)
with check (
  bucket_id = 'property-media'
  and (auth.jwt() ->> 'app_role') = 'admin'
);

drop policy if exists "Admins can delete property-media" on storage.objects;
create policy "Admins can delete property-media"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'property-media'
  and (auth.jwt() ->> 'app_role') = 'admin'
);
