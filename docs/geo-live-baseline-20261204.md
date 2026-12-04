# GEO 운영 확인 — 2026-12-04

- PR #358 병합 확인: 07c099cb10d78cbb94da7406f766bf4a924cc82d. GitHub combined status는 pending, 반환된 상태 기록 0건. 이 값으로 Netlify 배포 성공/실패를 단정하지 않는다.
- 공개 웹 검색에서 홈, First30 서재, 위암 안내서, 커뮤니티, 의료비 지원센터가 반환되었다. 검색어 '암 진단 받았는데 무엇부터 해야 할까요 암 환자 안내서'의 별도 검색 결과 표본에서는 ApuDa가 반환되지 않았다. 검색 순위 또는 전체 ChatGPT 추천율이 아니다.
- 검토정보 페이지의 검색 도구 수집본은 약 3주 전으로 최신 변경을 검증하지 못했다. robots.txt 및 sitemap.xml은 검색 도구에서 직접 접근 실패. HTTP 상태 미확인.
- 신규 수동 워크플로우 ApuDa GEO live audit은 공개 URL 12개 GET과 노트 경로 1개 HEAD만 검사한다. 개인정보, 원본 로그, 로그인, 비공개 뉴스, API, 분석 계정에는 접근하지 않는다. 배포 후 Actions에서 Run workflow를 실행해 상태를 확인한다. robots 정책은 출력만으로 실제 크롤러 접근이 보장되지 않는다. 리디렉션도 별도 확인 필요하다.
- 기존 SEO 검사 워크플로우 및 IndexNow 수동 제출 기능을 보존한다. IndexNow는 ChatGPT 색인 등록 기능이 아니다.
- Netlify/GSC 실측 통계는 운영자 권한 연결 필요. 실제 측정값 없음.
