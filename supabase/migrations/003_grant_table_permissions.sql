-- ============================================================================
-- Migration 003: Grant explicit schema & table privileges to anon/authenticated
-- Fixes `permission denied for table inquiries` (and properties/property_media)
-- ============================================================================

grant usage on schema public to anon, authenticated;

-- Public read access on properties & media; admin-gated writes via RLS
grant select on table public.properties to anon, authenticated;
grant insert, update, delete on table public.properties to authenticated;

grant select on table public.property_media to anon, authenticated;
grant insert, update, delete on table public.property_media to authenticated;

-- Public lead submission (INSERT) on inquiries; admin-gated read/update/delete via RLS
grant insert on table public.inquiries to anon, authenticated;
grant select, update, delete on table public.inquiries to authenticated;
