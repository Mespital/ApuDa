-- ApuDa clinician FAQ review workbench.
-- Review decisions are an append-only audit ledger. They do not publish or
-- activate patient-facing FAQ answers; a separate reviewed release is required.

begin;

create table if not exists public.faq_clinician_reviewers (
  user_id uuid primary key references auth.users(id) on delete restrict,
  display_name text not null check (char_length(trim(display_name)) between 1 and 120),
  specialty text not null check (char_length(trim(specialty)) between 1 and 120),
  credential_label text not null check (char_length(trim(credential_label)) between 1 and 160),
  credential_verified_at timestamptz,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint faq_clinician_reviewer_active_requires_verification
    check (not is_active or credential_verified_at is not null)
);

create table if not exists public.faq_clinician_assignments (
  id uuid primary key default gen_random_uuid(),
  cancer_slug text not null check (cancer_slug in (
    'all', 'aml', 'biliary', 'bladder', 'brain', 'breast', 'cervical',
    'cml', 'colorectal', 'cup', 'endometrial', 'esophageal', 'hodgkin',
    'kidney', 'laryngeal', 'liver', 'lymphoma', 'melanoma', 'myeloma',
    'nasopharyngeal', 'oral', 'ovarian', 'pancreas', 'pcnsl', 'prostate',
    'sarcoma', 'stomach', 'testicular', 'thyroid'
  )),
  reviewer_user_id uuid not null
    references public.faq_clinician_reviewers(user_id) on delete restrict,
  assignment_role text not null default 'primary'
    check (assignment_role in ('primary', 'secondary')),
  active boolean not null default true,
  assigned_by uuid references auth.users(id) on delete set null,
  assigned_at timestamptz not null default now(),
  ended_at timestamptz,
  constraint faq_clinician_assignment_end_state
    check ((active and ended_at is null) or not active)
);

create unique index if not exists faq_clinician_one_active_primary_per_cancer
  on public.faq_clinician_assignments(cancer_slug)
  where active and assignment_role = 'primary';

create index if not exists faq_clinician_assignments_reviewer_active_idx
  on public.faq_clinician_assignments(reviewer_user_id, cancer_slug)
  where active;

