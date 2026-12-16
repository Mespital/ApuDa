"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import styles from "./FAQReviewWorkbench.module.css";

type Assignment = {
  cancer_slug: string;
  assignment_role: "primary" | "secondary";
};

type Reviewer = {
  displayName: string;
  specialty: string;
  credentialLabel: string;
};

type SourceSnapshot = {
  ref: string;
  title: string | null;
  organization: string | null;
  url: string | null;
  checked_at: string | null;
  scope: string | null;
  evidence_type: string | null;
  link_only: boolean;
  valid: boolean;
};

type ReviewItem = {
  id: string;
  itemNumber: number;
  version: string;
  question: string;
  answer: string;
  scope: string;
  sourceSnapshot: SourceSnapshot[];
  sourcesValid: boolean;
  contentSha256: string;
  publishedClinicalApproval: string;
  status: string;
  latestReview: {
    decision: string;
    note: string;
    reviewedAt: string;
  } | null;
};

type QueueResponse = {
  cancer: {
    slug: string;
    name: string;
    revision: string | null;
    updated: string | null;
    assignedRole: string;
  };
  counts: Record<string, number>;
  total: number;
  limit: number;
  offset: number;
  items: ReviewItem[];
};

type Decision = "approved" | "changes_requested" | "rejected" | "deferred";

const STATUS_LABELS: Record<string, string> = {
  pending: "미검토",
  approved: "검토 승인",
  changes_requested: "수정 요청",
  rejected: "반려",
  deferred: "보류",
  stale: "원문·배정·자격 변경 · 재검토",
  invalid: "문항 식별 오류"
};

const ERROR_LABELS: Record<string, string> = {
  faq_content_unavailable: "원본 FAQ를 불러오지 못했습니다.",
  faq_content_changed_reload_required: "원본 문항이 변경되었습니다. 목록을 새로고침한 뒤 다시 검토해 주세요.",
  faq_item_version_changed: "문항 버전이 변경되었습니다. 목록을 새로고침해 주세요.",
  source_reference_invalid: "출처 정보가 완전하지 않아 승인할 수 없습니다. 수정 요청으로 기록해 주세요.",
  approval_checks_required: "승인 전에 네 가지 필수 확인 항목을 모두 체크해야 합니다.",
  review_note_required: "수정 요청·반려·보류에는 사유를 입력해야 합니다.",
  cancer_not_assigned: "이 암종은 현재 계정에 배정되어 있지 않습니다.",
  review_decision_not_saved: "검토 기록을 저장하지 못했습니다.",
  review_write_service_unavailable: "안전한 서버 저장 설정이 아직 완료되지 않았습니다.",
  reviewer_credential_or_assignment_invalid: "감수자 자격 또는 배정 기간을 확인할 수 없습니다.",
  reviewer_assignment_no_longer_active: "감수자 자격 또는 암종 배정 상태가 변경되었습니다.",
  faq_item_invalid: "원본 문항의 ID·번호·질문·답변 형식이 올바르지 않아 검토할 수 없습니다."
};

const EMPTY_CHECKS = {
  clinicalAccuracyConfirmed: false,
  sourceRefsVerified: false,
  safetyReviewConfirmed: false,
  koreaContextConfirmed: false
};

function getStatusClass(status: string) {
  const map: Record<string, string> = {
    approved: styles.statusApproved,
    changes_requested: styles.statusChangesRequested,
    rejected: styles.statusRejected,
    deferred: styles.statusDeferred,
    stale: styles.statusStale
  };
  return styles.reviewStatus + " " + (map[status] || "");
}

