"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import styles from "./FAQReviewAdminDashboard.module.css";

type CancerProgress = {
  slug: string;
  name: string;
  totalItems: number;
  reviewReadyItems: number;
  patientRetrievalReadyItems: number;
  reviewReady: boolean;
  patientRetrievalReady: boolean;
  activeReviewerCount: number;
  verifiedReviewerCount: number;
  primaryReviewerCount: number;
  statuses: Record<string, number>;
  blockers: Record<string, number>;
  actions: Array<{ itemNumber: number | null; status: string }>;
  assignmentHistory: Array<{ id: string; role: string; active: boolean; assignedAt: string; endedAt: string | null; credentialVerifiedAt: string | null; currentCycleValid: boolean }>;
  totalAssignmentRecords: number;
};

type ReadinessReport = {
  generatedAt: string;
  totalCancerTypes: number;
  totalItems: number;
  reviewReadyCancerTypes: number;
  reviewReadyItems: number;
  patientRetrievalReadyCancerTypes: number;
  patientRetrievalReadyItems: number;
  globalHumanApproval: string;
  globalReleaseReady: boolean;
  statuses: Record<string, number>;
  blockedByReason: Record<string, number>;
  cancers: CancerProgress[];
};

type Candidate = {
  id: string;
  candidate_code: string;
  status: string;
  cancer_count: number;
  item_count: number;
  manifest_sha256: string;
  created_at: string;
};

type ProgressResponse = {
  report: ReadinessReport;
  recentCandidates: Candidate[];
  candidateHistoryAvailable: boolean;
};

const STATUS_LABELS: Record<string, string> = {
  approved: "현재 버전 승인",
  pending: "미검토·2차 감수 대기",
  stale: "원문·배정·자격 변경",
  changes_requested: "수정 요청",
  rejected: "반려",
  deferred: "보류",
  invalid: "문항 형식 오류",
  source_issue: "근거 출처 오류",
  unassigned: "감수자 배정·자격 확인 필요"
};

const NUMBER = new Intl.NumberFormat("ko-KR");

function percent(value: number, total: number) {
  return total > 0 ? Math.round((value / total) * 100) : 0;
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("ko-KR");
}

