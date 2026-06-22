-- Your website database schema. Run this FIRST in your new Supabase project (SQL Editor).
-- Concatenated in dependency order: site_owners is created before the tables whose policies reference it.


-- ===== 025_site_owners_multi_owner.sql =====
-- 025: site_owners backfill + multi-owner. One row per (slug, owner): the
-- operator stays owner of every showroom build for QA/demo, and the business's
-- real email becomes an ADDITIONAL owner at outreach/sale time. Replaces the
-- original per-slug unique with a composite (business_slug, owner_user_id).
-- Idempotent; the create is a no-op on the live DB.

create table if not exists public.site_owners (
  id uuid primary key default gen_random_uuid(),
  business_slug text not null,
  owner_user_id uuid not null,
  owner_email text not null,
  created_at timestamptz not null default now(),
  constraint site_owners_slug_user_uniq unique (business_slug, owner_user_id)
);

do $$
declare c record;
begin
  for c in
    select conname from pg_constraint
    where conrelid = 'public.site_owners'::regclass
      and contype = 'u' and conname <> 'site_owners_slug_user_uniq'
  loop
    execute format('alter table public.site_owners drop constraint %I', c.conname);
  end loop;
end $$;

drop index if exists public.site_owners_business_slug_key;

alter table public.site_owners
  drop constraint if exists site_owners_slug_user_uniq;
alter table public.site_owners
  add constraint site_owners_slug_user_uniq unique (business_slug, owner_user_id);

alter table public.site_owners enable row level security;

drop policy if exists so_select_own on public.site_owners;
create policy so_select_own on public.site_owners for select
  using (owner_user_id = auth.uid());



-- ===== 020_content_overrides.sql =====
-- content_overrides: per-page owner edit storage (text/image/link overrides,
-- keyed by slug + route + section + prop_path; previous_value backs per-field undo).
-- This table predated the migration convention and lived only in the hosted DB;
-- recorded here so a fresh Supabase (e.g. a per-site DB provisioned at eject) can
-- recreate it. Idempotent — safe to re-apply against the populated hosted DB.

create table if not exists content_overrides (
  id uuid primary key default gen_random_uuid(),
  business_slug text not null,
  page_route text not null default '/',
  section_index integer not null,
  component text not null,
  prop_path text not null,
  value jsonb not null,
  previous_value jsonb,
  updated_at timestamptz not null default now(),
  unique (business_slug, page_route, section_index, prop_path)
);

-- For any DB created before previous_value existed.
alter table content_overrides add column if not exists previous_value jsonb;

alter table content_overrides enable row level security;

-- Overrides are public website content: anyone may read so the page renders edits.
drop policy if exists co_select_public on content_overrides;
create policy co_select_public on content_overrides for select using (true);

-- Only the slug's owner (site_owners.owner_user_id = auth.uid()) may write/update/delete.
drop policy if exists co_insert_owner on content_overrides;
create policy co_insert_owner on content_overrides for insert
  with check (exists (select 1 from site_owners o
    where o.business_slug = content_overrides.business_slug and o.owner_user_id = auth.uid()));

drop policy if exists co_update_owner on content_overrides;
create policy co_update_owner on content_overrides for update
  using (exists (select 1 from site_owners o
    where o.business_slug = content_overrides.business_slug and o.owner_user_id = auth.uid()));

drop policy if exists co_delete_owner on content_overrides;
create policy co_delete_owner on content_overrides for delete
  using (exists (select 1 from site_owners o
    where o.business_slug = content_overrides.business_slug and o.owner_user_id = auth.uid()));



-- ===== 021_site_banners.sql =====
-- site_banners: owner-controlled special-offer strip, one row per site.
-- enabled toggles render; message/cta_text/cta_link are the strip content.
-- Public read (the strip renders on the public page), owner-only write via
-- site_owners — same posture as content_overrides (020). Idempotent.

create table if not exists site_banners (
  business_slug text primary key,
  enabled boolean not null default false,
  message text not null default '',
  cta_text text,
  cta_link text,
  updated_at timestamptz not null default now()
);

alter table site_banners enable row level security;

drop policy if exists sb_select_public on site_banners;
create policy sb_select_public on site_banners for select using (true);

drop policy if exists sb_insert_owner on site_banners;
create policy sb_insert_owner on site_banners for insert
  with check (exists (select 1 from site_owners o
    where o.business_slug = site_banners.business_slug and o.owner_user_id = auth.uid()));

drop policy if exists sb_update_owner on site_banners;
create policy sb_update_owner on site_banners for update
  using (exists (select 1 from site_owners o
    where o.business_slug = site_banners.business_slug and o.owner_user_id = auth.uid()));

