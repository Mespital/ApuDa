# 흰둥이 실서비스 검사 결과

2026-12-13T06:54:20.635Z

Source commit: 736aac0012d0c5e8eee8ddb1a897331f69a2955a

| 항목 | 상태 | 상세 결과 |
|---|---|---|
| service-worker | pass | HTTP 200 / 128ms / expected=future-compass-20261213-v190-stability / actual=future-compass-20261213-v190-stability / match=true / attempt 3/5 |
| shiro-client | pass | HTTP 200 / 53ms / Gemini routing true |
| mobile-chat-height | pass | HTTP 200 / 50ms / fullscreen override true |
| academy-grounded-answers | pass | HTTP 200 / 133ms / schedule-first routing true |
| current-final-exam-routing | pass | HTTP 200 / 26ms / forward-only final schedule true |
| stale-midterm-filter | pass | HTTP 200 / 48ms / KB historic filtering true |
| smart-personal-routing | pass | HTTP 200 / 27ms / contextual study answers true |
| fresh-school-sources | pass | HTTP 200 / 28ms / date-based cafeteria and freshness true |
| typed-question-not-navigation | pass | HTTP 200 / 27ms / text question stays a reply true |
| ipad-desk-controller | pass | HTTP 200 / 49ms / desk mode controller true |
| ipad-desk-responsive-css | pass | HTTP 200 / 146ms / tablet portrait-landscape and focus styles true |
| diary-controller | pass | HTTP 200 / 27ms / journal true |
| diary-theme | pass | HTTP 200 / 27ms / journal style true |
| diary-reflection-reuse | pass | HTTP 200 / 52ms / planner reflection true |
| smart-diary-pages | pass | HTTP 200 / 27ms / date pages and weekly assistant true |
| smart-diary-responsive | pass | HTTP 200 / 26ms / journal responsive layout true |
| smart-diary-ai-bridge | pass | HTTP 200 / 26ms / allowlisted diary questions true |
| study-library-controller | pass | HTTP 200 / 27ms / calendar notes and exam workload true |
| study-library-style | pass | HTTP 200 / 27ms / tablet library styles true |
| study-library-note-index | pass | HTTP 200 / 50ms / guarded existing note index true |
| diary-handwriting | pass | HTTP 200 / 52ms / handwriting assets true |
| learning-insights | pass | HTTP 200 / 26ms / local learning metrics true |
| handwriting-entry | pass | HTTP 200 / 139ms / handwriting script loaded true |
| study-page | pass | HTTP 200 / 28ms / shiro loaded true |
| diary-section-navigation | pass | HTTP 200 / 26ms / action-first and section navigation true |
| diary-section-style | pass | HTTP 200 / 26ms / responsive section controls true |
| handwriting-editing | pass | HTTP 200 / 26ms / redo and page-exit persistence true |
| study-periods-and-review | pass | HTTP 200 / 27ms / calendar periods and unified review data true |
| diary-calendar-period-ui | pass | HTTP 200 / 27ms / calendar refresh and period chart true |
| daily-focus-aggregation | pass | HTTP 200 / 27ms / daily recorded time true |
| ink-page-picker-and-pen | pass | HTTP 200 / 27ms / handwriting picker and input filter true |
| diary-v161-styles | pass | HTTP 200 / 26ms / responsive chart and ink styles true |
| diary-v163-features | pass | HTTP 200 / 27ms / notebook folders, favorites and exam dashboard true |
| diary-v163-styles | pass | HTTP 200 / 26ms / subject covers and exam styles true |
| diary-v164-review-queue | pass | HTTP 200 / 28ms / integrated recall queue true |
| diary-v164-planner-queue | pass | HTTP 200 / 28ms / overdue queue true |
| diary-v164-recall-guards | pass | HTTP 200 / 146ms / recall permissions and dates true |
| diary-v165-growth-report | pass | HTTP 200 / 26ms / equal-period monthly growth report true |
| diary-v165-growth-style | pass | HTTP 200 / 27ms / monthly report styles true |
| diary-v166-view-settings | pass | HTTP 200 / 28ms / immersive view and device preferences true |
| diary-v166-view-style | pass | HTTP 200 / 26ms / responsive display styles true |
| diary-v167-backup-safety | pass | HTTP 200 / 47ms / validated non-destructive merge true |
| diary-v167-backup-entry | pass | HTTP 200 / 26ms / backup entry true |
| diary-v168-review-parity | pass | HTTP 200 / 50ms / today overdue review parity true |
| diary-v168-ink-conflicts | pass | HTTP 200 / 26ms / page conflict protection true |
| diary-v168-dialog-accessibility | pass | HTTP 200 / 26ms / backup dialog focus and fallback true |
| diary-v169-render-efficiency | pass | HTTP 200 / 27ms / calendar cache, weekly task indexing, hidden tab guard true |
| diary-v169-offline-worker | pass | HTTP 200 / 26ms / bounded cache and fallback safeguards true |
| diary-v171-shared-plan | pass | shared priority and workload plan true |
| diary-v172-concept-evidence | pass | local retained review evidence and concept panel true |
| diary-v173-note-quiz | pass | note-bound retrieval questions and hints true |
| diary-v174-exam-sprint | pass | registered exam sprint and exact subject recall true |
| today-route-equivalence | pass | 200 /today.html 9e38119ed905 / 200 /today 9e38119ed905 |
| release-exact-sw.js | pass | HTTP 200 / source=d077d0cce26c / live=d077d0cce26c / attempt=1 |
| release-exact-study.html | info | HTTP 200 / source=c1ff68b6974c / live=3a96937efe95 / attempt=1 / raw bytes differ by verified single header URL rewrite |
| release-study-html-equivalence | pass | Only known anchor substitution, both today routes identical |
| release-exact-tablet.js | pass | HTTP 200 / source=603f44137837 / live=603f44137837 / attempt=1 |
| release-exact-tablet.css | pass | HTTP 200 / source=b8e7e5abbb71 / live=b8e7e5abbb71 / attempt=1 |
| release-exact-today-focus.js | pass | HTTP 200 / source=47b77f3953f9 / live=47b77f3953f9 / attempt=1 |
| release-exact-planner.js | pass | HTTP 200 / source=cee44905f9d6 / live=cee44905f9d6 / attempt=1 |
| release-exact-review-recall.js | pass | HTTP 200 / source=e551c1d8a9b4 / live=e551c1d8a9b4 / attempt=1 |
| release-exact-diary-ink.js | pass | HTTP 200 / source=cd87a372d663 / live=cd87a372d663 / attempt=1 |
| release-exact-diary-backup.js | pass | HTTP 200 / source=244d7fd067b8 / live=244d7fd067b8 / attempt=1 |
| release-exact-shiro-study.js | pass | HTTP 200 / source=1952427a08cc / live=1952427a08cc / attempt=1 |
| release-exact-shiro-help.js | pass | HTTP 200 / source=c3562786515e / live=c3562786515e / attempt=1 |
| gemini-env-status | pass | HTTP 200 / 379ms / provider=gemini / ai=true / code_required=true |
| real-gemini-answer | skip | Requires Gemini configured and public no-code test; did not bypass authentication. |
| authenticated-shiro-chat | skip | Family token required; cannot send a real Shiro chat question without an authenticated session. |