create table if not exists public.faq_review_events (
  id uuid primary key default gen_random_uuid(),
  cancer_slug text not null check (cancer_slug in (
    'all', 'aml', 'biliary', 'bladder', 'brain', 'breast', 'cervical',
    'cml', 'colorectal', 'cup', 'endometrial', 'esophageal', 'hodgkin',
    'kidney', 'laryngeal', 'liver', 'lymphoma', 'melanoma', 'myeloma',
    'nasopharyngeal', 'oral', 'ovarian', 'pancreas', 'pcnsl', 'prostate',
    'sarcoma', 'stomach', 'testicular', 'thyroid'
  )),
  faq_item_id text not null check (faq_item_id ~ '^faq\.[a-z0-9]+\.[0-9]{3}$'),
  item_number smallint not null check (item_number between 1 and 100),
  item_version text not null check (char_length(trim(item_version)) between 1 and 120),
  content_sha256 text not null check (content_sha256 ~ '^[a-f0-9]{64}$'),
  source_snapshot jsonb not null default '[]'::jsonb
    check (jsonb_typeof(source_snapshot) = 'array'),
  decision text not null
    check (decision in ('approved', 'changes_requested', 'rejected', 'deferred')),
  clinical_accuracy_confirmed boolean not null default false,
  source_refs_verified boolean not null default false,
  safety_review_confirmed boolean not null default false,
  korea_context_confirmed boolean not null default false,
  reviewer_note text not null default ''
    check (char_length(reviewer_note) <= 2000),
  reviewer_user_id uuid not null
    references public.faq_clinician_reviewers(user_id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint faq_review_approval_requires_all_checks
    check (
      decision <> 'approved'
      or (
        clinical_accuracy_confirmed
        and source_refs_verified
        and safety_review_confirmed
        and korea_context_confirmed
      )
    ),
  constraint faq_review_nonapproval_requires_note
    check (
      decision = 'approved'
      or char_length(trim(reviewer_note)) > 0
    )
);

create index if not exists faq_review_events_item_history_idx
  on public.faq_review_events(cancer_slug, faq_item_id, created_at desc);

create index if not exists faq_review_events_reviewer_history_idx
  on public.faq_review_events(reviewer_user_id, created_at desc);

alter table public.faq_clinician_reviewers enable row level security;
alter table public.faq_clinician_assignments enable row level security;
alter table public.faq_review_events enable row level security;

alter table public.faq_clinician_reviewers force row level security;
alter table public.faq_clinician_assignments force row level security;
alter table public.faq_review_events force row level security;

drop policy if exists "reviewers_read_own_active_record"
  on public.faq_clinician_reviewers;
create policy "reviewers_read_own_active_record"
  on public.faq_clinician_reviewers
  for select to authenticated
  using (user_id = (select auth.uid()) and is_active);

drop policy if exists "reviewers_read_own_active_assignments"
  on public.faq_clinician_assignments;
create policy "reviewers_read_own_active_assignments"
  on public.faq_clinician_assignments
  for select to authenticated
  using (
    reviewer_user_id = (select auth.uid())
    and active
    and exists (
      select 1
      from public.faq_clinician_reviewers r
      where r.user_id = (select auth.uid())
        and r.is_active
    )
  );

drop policy if exists "assigned_reviewers_read_cancer_events"
  on public.faq_review_events;
create policy "assigned_reviewers_read_cancer_events"
  on public.faq_review_events
  for select to authenticated
  using (
    exists (
      select 1
      from public.faq_clinician_reviewers r
      join public.faq_clinician_assignments a
        on a.reviewer_user_id = r.user_id
      where r.user_id = (select auth.uid())
        and r.is_active
        and a.active
        and a.cancer_slug = faq_review_events.cancer_slug
    )
  );

drop policy if exists "assigned_reviewers_append_decisions"
  on public.faq_review_events;
create policy "assigned_reviewers_append_decisions"
  on public.faq_review_events
  for insert to authenticated
  with check (
    reviewer_user_id = (select auth.uid())
    and exists (
      select 1
      from public.faq_clinician_reviewers r
      join public.faq_clinician_assignments a
        on a.reviewer_user_id = r.user_id
      where r.user_id = (select auth.uid())
        and r.is_active
        and a.active
        and a.cancer_slug = faq_review_events.cancer_slug
    )
  );

-- Reviewer identities and assignments are provisioned only by an authorized
-- service-role/admin workflow. Authenticated reviewers can read, not self-assign.
revoke all privileges on table public.faq_clinician_reviewers from public, anon, authenticated;
revoke all privileges on table public.faq_clinician_assignments from public, anon, authenticated;
revoke all privileges on table public.faq_review_events from public, anon, authenticated;

grant select on table public.faq_clinician_reviewers to authenticated;
grant select on table public.faq_clinician_assignments to authenticated;
grant select, insert on table public.faq_review_events to authenticated;

create or replace function public.prevent_faq_review_event_mutation()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  raise exception 'faq_review_events is append-only';
end;
$$;

revoke all on function public.prevent_faq_review_event_mutation() from public, anon, authenticated;

drop trigger if exists faq_review_events_append_only
  on public.faq_review_events;
create trigger faq_review_events_append_only
before update or delete on public.faq_review_events
for each row execute function public.prevent_faq_review_event_mutation();

comment on table public.faq_clinician_reviewers is
  'Privately provisioned, credential-verified reviewers. Reviewers cannot create or edit their own records.';
comment on table public.faq_clinician_assignments is
  'Privately provisioned cancer-to-reviewer assignments. No self-assignment is permitted.';
comment on table public.faq_review_events is
  'Append-only clinician review decisions keyed to the exact FAQ content SHA-256. Decisions do not publish content.';

commit;
