# ApuDa clinician FAQ review workbench

**Status:** source implementation only; not enabled in production.  
**Route:** `/review/faq`  
**Scope:** clinician review of the existing 30-cancer, 3,000-item patient-education FAQ corpus.

## 1. Existing content source

The workbench reads the current public FAQ JSON without copying or editing it:

- `public-site/library/faq/data/{cancerSlug}.json`
- each item is identified by `review.id` (for example, `faq.breast.001`);
- the current version is `review.version`;
- source identifiers are stored in `review.sourceRefs`;
- source metadata is stored in the document-level `sources` object;
- the original `review.clinicalApproval` remains unchanged by this workbench.

The workbench fetches the deployed public JSON from `APUDA_PUBLIC_CONTENT_BASE_URL` (default: `https://apuda.app`). Set this server-only environment variable to the appropriate HTTPS preview host for pre-production testing. The endpoint is read-only and uses `cache: no-store`.

## 2. Authentication and reviewer provisioning

The route requires an existing My ApuDa Supabase Auth session. A user is not a reviewer merely because they can sign in.

Reviewer records and cancer assignments are provisioned by an authorized project administrator through the Supabase SQL editor or a separate service-role-only administrative process. The browser has no reviewer self-registration, self-activation, or self-assignment capability.

Example provisioning SQL (replace every placeholder with verified values; do not commit real user IDs or personal credentials):

~~~sql
insert into public.faq_clinician_reviewers (
  user_id,
  display_name,
  specialty,
  credential_label,
  credential_verified_at,
  is_active
) values (
  '<existing-auth-user-uuid>',
  '<reviewer display name>',
  '<verified specialty>',
  '<verified credential label>',
  now(),
  true
);

insert into public.faq_clinician_assignments (
  cancer_slug,
  reviewer_user_id,
  assignment_role,
  active,
  assigned_by
) values (
  'breast',
  '<existing-auth-user-uuid>',
  'primary',
  true,
  '<admin-auth-user-uuid>'
);
~~~

The project administrator must verify the clinician's identity, professional credentials, specialty and authorization out of band before provisioning. `credential_verified_at` records that the verification occurred; it is not an automated license check. Only one active primary reviewer can be assigned to each cancer. Secondary reviewers are supported.

## 3. Review process

1. Sign in through My ApuDa.
2. Open `/review/faq`. The server verifies the authenticated user, active reviewer record and active cancer assignment.
3. Select an assigned cancer and a review status; search the question, answer or review scope.
4. Read the exact patient-facing question and answer.
5. Open the linked sources. Confirm that each source supports the statement and that its date and scope are appropriate.
6. Confirm four separate dimensions before approval:
   - clinical accuracy;
   - source-reference verification;
   - patient safety and escalation wording;
   - Korean clinical context, including domestic approval, reimbursement and care pathways where relevant.
7. Record one decision: `approved`, `changes_requested`, `rejected` or `deferred`.
8. A note is required for all non-approval decisions. Approval requires all four checks and valid source metadata.

NCCN material is link-only. The interface may show only the title, organization, URL and checked date. It suppresses descriptive scope/evidence text for NCCN references. Reviewers must not copy, download, summarize or ingest NCCN guideline content into ApuDa.

## 4. Immutable review evidence

The migration creates three tables:

- `faq_clinician_reviewers`: administrator-provisioned reviewer identity and credential-verification metadata;
- `faq_clinician_assignments`: administrator-provisioned cancer assignments;
- `faq_review_events`: append-only decisions.

Each decision records the cancer slug, FAQ item ID, item number, source/version snapshot, decision, reviewer checks, optional/required note, reviewer user ID and timestamp. Reviewer notes must contain content-editing rationale only; never enter patient names, clinical records or identifiable case details.

The workbench computes a SHA-256 fingerprint from the exact question, answer, item version, review scope and referenced source metadata. The server recomputes the fingerprint immediately before saving. If the source content changed after the reviewer opened it, the API returns HTTP 409 and requires a reload. An older approval therefore becomes `stale` when the current content hash differs.

Review events cannot be updated or deleted. A correction is recorded as a new event; the previous decision remains in the audit history.

## 5. Security boundaries

