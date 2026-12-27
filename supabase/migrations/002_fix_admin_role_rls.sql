-- ============================================================================
-- Migration 002: Fix Supabase PostgREST `role "admin" does not exist` error
-- Updates RLS policies to check `(auth.jwt() ->> 'app_role') = 'admin'`
-- so Firebase JWTs can keep `role = 'authenticated'` for Postgres.
-- ============================================================================

-- Properties
drop policy if exists "Admins can insert properties" on public.properties;
create policy "Admins can insert properties"
on public.properties for insert to authenticated
with check ((auth.jwt() ->> 'app_role') = 'admin');

drop policy if exists "Admins can update properties" on public.properties;
create policy "Admins can update properties"
on public.properties for update to authenticated
using ((auth.jwt() ->> 'app_role') = 'admin')
with check ((auth.jwt() ->> 'app_role') = 'admin');

drop policy if exists "Admins can delete properties" on public.properties;
create policy "Admins can delete properties"
on public.properties for delete to authenticated
using ((auth.jwt() ->> 'app_role') = 'admin');

-- Property Media
drop policy if exists "Admins can insert property media" on public.property_media;
create policy "Admins can insert property media"
on public.property_media for insert to authenticated
with check ((auth.jwt() ->> 'app_role') = 'admin');

drop policy if exists "Admins can update property media" on public.property_media;
create policy "Admins can update property media"
on public.property_media for update to authenticated
using ((auth.jwt() ->> 'app_role') = 'admin')
with check ((auth.jwt() ->> 'app_role') = 'admin');

drop policy if exists "Admins can delete property media" on public.property_media;
create policy "Admins can delete property media"
on public.property_media for delete to authenticated
using ((auth.jwt() ->> 'app_role') = 'admin');

-- Inquiries
drop policy if exists "Admins can view inquiries" on public.inquiries;
create policy "Admins can view inquiries"
on public.inquiries for select to authenticated
using ((auth.jwt() ->> 'app_role') = 'admin');

drop policy if exists "Admins can update inquiries" on public.inquiries;
create policy "Admins can update inquiries"
on public.inquiries for update to authenticated
using ((auth.jwt() ->> 'app_role') = 'admin')
with check ((auth.jwt() ->> 'app_role') = 'admin');

drop policy if exists "Admins can delete inquiries" on public.inquiries;
create policy "Admins can delete inquiries"
on public.inquiries for delete to authenticated
using ((auth.jwt() ->> 'app_role') = 'admin');

-- Storage (`property-media` bucket)
drop policy if exists "Admins can upload property-media" on storage.objects;
create policy "Admins can upload property-media"
on storage.objects for insert to authenticated
with check (bucket_id = 'property-media' and (auth.jwt() ->> 'app_role') = 'admin');

drop policy if exists "Admins can update property-media" on storage.objects;
create policy "Admins can update property-media"
on storage.objects for update to authenticated
using (bucket_id = 'property-media' and (auth.jwt() ->> 'app_role') = 'admin')
with check (bucket_id = 'property-media' and (auth.jwt() ->> 'app_role') = 'admin');

drop policy if exists "Admins can delete property-media" on storage.objects;
create policy "Admins can delete property-media"
on storage.objects for delete to authenticated
using (bucket_id = 'property-media' and (auth.jwt() ->> 'app_role') = 'admin');
