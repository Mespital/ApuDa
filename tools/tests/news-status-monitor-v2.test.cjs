const assert = require('node:assert/strict');
const monitor = require('../../public-site/news/status/monitor-v2.js');
const now = Date.parse('2026-12-15T20:20:00+09:00');
const fresh = function (hours) { return new Date(now - hours * 3600000).toISOString(); };
function sample(overrides) {
  return Object.assign({
    latest: { latest: '2026-12-15', path: '/news/data/2026-12-15.json' },
    run: {
      generated_at: fresh(11),
      window: { start: '2026-12-14T09:00:00+09:00', end: '2026-12-15T09:00:00+09:00' },
      sources: { '데일리팜': { in_window_verified: 2 }, '의학신문': { in_window_verified: 19 }, '메디파나뉴스': { in_window_verified: 17 }, '약사공론': { in_window_verified: 18 } },
      top_count: 5
    },
    report: { report_date: '2026-12-15', top_news: [{ title: '기사 1' }, { title: '기사 2' }] },
    officialData: { generated_at: fresh(24), service_key_connected: true, source_health: { total: 5, status_counts: { ok: 5 } } },
    officialNotices: { generated_at: fresh(12), items: [] },
    hiraUpdates: { generated_at: fresh(13), status: 'ok', items: [] },
    nccnMonitor: { generated_at: fresh(14), policy_mode: 'link_only_patient_first', items: Array.from({ length: 12 }, function (_, i) { return { status: 'link_only_policy', patient_url: 'https://www.nccn.org/patientguidelines', cancer: '암종 ' + (i + 1) }; }) },
    drugArchive: { generated_at: fresh(48), approval: { fetch_failures: 0 }, supply: { fetch_failures: 0 } }
  }, overrides || {});
}
const healthy = monitor.evaluate(sample(), now);
assert.equal(healthy.overall, 'HEALTHY');
assert.equal(healthy.checks.find(function (x) { return x.id === 'nccnMonitor'; }).state, 'POLICY_OK');
const staleOfficial = monitor.evaluate(sample({ officialData: { generated_at: '2026-11-01T18:06:23+09:00', service_key_connected: true, source_health: { total: 5, status_counts: { ok: 5 } } } }), now);
assert.equal(staleOfficial.overall, 'DEGRADED');
assert.equal(staleOfficial.checks.find(function (x) { return x.id === 'officialData'; }).state, 'STALE');
const staleArchive = monitor.evaluate(sample({ drugArchive: { generated_at: '2026-11-01T18:08:25+09:00', approval: {}, supply: {} } }), now);
assert.equal(staleArchive.checks.find(function (x) { return x.id === 'drugArchive'; }).state, 'STALE');
const mismatch = monitor.evaluate(sample({ report: { report_date: '2026-12-14', top_news: [] } }), now);
assert.equal(mismatch.checks.find(function (x) { return x.id === 'news'; }).state, 'DATA_MISMATCH');
const staleNews = monitor.evaluate(sample({ latest: { latest: '2026-12-14', path: '/news/data/2026-12-14.json' }, run: Object.assign({}, sample().run, { window: { end: '2026-12-14T09:00:00+09:00' } }), report: { report_date: '2026-12-14', top_news: [] } }), now);
assert.equal(staleNews.checks.find(function (x) { return x.id === 'news'; }).state, 'STALE');
const noSignal = monitor.evaluate({}, now, { latest: 'HTTP 502', run: 'HTTP 502', officialData: 'network error' });
assert.equal(noSignal.overall, 'NO_SIGNAL');
const partial = monitor.evaluate(sample(), now, { officialNotices: 'HTTP 503' });
assert.equal(partial.overall, 'DEGRADED');
assert.equal(partial.checks.find(function (x) { return x.id === 'officialNotices'; }).state, 'FETCH_ERROR');
assert.equal(monitor.expectedReportDate(Date.parse('2026-12-15T08:59:00+09:00')), '2026-12-14');
assert.equal(monitor.expectedReportDate(now), '2026-12-15');
console.log('PASS: freshness, data contract, stale-but-ok source detection, partial fetch failure, no-signal and KST 09:00 boundary');