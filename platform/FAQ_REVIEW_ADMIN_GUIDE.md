# ApuDa FAQ review administration and release-candidate guide

**Status:** implementation in a draft feature branch; not enabled in production.  
**Admin route:** \`/review/faq/admin\`  
**Progress API:** \`GET /api/review/faq/admin/progress\`  
**Candidate API:** \`POST /api/review/faq/admin/release-candidate\`

## 1. Scope

The admin dashboard provides a read-only, cross-cancer view of the FAQ review ledger. It is designed for the current 30-cancer, 3,000-item corpus (100 items per cancer).

The dashboard shows:

- total cancer types and FAQ items;
- current-hash clinical approvals;
- pending, stale, changes-requested, rejected and deferred items;
- malformed FAQ rows and invalid source metadata;
- active reviewer assignments and credential-verification coverage;
- assignment lifecycle history (all active and the most recent ten ended rows per cancer), with verification dates and status;
- a cancer/status filtered action queue of outstanding item numbers, without reviewer notes or question/answer text;
- patient-retrieval readiness after all independent approval gates;
- current release blockers and the most recent prepared candidate manifests.

The dashboard does not display patient data, reviewer notes, patient-facing question/answer text, or individual clinician identities. Reviewer workbench history is scoped to the signed-in reviewer so one clinician does not see another clinician's private notes.

## 2. Administrator authorization

Access requires all of the following:

1. an existing Supabase Auth account;
2. a row in \`public.faq_review_admins\`;
3. \`is_active = true\`;
4. an administrator-provisioned identity record.

There is no browser self-enrollment, self-activation or role escalation. The page and both APIs independently check the signed-in user's active admin record. All cross-cancer ledger reads and candidate writes run server-side through the server-only Supabase secret key.

### Administrator provisioning

Apply migration \`202612150002_faq_review_admin_release_candidates.sql\` in a dedicated test Supabase project first. Verify RLS and the policies before production approval.

After confirming the person's identity and authority outside the application, an authorized operator provisions the administrator in the Supabase SQL editor:

~~~sql
insert into public.faq_review_admins (
  user_id,
  display_name,
  is_active,
  created_by
) values (
  '<existing-auth-user-uuid>',
  '<verified administrator display name>',
  true,
  '<authorized-provisioning-admin-auth-user-uuid>'
);
~~~

For the first bootstrap administrator only, \`created_by\` may be set to the same existing Auth user UUID after the organization has independently authorized and verified that person. Do not expose service-role credentials or grant table write access to authenticated browser users.

To deactivate an administrator, an authorized database operator changes \`is_active\` to \`false\`. The administrator table is not writable by the authenticated role.

## 3. Progress calculation

The shared readiness engine is used by the online dashboard and offline audit CLI. It uses the latest review event for each (cancer, FAQ item, reviewer) tuple.

A FAQ item is **clinically review-ready** only when:

- its item ID, item number, question and answer pass structural validation;
- every referenced source has a valid HTTPS URL, title and checked date;
- exactly one active primary reviewer is assigned;
- every active assigned reviewer has a valid assignment ID/start time, no end time, and an active valid credential verification timestamp;
- every active assigned reviewer has a latest \`approved\` event for the exact current SHA-256 content fingerprint, strictly after both the current assignment start and latest credential verification.

A newer \`changes_requested\`, \`rejected\` or \`deferred\` event overrides an older approval. A content/source change, reassignment or credential reverification makes an earlier review stale. Contradictory decisions at the same millisecond never resolve to approval. Malformed or missing cycle evidence fails closed.

A FAQ item is **patient-retrieval-ready** only after clinical review readiness plus all separate publication gates:

- item-level clinical approval;
- document-level clinical approval;
- document editorial approval;
- cancer-level FAQ approval in the review registry;
- global human approval in the review registry;
- a named/assigned cancer specialist;
- no NCCN link-only source.

NCCN references may be reviewed as links but remain excluded from patient retrieval.

## 4. Release-candidate scope

The candidate button is enabled only when all conditions pass for the complete corpus:

- 30 registered cancer slugs;
- exactly 100 current FAQ items per slug;
- exactly 3,000 items total;
- every item is patient-retrieval-ready;
- all current reviewer approvals match the current content fingerprint.

The server recomputes the complete readiness report before creating a candidate. The browser cannot supply or override approval counts, hashes, reviewer IDs or source state.

The candidate manifest records only release evidence, not the patient-facing question/answer text:

- cancer slug, current document revision, cancer-level FAQ approval and specialist-assignment state;
- FAQ item ID, item number, version and item-level clinical approval;
- SHA-256 fingerprint of the exact reviewed item and source snapshot;
- source-reference identifiers;
- each active reviewer's user ID, assignment role, assignment ID/start date, credential verification date and latest approval-event ID (manifest schema v2);
- global approval state and candidate metadata.

The manifest itself is hashed with SHA-256 and stored in \`faq_review_release_candidates\`. Candidate records are append-only. The only supported status is \`prepared\`.

**Preparing a candidate does not publish, deploy, merge or activate anything.** The response status is \`prepared_not_published\`. A future release workflow must independently re-fetch current content and registry data, re-check the latest review-event IDs and hashes, obtain a separate accountable release approver, and create a reviewable Git commit/PR. It must never trust an old candidate as proof that current content is still approved.

## 5. Environment and operational requirements

Required server-only configuration:

- \`NEXT_PUBLIC_SUPABASE_URL\`;
- \`SUPABASE_SECRET_KEY\` or \`SUPABASE_SERVICE_ROLE_KEY\`;
- \`APUDA_PUBLIC_CONTENT_BASE_URL\` pointing to the HTTPS public content host.

The secret key must never be exposed through \`NEXT_PUBLIC_*\`, browser bundles, logs, or client responses.

The dashboard reads the current FAQ JSON documents and \`/library/review/registry.json\` server-side with cache bypass. Review events, reviewer records and assignment history are read in stable ID-ordered pages of 500, bounded to 50,000 events and 10,000 records per reviewer/assignment ledger. Exact row counts, stable unique ordering, page lengths and duplicate keys are checked; count drift, configured page truncation and overflow fail closed. This is not a transactional snapshot. If the event ledger exceeds that ceiling, the API fails closed rather than reporting incomplete progress.

## 6. Test and release sequence

1. Create a dedicated test Supabase project.
2. Apply the clinician review migration and this admin/candidate migration.
3. Verify forced RLS, authenticated SELECT-only policies and service-role-only inserts.
4. Provision one test clinician and one test administrator through the SQL editor.
5. Verify unassigned users receive 404/403 and cannot access the admin route or APIs.
6. Verify each clinician sees only their own review notes.
7. Verify the dashboard reports the same status as the offline audit CLI on identical exported inputs.
8. Verify a stale event, missing reviewer, invalid source, NCCN reference or pending approval blocks candidate creation.
9. Verify a complete synthetic 30 × 100 test corpus can create a \`prepared\` candidate.
10. Verify candidate preparation does not change public FAQ JSON, registry fields, AI service state, Git branches or production deployment.

## 7. Current limitations

The Supabase project was previously observed as INACTIVE. Neither migration has been applied to a live project, no administrator or clinician account has been provisioned, and no live RLS/API/database write has been tested.

The dashboard and candidate APIs are code-complete candidates only until the separate test environment passes the sequence above. Do not deploy this feature to production or run migrations against production without explicit approval.

## 8. RC8.3a operations boundary

The operations panel is deliberately read-only: an authorized database operator still manages reviewer credential records and assignment lifecycle. Preserve old assignment rows, end the previous assignment and create a fresh row for any reassignment; do not reactivate a historical row or backdate a cycle. Reverification must record the new credential verification time. The offline audit assignments export must now include id, assigned_at and ended_at (null for active rows); older exports missing these fields fail closed.

The new pre-insert check compares assignment IDs/start times and verification timestamps. The existing separate read and insert cannot guarantee atomicity against a reassignment concurrent with the write. Before enabling real clinician writes or adding a browser admin mutation workflow, a separately tested migration must bind the event to an assignment ID and credential cycle and use a transaction/locking guard. The database and the agent environment have no validated Supabase CLI/test project for this migration today. No identity, assignment, source document, review approval, or publication status is created or modified by this increment. Revalidate all candidates before release; historical candidates are not authorization.

Additional synthetic test cases: reassignment with unchanged content, credential reverification, valid new approval, missing timestamps/assignment ID, concurrent-timestamp contradictory decisions, invalid event timestamp, active assignment with end date, and omission of reviewer identifiers in the operations view.

