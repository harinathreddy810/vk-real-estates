-- ============================================================================
-- Migration 004: Add category, property_type, extent_label & Guntas unit
-- ============================================================================

alter table public.properties
  add column if not exists category text default 'Residential Properties',
  add column if not exists property_type text,
  add column if not exists extent_label text;

alter table public.properties
  drop constraint if exists properties_area_unit_check;

alter table public.properties
  add constraint properties_area_unit_check
  check (area_unit in ('Sq. Yds', 'Acres', 'Sq. Ft', 'Guntas'));
