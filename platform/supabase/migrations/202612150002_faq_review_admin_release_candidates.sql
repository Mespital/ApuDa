-- ApuDa clinician-review administration and non-publishing release candidates.
-- This migration does not provision any administrator and does not publish FAQ content.

begin;

create table if not exists public.faq_review_admins (
  user_id uuid primary key references auth.users(id) on delete restrict,
  display_name text not null
    check (char_length(trim(display_name)) between 1 and 120),
  is_active boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint faq_review_admin_active_requires_creator
    check (not is_active or created_by is not null)
);

alter table public.faq_review_admins enable row level security;
alter table public.faq_review_admins force row level security;

drop policy if exists "review_admin_reads_own_active_record"
  on public.faq_review_admins;
create policy "review_admin_reads_own_active_record"
  on public.faq_review_admins
  for select to authenticated
  using (user_id = (select auth.uid()) and is_active);

revoke all privileges on table public.faq_review_admins from public, anon, authenticated;
grant select on table public.faq_review_admins to authenticated;

-- Revoke any broad default grants from the privileged application role, then
-- grant only the operations required by the server routes.
revoke all privileges on table public.faq_review_admins from service_role;
revoke all privileges on table public.faq_clinician_reviewers from service_role;
revoke all privileges on table public.faq_clinician_assignments from service_role;
revoke all privileges on table public.faq_review_events from service_role;
grant select on table public.faq_review_admins to service_role;
grant select on table public.faq_clinician_reviewers to service_role;
grant select on table public.faq_clinician_assignments to service_role;
grant select, insert on table public.faq_review_events to service_role;

create table if not exists public.faq_review_release_candidates (
  id uuid primary key default gen_random_uuid(),
  candidate_code text not null unique
    check (char_length(trim(candidate_code)) between 12 and 80),
  status text not null default 'prepared'
    check (status in ('prepared')),
  cancer_count smallint not null check (cancer_count between 1 and 30),
  item_count integer not null check (item_count between 1 and 3000),
  manifest_sha256 text not null check (manifest_sha256 ~ '^[a-f0-9]{64}$'),
  manifest jsonb not null check (jsonb_typeof(manifest) = 'object'),
  created_by uuid not null
    references public.faq_review_admins(user_id) on delete restrict,
  created_at timestamptz not null default now()
);

create index if not exists faq_review_release_candidates_created_idx
  on public.faq_review_release_candidates(created_at desc);

alter table public.faq_review_release_candidates enable row level security;
alter table public.faq_review_release_candidates force row level security;

revoke all privileges on table public.faq_review_release_candidates
  from public, anon, authenticated, service_role;
grant select, insert on table public.faq_review_release_candidates to service_role;

create or replace function public.prevent_faq_review_release_candidate_mutation()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  raise exception 'faq_review_release_candidates is append-only';
end;
$$;

revoke all on function public.prevent_faq_review_release_candidate_mutation()
  from public, anon, authenticated;

drop trigger if exists faq_review_release_candidates_append_only
  on public.faq_review_release_candidates;
create trigger faq_review_release_candidates_append_only
before update or delete on public.faq_review_release_candidates
for each row execute function public.prevent_faq_review_release_candidate_mutation();

comment on table public.faq_review_admins is
  'Privately provisioned administrators for clinician review progress and release-candidate preparation. No self-enrollment.';
comment on table public.faq_review_release_candidates is
  'Append-only, non-publishing manifests for fully approved FAQ releases. Preparation does not deploy or publish content.';

commit;