export default function FAQReviewWorkbench({
  reviewer,
  assignments
}: {
  reviewer: Reviewer;
  assignments: Assignment[];
}) {
  const [cancerSlug, setCancerSlug] = useState(assignments[0]?.cancer_slug || "");
  const [statusFilter, setStatusFilter] = useState("all");
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [offset, setOffset] = useState(0);
  const [queue, setQueue] = useState<QueueResponse | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [checks, setChecks] = useState(EMPTY_CHECKS);
  const [reviewerNote, setReviewerNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const selected = useMemo(
    () => queue?.items.find((item) => item.id === selectedId) || null,
    [queue, selectedId]
  );

  const loadQueue = useCallback(async () => {
    if (!cancerSlug) return;
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        cancerSlug,
        status: statusFilter,
        q: query,
        limit: "20",
        offset: String(offset)
      });
      const response = await fetch("/api/review/faq/queue?" + params.toString(), {
        cache: "no-store",
        credentials: "same-origin"
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "queue_load_failed");
      const data = body as QueueResponse;
      setQueue(data);
      setSelectedId((current) =>
        current && data.items.some((item) => item.id === current)
          ? current
          : data.items[0]?.id || null
      );
    } catch (cause) {
      const key = cause instanceof Error ? cause.message : "queue_load_failed";
      setError(ERROR_LABELS[key] || "검토 대기열을 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }, [cancerSlug, statusFilter, query, offset]);

  useEffect(() => {
    void loadQueue();
  }, [loadQueue]);

  useEffect(() => {
    setChecks(EMPTY_CHECKS);
    setReviewerNote("");
    setNotice("");
  }, [selectedId]);

  function updateCheck(key: keyof typeof EMPTY_CHECKS, checked: boolean) {
    setChecks((current) => ({ ...current, [key]: checked }));
  }

  async function submitDecision(decision: Decision) {
    if (!selected || submitting) return;
    if (decision !== "approved" && !reviewerNote.trim()) {
      setError(ERROR_LABELS.review_note_required);
      return;
    }
    if (
      decision === "approved" &&
      (!selected.sourcesValid || !Object.values(checks).every(Boolean))
    ) {
      setError(
        !selected.sourcesValid
          ? ERROR_LABELS.source_reference_invalid
          : ERROR_LABELS.approval_checks_required
      );
      return;
    }

    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/review/faq/decision", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cancerSlug,
          faqItemId: selected.id,
          itemVersion: selected.version,
          contentSha256: selected.contentSha256,
          decision,
          reviewerNote,
          ...checks
        })
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "review_decision_not_saved");

      setNotice(
        "검토 이력을 저장했습니다. 이 기록은 아직 공개 FAQ나 환자용 AI 검색에 반영되지 않았습니다."
      );
      setChecks(EMPTY_CHECKS);
      setReviewerNote("");
      await loadQueue();
    } catch (cause) {
      const key = cause instanceof Error ? cause.message : "review_decision_not_saved";
      setError(ERROR_LABELS[key] || "검토 기록을 저장하지 못했습니다. 권한과 연결 상태를 확인해 주세요.");
    } finally {
      setSubmitting(false);
    }
  }

  const canApprove = Boolean(
    selected &&
    selected.sourcesValid &&
    Object.values(checks).every(Boolean)
  );

  return (
    <main className={styles.reviewPage}>
      <header className={styles.reviewHeader}>
        <div>
          <p className={styles.reviewEyebrow}>APUDA · CLINICAL CONTENT REVIEW</p>
          <h1>전문의 감수 워크벤치</h1>
          <p className={styles.reviewLead}>환자교육 FAQ의 근거와 임상 안전성을 검토하고, 결정 이력을 남깁니다.</p>
        </div>
        <div className={styles.reviewerCard}>
          <strong>{reviewer.displayName}</strong>
          <span>{reviewer.credentialLabel}</span>
          <small>{reviewer.specialty}</small>
        </div>
      </header>

      <section className={styles.reviewNotice} aria-label="감수 시스템 원칙">
        <strong>중요: 감수 승인과 공개 승인은 별개입니다.</strong>
        <p>이 화면에서 저장한 결정은 변경 불가능한 검토 이력으로 보관됩니다. 공개 FAQ와 환자용 AI 검색에는 별도의 콘텐츠 릴리스 검증을 통과하기 전까지 반영되지 않습니다.</p>
      </section>

      <section className={styles.reviewControls} aria-label="감수 대기열 필터">
        <label>
          감수 배정 암종
          <select
            value={cancerSlug}
            onChange={(event) => {
              setCancerSlug(event.target.value);
              setOffset(0);
              setSelectedId(null);
            }}
          >
            {assignments.map((assignment) => (
              <option key={assignment.cancer_slug} value={assignment.cancer_slug}>
                {assignment.cancer_slug.toUpperCase()} · {assignment.assignment_role === "primary" ? "주 감수" : "보조 감수"}
              </option>
            ))}
          </select>
        </label>
        <label>
          검토 상태
          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setOffset(0);
              setSelectedId(null);
            }}
          >
            <option value="all">전체 문항</option>
            <option value="pending">미검토</option>
            <option value="approved">검토 승인</option>
            <option value="changes_requested">수정 요청</option>
            <option value="rejected">반려</option>
            <option value="deferred">보류</option>
            <option value="stale">원문·배정·자격 변경 · 재검토</option>
            <option value="invalid">문항 식별 오류</option>
          </select>
        </label>
        <form
          className={styles.reviewSearch}
          onSubmit={(event) => {
            event.preventDefault();
            setQuery(queryInput.trim());
            setOffset(0);
          }}
        >
          <label htmlFor="review-search">문항 검색</label>
          <div>
            <input
              id="review-search"
              value={queryInput}
              maxLength={100}
              onChange={(event) => setQueryInput(event.target.value)}
              placeholder="질문·답변·검토 범위 검색"
            />
            <button type="submit">검색</button>
          </div>
        </form>
        <button className={styles.reviewRefresh} type="button" onClick={() => void loadQueue()} disabled={loading}>
          {loading ? "불러오는 중…" : "새로고침"}
        </button>
      </section>

      {queue && (
        <section className={styles.reviewSummary} aria-label="검토 현황">
          <div><strong>{queue.cancer.name}</strong><span>원본 개정 {queue.cancer.revision || "-"}</span></div>
          <div><strong>{queue.counts.pending || 0}</strong><span>미검토</span></div>
          <div><strong>{queue.counts.approved || 0}</strong><span>검토 승인</span></div>
          <div><strong>{queue.counts.changes_requested || 0}</strong><span>수정 요청</span></div>
          <div><strong>{queue.counts.stale || 0}</strong><span>재검토 필요</span></div>
          <div><strong>{queue.counts.invalid || 0}</strong><span>문항 오류</span></div>
        </section>
      )}

      {error && <p className={styles.reviewError} role="alert">{error}</p>}
      {notice && <p className={styles.reviewSuccess} role="status">{notice}</p>}

      <div className={styles.reviewLayout}>
        <aside className={styles.reviewList} aria-label="FAQ 문항 목록">
          <div className={styles.reviewListHeading}>
            <strong>검토 문항</strong>
            <span>{queue ? queue.total + "건" : "—"}</span>
          </div>
          {loading && !queue ? (
            <p className={styles.reviewMuted}>문항을 불러오고 있습니다.</p>
          ) : queue?.items.length ? (
            queue.items.map((item) => (
              <button
                key={item.id}
                type="button"
                className={styles.reviewListItem + (selectedId === item.id ? " " + styles.selected : "")}
                onClick={() => setSelectedId(item.id)}
                aria-pressed={selectedId === item.id}
              >
                <span className={styles.reviewItemMeta}>
                  <b>FAQ {String(item.itemNumber).padStart(3, "0")}</b>
                  <em className={getStatusClass(item.status)}>{STATUS_LABELS[item.status] || item.status}</em>
                </span>
                <span className={styles.reviewQuestion}>{item.question}</span>
              </button>
            ))
          ) : (
            <p className={styles.reviewMuted}>조건에 맞는 문항이 없습니다.</p>
          )}
          <div className={styles.reviewPagination}>
            <button type="button" onClick={() => setOffset(Math.max(0, offset - 20))} disabled={offset === 0 || loading}>이전</button>
            <span>{queue ? (queue.total ? (offset + 1) + "–" + Math.min(offset + 20, queue.total) : "0") + " / " + queue.total : "—"}</span>
            <button type="button" onClick={() => setOffset(offset + 20)} disabled={!queue || offset + 20 >= queue.total || loading}>다음</button>
          </div>
        </aside>

        <section className={styles.reviewDetail} aria-label="선택한 FAQ 검토">
          {!selected ? (
            <div className={styles.reviewEmpty}>
              <h2>검토할 문항을 선택하세요.</h2>
              <p>배정된 암종의 문항을 선택하면 원문, 출처, 검토 항목이 표시됩니다.</p>
            </div>
          ) : (
            <>
              <div className={styles.reviewDetailHeader}>
                <div>
                  <p className={styles.reviewEyebrow}>{queue?.cancer.name || cancerSlug} · FAQ {String(selected.itemNumber).padStart(3, "0")}</p>
                  <h2>{selected.question}</h2>
                  <p className={styles.reviewMuted}>문항 ID {selected.id} · 버전 {selected.version}</p>
                </div>
                <span className={getStatusClass(selected.status)}>{STATUS_LABELS[selected.status] || selected.status}</span>
              </div>

              <article className={styles.reviewAnswer}>
                <h3>현재 환자용 답변 원문</h3>
                <p>{selected.answer}</p>
                {selected.scope && <p className={styles.reviewScope}><strong>기존 검토 범위:</strong> {selected.scope}</p>}
                <p className={styles.reviewMuted}>현재 공개 파일의 임상 승인 필드: {selected.publishedClinicalApproval}</p>
              </article>

              <section className={styles.reviewSources}>
                <h3>문항 연결 근거</h3>
                {!selected.sourceSnapshot.length && <p className={styles.reviewError}>연결된 출처가 없습니다. 이 상태에서는 승인할 수 없습니다.</p>}
                {selected.sourceSnapshot.map((source) => (
                  <article className={styles.reviewSource} key={source.ref}>
                    <div>
                      <strong>{source.title || source.ref}</strong>
                      <span>{source.organization || "기관 정보 미기재"} · 확인일 {source.checked_at || "미기재"}</span>
                    </div>
                    <div className={styles.reviewSourceFlags}>
                      {!source.valid && <em className={styles.statusStale}>출처 정보 불완전</em>}
                      {source.link_only && <em className={styles.statusDeferred}>NCCN 링크 전용</em>}
                      {source.url && <a href={source.url} target="_blank" rel="noopener noreferrer">원문 열기 ↗</a>}
                    </div>
                    {source.scope && <p>{source.scope}</p>}
                  </article>
                ))}
                {!selected.sourcesValid && <p className={styles.reviewMuted}>출처 URL·제목·확인일 중 누락된 항목이 있습니다. 수정 요청으로 기록해 주세요.</p>}
                {selected.sourceSnapshot.some((source) => source.link_only) && (
                  <p className={styles.reviewMuted}>NCCN 자료는 링크 확인만 가능합니다. 원문을 복사·저장·요약하거나 AI 검색 지식으로 가져오지 않습니다.</p>
                )}
              </section>

              {selected.latestReview && (
                <section className={styles.reviewHistory}>
                  <h3>가장 최근 검토 기록</h3>
                  <p><strong>{STATUS_LABELS[selected.latestReview.decision] || selected.latestReview.decision}</strong> · {new Date(selected.latestReview.reviewedAt).toLocaleString("ko-KR")}</p>
                  {selected.latestReview.note && <p>{selected.latestReview.note}</p>}
                  {selected.status === "stale" && <p className={styles.reviewError}>검토 후 원문·출처·배정 또는 자격 확인 상태가 변경되었습니다. 현재 조건에서 다시 검토해야 합니다.</p>}
                </section>
              )}

              <section className={styles.reviewChecklist}>
                <h3>임상 감수 확인 항목</h3>
                <p className={styles.reviewMuted}>승인 결정을 기록하려면 네 항목을 모두 직접 확인해야 합니다.</p>
                <label>
                  <input type="checkbox" checked={checks.clinicalAccuracyConfirmed} onChange={(event) => updateCheck("clinicalAccuracyConfirmed", event.target.checked)} />
                  <span><strong>임상 정확성</strong><small>질환·검사·치료·부작용 설명이 현재 근거와 일치하는지 확인했습니다.</small></span>
                </label>
                <label>
                  <input type="checkbox" checked={checks.sourceRefsVerified} onChange={(event) => updateCheck("sourceRefsVerified", event.target.checked)} />
                  <span><strong>근거 출처</strong><small>문항의 주장과 출처 범위가 일치하고 확인일을 점검했습니다.</small></span>
                </label>
                <label>
                  <input type="checkbox" checked={checks.safetyReviewConfirmed} onChange={(event) => updateCheck("safetyReviewConfirmed", event.target.checked)} />
                  <span><strong>환자 안전성</strong><small>응급 신호, 위험한 자가판단, 진료 지연을 유발할 표현이 없는지 확인했습니다.</small></span>
                </label>
                <label>
                  <input type="checkbox" checked={checks.koreaContextConfirmed} onChange={(event) => updateCheck("koreaContextConfirmed", event.target.checked)} />
                  <span><strong>국내 진료 맥락</strong><small>국내 허가·급여·의료 이용 경로를 해외 기준과 혼동하지 않도록 확인했습니다.</small></span>
                </label>
              </section>

              <section className={styles.reviewDecision}>
                <label htmlFor="review-note">검토 의견 및 수정 지시</label>
                <textarea
                  id="review-note"
                  value={reviewerNote}
                  onChange={(event) => setReviewerNote(event.target.value)}
                  maxLength={2000}
                  rows={4}
                  placeholder="수정 요청·반려·보류 시 구체적인 사유를 남겨 주세요. 환자 이름·진료기록 등 개인정보나 실제 환자 사례는 입력하지 마세요."
                />
                <div className={styles.reviewDecisionButtons}>
                  <button type="button" className={styles.approve} onClick={() => void submitDecision("approved")} disabled={!canApprove || submitting}>
                    {submitting ? "저장 중…" : "임상 검토 승인 기록"}
                  </button>
                  <button type="button" onClick={() => void submitDecision("changes_requested")} disabled={submitting || !reviewerNote.trim()}>수정 요청</button>
                  <button type="button" onClick={() => void submitDecision("rejected")} disabled={submitting || !reviewerNote.trim()}>반려</button>
                  <button type="button" onClick={() => void submitDecision("deferred")} disabled={submitting || !reviewerNote.trim()}>보류</button>
                </div>
                <p className={styles.reviewMuted}>승인은 해당 원문 해시(SHA-256)에만 적용됩니다. 문항이나 근거가 바뀌면 자동으로 재검토 상태가 됩니다.</p>
              </section>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