export default function FAQReviewAdminDashboard() {
  const [data, setData] = useState<ProgressResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [operationsSlug, setOperationsSlug] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");

  const loadProgress = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/review/faq/admin/progress", {
        cache: "no-store",
        credentials: "same-origin"
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "progress_load_failed");
      setData(body as ProgressResponse);
    } catch (cause) {
      setData(null);
      setError(
        cause instanceof Error && cause.message === "admin_access_required"
          ? "관리자 권한이 확인되지 않습니다."
          : "감수 진행 현황을 불러오지 못했습니다. 관리자 권한과 서버 설정을 확인해 주세요."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProgress();
  }, [loadProgress]);

  async function createReleaseCandidate() {
    setCreating(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/review/faq/admin/release-candidate", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: "{}"
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (body.error === "release_gate_blocked") {
          throw new Error("아직 전체 공개 기준을 충족하지 못했습니다. 미완료 항목을 먼저 확인해 주세요.");
        }
        throw new Error("릴리스 후보를 생성하지 못했습니다. 서버 저장 설정과 감수 원장을 확인해 주세요.");
      }
      setNotice(
        "릴리스 후보 " +
          body.candidate.candidate_code +
          "를 준비했습니다. SHA-256 " +
          body.candidate.manifest_sha256 +
          " · 운영 공개는 실행하지 않았습니다."
      );
      await loadProgress();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "릴리스 후보 생성에 실패했습니다.");
    } finally {
      setCreating(false);
    }
  }

  const report = data?.report;
  const reviewPercent = report ? percent(report.reviewReadyItems, report.totalItems) : 0;
  const retrievalPercent = report
    ? percent(report.patientRetrievalReadyItems, report.totalItems)
    : 0;
  const corpusScopeComplete = Boolean(
    report &&
      report.totalCancerTypes === 30 &&
      report.totalItems === 3000 &&
      report.cancers.every((cancer) => cancer.totalItems === 100)
  );
  const releaseReady = Boolean(report?.globalReleaseReady && corpusScopeComplete && !error);
  const operationsCancer = report?.cancers.find((cancer) => cancer.slug === operationsSlug) || report?.cancers[0];
  const actionItems = operationsCancer?.actions.filter((action) => actionFilter === "all" || action.status === actionFilter) || [];

  return (
    <div className={styles.adminInner}>
      <header className={styles.adminHeader}>
        <div>
          <p className={styles.adminEyebrow}>APUDA · CLINICAL GOVERNANCE</p>
          <h1>전문의 감수 통합 관리</h1>
          <p>암종별 3,000개 FAQ의 임상 감수 상태와 환자용 AI 검색 공개 조건을 분리해 관리합니다.</p>
        </div>
        <div className={styles.headerActions}>
          <Link href="/review/faq">전문의 감수 화면</Link>
          <button type="button" onClick={() => void loadProgress()} disabled={loading}>
            {loading ? "불러오는 중…" : "현황 새로고침"}
          </button>
        </div>
      </header>

      {error && <p className={styles.error} role="alert">{error}</p>}
      {notice && <p className={styles.notice} role="status">{notice}</p>}

      {loading && !report ? (
        <section className={styles.loading}>전체 암종과 감수 원장을 확인하고 있습니다.</section>
      ) : report ? (
        <>
          <section className={styles.summaryGrid} aria-label="전체 감수 요약">
            <article className={styles.summaryCard}>
              <span>암종 데이터</span>
              <strong>{NUMBER.format(report.totalCancerTypes)}</strong>
              <small>등록 암종</small>
            </article>
            <article className={styles.summaryCard}>
              <span>전체 FAQ</span>
              <strong>{NUMBER.format(report.totalItems)}</strong>
              <small>현재 원본 문항</small>
            </article>
            <article className={styles.summaryCard}>
              <span>임상 감수 완료</span>
              <strong>{NUMBER.format(report.reviewReadyItems)}</strong>
              <small>{reviewPercent}% · 현재 버전 기준</small>
            </article>
            <article className={styles.summaryCard}>
              <span>환자용 검색 준비</span>
              <strong>{NUMBER.format(report.patientRetrievalReadyItems)}</strong>
              <small>{retrievalPercent}% · 전체 공개 조건 기준</small>
            </article>
          </section>

          <section className={styles.gatePanel}>
            <div>
              <span className={styles.panelEyebrow}>GLOBAL RELEASE GATE</span>
              <h2>{releaseReady ? "전체 공개 후보 생성 조건 충족" : "운영 공개 차단 상태"}</h2>
              <p>
                임상 감수 완료와 환자용 검색 공개는 별도 단계입니다.
                현재 전체 사람 승인: <strong>{report.globalHumanApproval}</strong>
                {!corpusScopeComplete && " · 30개 암종, 암종당 100문항의 전체 범위 확인 필요"}
              </p>
            </div>
            <div className={styles.gateActions}>
              <span className={releaseReady ? styles.ready : styles.blocked}>
                {releaseReady ? "CANDIDATE READY" : "NO-GO"}
              </span>
              <button
                type="button"
                onClick={() => void createReleaseCandidate()}
                disabled={!releaseReady || creating || loading}
              >
                {creating ? "후보 생성 중…" : "승인된 콘텐츠 릴리스 후보 생성"}
              </button>
            </div>
          </section>

          <section className={styles.progressSection}>
            <div className={styles.sectionHeading}>
              <div>
                <h2>전체 감수 진행률</h2>
                <p>문항 단위로 모든 활성 배정 감수자의 최신 승인과 현재 원문 지문을 확인합니다.</p>
              </div>
              <strong>{reviewPercent}%</strong>
            </div>
            <div className={styles.progressTrack}>
              <div className={styles.progressFill} style={{ width: reviewPercent + "%" }} />
            </div>
            <div className={styles.progressLegend}>
              <span>임상 감수 {NUMBER.format(report.reviewReadyItems)} / {NUMBER.format(report.totalItems)}</span>
              <span>환자 검색 준비 {NUMBER.format(report.patientRetrievalReadyItems)} / {NUMBER.format(report.totalItems)}</span>
            </div>
          </section>

          <section className={styles.statusSection}>
            <h2>문항 상태별 현황</h2>
            <div className={styles.statusGrid}>
              {Object.entries(STATUS_LABELS).map(([key, label]) => (
                <div className={styles.statusTile} key={key}>
                  <strong>{NUMBER.format(report.statuses[key] || 0)}</strong>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </section>

          <section className={styles.cancerSection}>
            <div className={styles.sectionHeading}>
              <div>
                <h2>암종별 감수 현황</h2>
                <p>승인율은 모든 활성 배정 감수자가 현재 콘텐츠 버전을 승인한 문항 기준입니다.</p>
              </div>
              <span>{report.cancers.length}개 암종</span>
            </div>
            <div className={styles.tableWrap}>
              <table>
                <thead>
                  <tr>
                    <th>암종</th>
                    <th>문항</th>
                    <th>감수 승인</th>
                    <th>진행률</th>
                    <th>미완료</th>
                    <th>재검토</th>
                    <th>검색 준비</th>
                    <th>감수 배정</th>
                  </tr>
                </thead>
                <tbody>
                  {report.cancers.map((cancer) => {
                    const progress = percent(cancer.reviewReadyItems, cancer.totalItems);
                    const outstanding =
                      cancer.totalItems - cancer.reviewReadyItems;
                    return (
                      <tr key={cancer.slug}>
                        <td>
                          <strong>{cancer.name}</strong>
                          <small>{cancer.slug}</small>
                        </td>
                        <td>{NUMBER.format(cancer.totalItems)}</td>
                        <td>{NUMBER.format(cancer.reviewReadyItems)}</td>
                        <td>
                          <div className={styles.tableProgress}>
                            <div className={styles.progressTrack}>
                              <div className={styles.progressFill} style={{ width: progress + "%" }} />
                            </div>
                            <small>{progress}%</small>
                          </div>
                        </td>
                        <td>{NUMBER.format(outstanding)}</td>
                        <td>{NUMBER.format(cancer.statuses.stale || 0)}</td>
                        <td>{NUMBER.format(cancer.patientRetrievalReadyItems)}</td>
                        <td>
                          {cancer.verifiedReviewerCount}/{cancer.activeReviewerCount}
                          <small>자격 확인 / 활성 배정</small>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {operationsCancer && (
            <section className={styles.cancerSection} aria-label="감수 운영 및 재검토 목록">
              <div className={styles.sectionHeading}>
                <div>
                  <h2>감수 운영 및 재검토 목록</h2>
                  <p>배정 기간과 자격 재확인 이후의 승인만 인정합니다. 이 화면은 조회 전용이며 의료진 배정이나 공개 상태를 변경하지 않습니다.</p>
                </div>
              </div>
              <div className={styles.operationsControls}>
                <label>암종 선택
                  <select value={operationsCancer.slug} onChange={(event) => setOperationsSlug(event.target.value)}>
                    {report.cancers.map((cancer) => <option key={cancer.slug} value={cancer.slug}>{cancer.name}</option>)}
                  </select>
                </label>
                <label>재검토 유형
                  <select value={actionFilter} onChange={(event) => setActionFilter(event.target.value)}>
                    <option value="all">전체 미완료</option>
                    {Object.entries(STATUS_LABELS).filter(([key]) => key !== "approved").map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                  </select>
                </label>
              </div>
              <h3>배정 이력 (활성 전체 및 최근 종료 10건)</h3>
              <p className={styles.muted}>전체 기록 {operationsCancer.totalAssignmentRecords}건 · 활성 {operationsCancer.activeReviewerCount}건 · 1차 {operationsCancer.primaryReviewerCount}건</p>
              {operationsCancer.assignmentHistory.length ? (
                <div className={styles.tableWrap}>
                  <table>
                    <thead><tr><th>역할</th><th>배정일</th><th>종료일</th><th>자격 확인일</th><th>현재 유효성</th></tr></thead>
                    <tbody>{operationsCancer.assignmentHistory.map((assignment, index) => (
                      <tr key={assignment.id || index}>
                        <td>{assignment.role === "primary" ? "1차" : "2차"}</td>
                        <td>{assignment.assignedAt ? formatDate(assignment.assignedAt) : "미확인"}</td>
                        <td>{assignment.endedAt ? formatDate(assignment.endedAt) : "—"}</td>
                        <td>{assignment.credentialVerifiedAt ? formatDate(assignment.credentialVerifiedAt) : "미확인"}</td>
                        <td>{assignment.active ? (assignment.currentCycleValid ? "유효" : "확인 필요") : "종료"}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              ) : <p className={styles.muted}>등록된 배정 기록이 없습니다.</p>}
              <h3>미완료 문항 {actionItems.length}건</h3>
              {actionItems.length ? (
                <div className={styles.tableWrap}>
                  <table>
                    <thead><tr><th>문항 번호</th><th>조치 상태</th></tr></thead>
                    <tbody>{actionItems.map((action, index) => (
                      <tr key={index}><td>{action.itemNumber ?? "형식 확인 필요"}</td><td>{STATUS_LABELS[action.status] || action.status}</td></tr>
                    ))}</tbody>
                  </table>
                </div>
              ) : <p className={styles.muted}>선택한 유형의 미완료 문항이 없습니다.</p>}
            </section>
          )}
          <section className={styles.blockerSection}>
            <h2>공개 차단 사유</h2>
            {Object.keys(report.blockedByReason).length ? (
              <ul>
                {Object.entries(report.blockedByReason)
                  .sort((a, b) => b[1] - a[1])
                  .map(([reason, count]) => (
                    <li key={reason}>
                      <span>{reason}</span>
                      <strong>{NUMBER.format(count)}</strong>
                    </li>
                  ))}
              </ul>
            ) : (
              <p>현재 계산된 공개 차단 사유가 없습니다.</p>
            )}
          </section>

          <section className={styles.candidateSection}>
            <div className={styles.sectionHeading}>
              <div>
                <h2>최근 릴리스 후보</h2>
                <p>후보 생성은 승인 상태와 콘텐츠 지문을 기록할 뿐 운영 배포를 수행하지 않습니다.</p>
              </div>
            </div>
            {!data?.candidateHistoryAvailable ? (
              <p className={styles.muted}>릴리스 후보 테이블이 아직 준비되지 않았거나 이력을 조회할 수 없습니다.</p>
            ) : data.recentCandidates.length ? (
              <div className={styles.candidateList}>
                {data.recentCandidates.map((candidate) => (
                  <article key={candidate.id}>
                    <div>
                      <strong>{candidate.candidate_code}</strong>
                      <span>{formatDate(candidate.created_at)} · {candidate.status}</span>
                    </div>
                    <div>
                      <b>{NUMBER.format(candidate.item_count)}문항</b>
                      <small>{candidate.cancer_count}개 암종 · SHA-256 {candidate.manifest_sha256.slice(0, 12)}…</small>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className={styles.muted}>아직 생성된 릴리스 후보가 없습니다.</p>
            )}
          </section>

          <footer className={styles.adminFooter}>
            <span>최종 확인: {formatDate(report.generatedAt)}</span>
            <span>READ-ONLY PROGRESS · CANDIDATE PREPARATION ONLY</span>
          </footer>
        </>
      ) : null}
    </div>
  );
}

