// Review approval is valid only within the current assignment and credential cycle.
// No patient content or reviewer note is included in operational summaries.
export type ReviewCycleAssignment = { id: string; assigned_at: string; active: boolean; ended_at: string | null };
export type ReviewCycleReviewer = { is_active: boolean; credential_verified_at: string | null };

function timestamp(value: unknown): number {
  return typeof value === "string" && value.trim() ? Date.parse(value) : NaN;
}

export function reviewCycleStart(
  assignment: ReviewCycleAssignment,
  reviewer: ReviewCycleReviewer | undefined
): number | null {
  if (!assignment.id || !assignment.active || assignment.ended_at !== null || !reviewer?.is_active) return null;
  const assigned = timestamp(assignment.assigned_at);
  const verified = timestamp(reviewer.credential_verified_at);
  if (!Number.isFinite(assigned) || !Number.isFinite(verified)) return null;
  return Math.max(assigned, verified);
}

export function isReviewEventCurrent(
  event: { created_at: string; content_sha256: string },
  contentSha256: string,
  cycleStart: number | null
): boolean {
  const time = timestamp(event.created_at);
  return cycleStart !== null && Number.isFinite(time) &&
    time > cycleStart && event.content_sha256 === contentSha256;
}

// Supabase timestamps can include microseconds. A stable UUID secondary sort
// is used for pagination; tied, contradictory decisions must never become approval.
export function chooseLatestReviewEvent<T extends {
  id?: string; created_at: string; decision: string
}>(current: T | undefined, next: T): T {
  if (!current) return next;
  const a = timestamp(current.created_at);
  const b = timestamp(next.created_at);
  // Invalid evidence must fail closed, not disappear behind approval.
  if (!Number.isFinite(a)) return current;
  if (!Number.isFinite(b)) return next;
  if (b !== a) return b > a ? next : current;
  if (current.decision === "approved" && next.decision !== "approved") return next;
  if (next.decision === "approved" && current.decision !== "approved") return current;
  return String(next.id || "") > String(current.id || "") ? next : current;
}