- RLS is enabled and forced on all three review tables.
- Reviewers can read only their own active reviewer record and assignments.
- Reviewers can read only their own events, and only for cancers actively assigned to them.
- Reviewers cannot insert review events directly through the authenticated Supabase role. Only the server-side decision route can append events after validating the session, active reviewer, assignment and content fingerprint.
- Authenticated users cannot create or edit reviewer records or assignments.
- The application authenticates the reviewer with the user's Supabase session. The decision route uses the server-only `SUPABASE_SECRET_KEY` (or `SUPABASE_SERVICE_ROLE_KEY`) for the privileged insert, after rechecking reviewer and assignment status. The key is never sent to the browser; authenticated users have SELECT-only access to the review-event table.
- The workbench does not access patient profiles, patient health records, appointments or patient consents.
- The workbench does not edit public FAQ JSON, registry files or the AI service's read-only source mounts.
- Decision POSTs require a same-origin `Origin` header; API responses use `Cache-Control: no-store`.
- The public content host is fetched server-side; only allow HTTPS in production.

## 6. Review approval is not publication

A saved `approved` event is evidence that a reviewer approved a specific content hash. It does **not** set `review.clinicalApproval`, the document-level `clinicalApproval`, cancer-level `faqApproval`, or global `humanApproval` in the public registry.

A separate release/export workflow must be designed and reviewed before any decision can update the public content repository. That workflow must:
- verify the latest decision for every current FAQ item;
- reject stale content hashes;
- require the appropriate primary reviewer and any required second review;
- require a separate accountable release approver;
- set document-level and cancer-level approval only when all required items and sources meet policy;
- preserve the current human review registry and its public transparency page;
- create a reviewable Git commit/PR, never silently write to production;
- keep global release approval separate from individual cancer approval.

Until that release workflow is implemented and independently verified, the AI knowledge service must continue to return no approved patient-facing content for the current corpus.

## 7. Read-only release-readiness audit

A separate CLI audit reads the local FAQ JSON and review registry plus JSON exports of the three Supabase tables. It does not connect to Supabase, change FAQ content, or publish approvals.

~~~bash
npm run audit:faq-review -- \
  --events-file ./exports/faq_review_events.json \
  --reviewers-file ./exports/faq_clinician_reviewers.json \
  --assignments-file ./exports/faq_clinician_assignments.json \
  --out ./artifacts/faq-review-readiness.json
~~~

The report deliberately separates two states:

- **Review ready:** every current FAQ item has a current-hash approval from every active, credential-verified reviewer assigned to that cancer; source metadata is valid.
- **Patient retrieval ready:** review ready plus document-level and item-level clinical approval, editorial approval, global human approval, cancer-level FAQ approval, assigned specialist, and no NCCN link-only source.

An NCCN-linked item may be clinically reviewed, but it cannot be marked patient-retrieval-ready under the current AI service policy. A global registry approval remains a separate release gate.

The output is a local audit report under `platform/artifacts/` (ignored by Git). Without exported review events, reviewers or assignments, the report correctly shows no completed reviews. The audit is read-only and is not a release or deployment command.

For an administrator-run export, the Supabase SQL editor can return JSON arrays for the three tables:

~~~sql
select coalesce(jsonb_agg(to_jsonb(t) order by t.created_at), '[]'::jsonb)
from public.faq_review_events t;

select coalesce(jsonb_agg(to_jsonb(t) order by t.display_name), '[]'::jsonb)
from public.faq_clinician_reviewers t;

select coalesce(jsonb_agg(to_jsonb(t) order by t.cancer_slug), '[]'::jsonb)
from public.faq_clinician_assignments t;
~~~

Save each result as the matching JSON file supplied to the CLI. Keep these exports in a private, access-controlled working directory; do not commit them to the repository.

## 8. Current environment limitations

The Supabase project was previously observed as INACTIVE. This migration has not been applied, no reviewer account has been provisioned, and no live session, RLS policy, source fetch or decision write has been tested. The read-only audit CLI is designed to consume administrator-exported JSON; it has not been run against a live review ledger. The code in this branch is not a production-enabled review system until those checks pass in a separate test environment.

The workbench must not be used for patient-specific clinical decisions. It is a content quality and approval workflow only.


## 9. Cross-cancer administration

The administrator-only dashboard at `/review/faq/admin` summarizes current-hash review status across all cancer types without exposing reviewer notes or patient-facing content. It requires a separately provisioned active row in `faq_review_admins`.

See `FAQ_REVIEW_ADMIN_GUIDE.md` for administrator provisioning, readiness definitions, test sequence and the release-candidate boundary.

A prepared release candidate stores a canonical-JSON SHA-256 manifest containing item identifiers, versions, current content hashes, source-reference IDs and the IDs of the latest approvals from all active assigned reviewers. It contains no patient-facing Q/A text. Candidate preparation is append-only and does not publish or deploy content.
