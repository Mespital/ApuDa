(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ApuDaNewsMonitorV2 = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const LIMITS = Object.freeze({ newsRunHours: 36, officialDataHours: 168, officialNoticesHours: 72, hiraUpdatesHours: 72, nccnPolicyHours: 72, drugArchiveHours: 168 });
  function datePart(value) {
    if (typeof value !== 'string') return null;
    const match = value.match(/^(\d{4}-\d{2}-\d{2})/);
    return match ? match[1] : null;
  }
  function ageHours(value, nowMs) {
    if (typeof value !== 'string' || !value.trim()) return null;
    const parsed = Date.parse(value);
    if (!Number.isFinite(parsed)) return null;
    return Math.max(0, (nowMs - parsed) / 3600000);
  }
  function expectedReportDate(nowMs) {
    const kst = new Date(nowMs + 9 * 60 * 60 * 1000);
    let year = kst.getUTCFullYear(), month = kst.getUTCMonth(), day = kst.getUTCDate();
    if (kst.getUTCHours() < 9) {
      const previous = new Date(Date.UTC(year, month, day - 1));
      year = previous.getUTCFullYear(); month = previous.getUTCMonth(); day = previous.getUTCDate();
    }
    return String(year) + '-' + String(month + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
  }
  function makeCheck(id, label, state, detail, updatedAt, action, extra) {
    return Object.assign({ id: id, label: label, state: state, detail: detail, updatedAt: updatedAt || null, ageHours: null, action: action || null }, extra || {});
  }
  function missingCheck(id, label, data, errors, action) {
    const error = errors && errors[id];
    if (error) return makeCheck(id, label, 'FETCH_ERROR', '데이터 조회 실패: ' + String(error).slice(0, 180), null, action);
    if (!data) return makeCheck(id, label, 'MISSING', '데이터 파일을 찾지 못했습니다.', null, action);
    return null;
  }
  function freshnessCheck(id, label, data, maxHours, nowMs, errors, action) {
    const missing = missingCheck(id, label, data, errors, action);
    if (missing) return missing;
    const updatedAt = data.generated_at || data.checked_at || null;
    const age = ageHours(updatedAt, nowMs);
    if (age === null) return makeCheck(id, label, 'MISSING_TIMESTAMP', '갱신 시각이 없거나 ISO 8601 형식이 아닙니다.', updatedAt, action);
    return makeCheck(id, label, age > maxHours ? 'STALE' : 'OK',
      age > maxHours ? '마지막 갱신 후 ' + Math.floor(age) + '시간 경과 (기준 ' + maxHours + '시간)' : '최근 ' + Math.floor(age) + '시간 이내 갱신',
      updatedAt, age > maxHours ? action : null, { ageHours: age });
  }
  function evaluate(input, nowMs, fetchErrors) {
    const data = input || {};
    const now = Number.isFinite(nowMs) ? nowMs : Date.now();
    const errors = fetchErrors || data.fetchErrors || {};
    const expected = expectedReportDate(now);
    const checks = [];
    const latest = data.latest || null, run = data.run || null, report = data.report || null;
    const newsErrorKey = ['latest', 'run', 'report'].find(function (key) { return errors[key]; });
    if (!latest || !run || !report) {
      const missingKey = !latest ? 'latest' : (!run ? 'run' : 'report');
      const error = newsErrorKey ? errors[newsErrorKey] : null;
      checks.push(makeCheck('news', '오늘의 뉴스 수집·발행 데이터',
        error ? 'FETCH_ERROR' : 'MISSING',
        error ? '뉴스 데이터 조회 실패 (' + newsErrorKey + '): ' + String(error).slice(0, 180) : '필수 데이터 누락: ' + missingKey,
        run && run.generated_at,
        'latest.json, last-run.json 및 해당 날짜의 보고서 파일을 확인하세요.'));
    } else {
      const runAge = ageHours(run.generated_at, now);
      const windowDate = datePart(run.window && run.window.end);
      const expectedPath = '/news/data/' + latest.latest + '.json';
      const verifiedCount = Object.values(run.sources || {}).reduce(function (sum, source) { return sum + Number((source || {}).in_window_verified || 0); }, 0);
      let state = 'OK', detail = '보고일 ' + latest.latest + ' · 검증 기사 ' + verifiedCount + '건 · 주요 뉴스 ' + ((report.top_news || []).length) + '건', action = null;
      if (latest.latest !== expected) {
        state = latest.latest < expected ? 'STALE' : 'DATA_MISMATCH';
        detail = '기대 보고일 ' + expected + ', 실제 latest ' + latest.latest;
        action = '뉴스 수집 스케줄과 latest.json의 보고일을 확인하세요.';
      } else if (latest.path !== expectedPath || windowDate !== latest.latest || report.report_date !== latest.latest) {
        state = 'DATA_MISMATCH';
        detail = 'latest.json, last-run.json, 날짜별 보고서의 기준일 또는 경로가 서로 다릅니다.';
        action = '세 파일의 report_date, window.end, latest.path를 대조하세요.';
      } else if (runAge === null || runAge > LIMITS.newsRunHours) {
        state = 'STALE';
        detail = runAge === null ? 'last-run.json의 generated_at이 유효하지 않습니다.' : '마지막 수집 실행 후 ' + Math.floor(runAge) + '시간 경과';
        action = 'VPS 뉴스 수집 로그와 마지막 성공 실행 시각을 확인하세요.';
      } else if (!run.sources || Object.keys(run.sources).length < 4 || !Array.isArray(report.top_news)) {
        state = 'PARTIAL';
        detail = '필수 뉴스 소스 통계 또는 top_news 배열이 누락됐습니다.';
        action = '4개 매체 수집 결과와 날짜별 보고서의 데이터 계약을 확인하세요.';
      } else if (verifiedCount === 0) {
        state = 'LOW_SIGNAL';
        detail = '보고일은 최신이지만 원문 게시시각이 검증된 기사가 0건입니다.';
        action = '원문 게시시각 검증 및 빈 보고서 차단 로그를 확인하세요.';
      }
      checks.push(makeCheck('news', '오늘의 뉴스 수집·발행 데이터', state, detail, run.generated_at, action,
        { ageHours: runAge, expectedDate: expected, verifiedCount: verifiedCount, topNewsCount: Array.isArray(report.top_news) ? report.top_news.length : null }));
    }
    const official = data.officialData || null;
    const officialCheck = freshnessCheck('officialData', '식약처·국가암정보 공식 데이터', official, LIMITS.officialDataHours, now, errors,
      'official_data.py 실행 로그, API 인증 상태 및 official-data.json 저장 경로를 확인하세요.');
    if (officialCheck) {
      if (officialCheck.state === 'OK') {
        const counts = (official.source_health || {}).status_counts || {};
        const total = Number((official.source_health || {}).total || 0), ok = Number(counts.ok || 0);
        if (total > 0 && ok < total) {
          officialCheck.state = 'SOURCE_ERROR';
          officialCheck.detail = '공식 데이터 소스 ' + ok + '/' + total + '개 정상';
          officialCheck.action = '실패한 소스별 인증·HTTP 응답·필드 매핑을 확인하세요.';
        } else if (official.service_key_connected === false) {
          officialCheck.state = 'CONFIG_REQUIRED';
          officialCheck.detail = '공공데이터 API 키 연결이 확인되지 않았습니다.';
          officialCheck.action = '키 값은 출력하지 말고 환경변수 존재 여부와 승인 상태만 확인하세요.';
        }
      }
      checks.push(officialCheck);
    }
    const notices = freshnessCheck('officialNotices', '식약처 공식 공지', data.officialNotices || null, LIMITS.officialNoticesHours, now, errors,
      'official_notices.py 로그와 공식 공지 데이터 저장을 확인하세요.');
    if (notices) checks.push(notices);
    const hira = freshnessCheck('hiraUpdates', '심평원 보험인정기준', data.hiraUpdates || null, LIMITS.hiraUpdatesHours, now, errors,
      'hira_updates.py 로그, HTTP 응답 및 hira-updates.json을 확인하세요.');
    if (hira && hira.state === 'OK' && data.hiraUpdates.status && data.hiraUpdates.status !== 'ok') {
      hira.state = 'SOURCE_ERROR'; hira.detail = '심평원 수집 상태: ' + data.hiraUpdates.status;
      hira.action = '심평원 수집 오류와 응답 스키마를 확인하세요.';
    }
    if (hira) checks.push(hira);
    const nccn = freshnessCheck('nccnMonitor', 'NCCN 공식 링크 정책', data.nccnMonitor || null, LIMITS.nccnPolicyHours, now, errors,
      'NCCN 링크 정책 파일의 갱신과 12개 암종 링크를 확인하세요.');
    if (nccn && nccn.state === 'OK') {
      const items = Array.isArray(data.nccnMonitor.items) ? data.nccnMonitor.items : [];
      const linked = items.filter(function (item) { return item && item.status === 'link_only_policy' && typeof item.patient_url === 'string' && item.patient_url.startsWith('https://www.nccn.org/'); }).length;
      if (data.nccnMonitor.policy_mode === 'link_only_patient_first' && linked === 12) {
        nccn.state = 'POLICY_OK';
        nccn.detail = '12개 암종 환자용 공식 링크 확인 · 가이드라인 본문 자동 수집은 정책상 중단';
      } else {
        nccn.state = 'POLICY_CHECK_REQUIRED';
        nccn.detail = '환자용 공식 링크 ' + linked + '/12개 · 정책 모드 ' + (data.nccnMonitor.policy_mode || '미확인');
        nccn.action = 'NCCN 저작권 정책과 환자용 공식 링크 12개를 확인하세요.';
      }
    }
    if (nccn) checks.push(nccn);
    const archive = freshnessCheck('drugArchive', '의약품 허가·공급 자료집', data.drugArchive || null, LIMITS.drugArchiveHours, now, errors,
      'drug_archive.py 실행 로그, 필수 키 존재 여부 및 Excel/CSV 산출물을 확인하세요.');
    if (archive && archive.state === 'OK') {
      const failures = Number((data.drugArchive.approval || {}).fetch_failures || 0) + Number((data.drugArchive.supply || {}).fetch_failures || 0);
      if (failures > 0) {
        archive.state = 'PARTIAL';
        archive.detail = '자료집은 생성됐으나 API 페이지 조회 실패 ' + failures + '건';
        archive.action = '누락 페이지와 재시도 로그를 확인하세요.';
      }
    }
    if (archive) checks.push(archive);
    const loaded = [latest, run, report, official, data.officialNotices, data.hiraUpdates, data.nccnMonitor, data.drugArchive].some(Boolean);
    const failures = checks.filter(function (check) { return check.state !== 'OK' && check.state !== 'POLICY_OK'; });
    const overall = !loaded ? 'NO_SIGNAL' : (failures.length ? 'DEGRADED' : 'HEALTHY');
    const summary = overall === 'HEALTHY' ? '뉴스 수집 및 공식 데이터의 갱신·일관성 확인'
      : (overall === 'NO_SIGNAL' ? '데이터 응답이 없어 파이프라인 상태를 판단할 수 없음'
      : failures.length + '개 점검 항목에서 갱신 지연·누락·오류 발견');
    return {
      version: '2.0', checkedAt: new Date(now).toISOString(), expectedReportDate: expected,
      overall: overall, summary: summary, checks: checks,
      actions: failures.filter(function (check) { return check.action; }).map(function (check) {
        return { id: check.id, label: check.label, state: check.state, detail: check.detail, action: check.action };
      })
    };
  }
  return { LIMITS: LIMITS, ageHours: ageHours, expectedReportDate: expectedReportDate, evaluate: evaluate };
});