drop policy if exists sb_delete_owner on site_banners;
create policy sb_delete_owner on site_banners for delete
  using (exists (select 1 from site_owners o
    where o.business_slug = site_banners.business_slug and o.owner_user_id = auth.uid()));



-- ===== 022_site_banners_expiry.sql =====
-- 022: special-offer expiry. expires_on = the offer's last full day as picked
-- by the owner; timezone = the owner's IANA zone; expires_at = the precomputed
-- UTC instant of the cutoff (start of the day AFTER expires_on in that zone).
-- Computed in the modal at save time; the strip checks only expires_at.
-- Idempotent, matching 021 style.

alter table public.site_banners
  add column if not exists expires_on date,
  add column if not exists timezone text,
  add column if not exists expires_at timestamptz;



-- ===== 023_client_signups_owner_read.sql =====
-- 023: client_signups backfill + owner-only read. Captures emails entered in
-- the sign-up pill by non-owners (request-link route, service-role insert —
-- no anon insert policy on purpose). source tags the capture channel for
-- future contact-form intake. Reads are owner-only: emails are PII, never
-- public. Idempotent; on the live DB the create is a no-op.

create table if not exists public.client_signups (
  business_slug text not null,
  email text not null,
  created_at timestamptz not null default now(),
  source text not null default 'signup',
  unique (business_slug, email)
);

alter table public.client_signups
  add column if not exists source text not null default 'signup';

alter table public.client_signups enable row level security;

drop policy if exists cs_select_owner on public.client_signups;
create policy cs_select_owner on public.client_signups for select
  using (exists (select 1 from site_owners o
    where o.business_slug = client_signups.business_slug and o.owner_user_id = auth.uid()));



-- ===== 024_contact_messages.sql =====
-- 024: contact_messages — real submissions from the generated contact forms.
-- Inserts via server route (service role only); reads owner-only (PII).

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  business_slug text not null,
  name text not null default '',
  email text not null,
  phone text,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

drop policy if exists cm_select_owner on public.contact_messages;
create policy cm_select_owner on public.contact_messages for select
  using (exists (select 1 from site_owners o
    where o.business_slug = contact_messages.business_slug and o.owner_user_id = auth.uid()));



-- ===== 026_build_assets_bucket_portable.sql =====
-- 026: build-assets storage bucket (portable / self-deployed sites).
--
-- The in-place image editor uploads replacement images to a public Supabase
-- Storage bucket named `build-assets` and stores the resulting public URL as a
-- content override. A fresh self-deployed project has no such bucket, so this
-- migration creates it together with the access policies the editor needs.
--
-- Posture (single-tenant: this database belongs to one site's owner):
--   • Public READ  — anyone with the URL can fetch an image (it's a public
--                    bucket; the page embeds these URLs directly).
--   • Owner-only WRITE — only a signed-in owner of this site may upload,
--                    replace, or remove an image. Ownership is the same check
--                    used for content edits: a row in site_owners whose
--                    owner_user_id matches the caller's auth.uid().
--
-- Idempotent: ON CONFLICT + DROP POLICY IF EXISTS, safe to re-run.
-- Depends on 025 (site_owners) — keep it after 025 in apply order.

-- ─── BUCKET ─────────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'build-assets',
  'build-assets',
  true,
  52428800,                                      -- 50 MB ceiling
  array['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/heic']
)
on conflict (id) do nothing;

-- ─── POLICIES ON storage.objects ────────────────────────────────────────────
-- Scoped to bucket_id = 'build-assets' so any other bucket is unaffected.

drop policy if exists "build_assets_public_read" on storage.objects;
create policy "build_assets_public_read"
  on storage.objects for select
  using (bucket_id = 'build-assets');

drop policy if exists "build_assets_owner_insert" on storage.objects;
create policy "build_assets_owner_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'build-assets'
    and exists (select 1 from public.site_owners where owner_user_id = auth.uid())
  );

drop policy if exists "build_assets_owner_update" on storage.objects;
create policy "build_assets_owner_update"
  on storage.objects for update
  using (
    bucket_id = 'build-assets'
    and exists (select 1 from public.site_owners where owner_user_id = auth.uid())
  )
  with check (
    bucket_id = 'build-assets'
    and exists (select 1 from public.site_owners where owner_user_id = auth.uid())
  );

drop policy if exists "build_assets_owner_delete" on storage.objects;
create policy "build_assets_owner_delete"
  on storage.objects for delete
  using (
    bucket_id = 'build-assets'
    and exists (select 1 from public.site_owners where owner_user_id = auth.uid())
  );

