# ApuDa GEO 성과 측정 운영 지침 (2026-12-03)

## 개인정보 보호 원칙
- 현재 공개 개인정보처리방침은 분석 추적 쿠키를 사용하지 않는다고 명시한다. 이 변경은 추적 코드, 쿠키, 외부 전송, 서버 설정을 설치하거나 변경하지 않는다.
- 기존 Netlify Web Analytics의 집계값을 우선 사용한다. 사용 가능 여부, 비용 및 권한을 운영자가 확인한다. 이용 조건 검토 없이 신규 유료 기능을 활성화하지 않는다.
- 공개 환자교육 페이지에 한정한다. 로그인, 환자 노트, 비공개 뉴스 등은 검색 노출 확대를 위해 접근 제한을 변경하지 않는다. 원본 접속 로그, IP, 검색어에 포함된 개인정보, 환자 기록은 공개 GitHub 또는 ChatGPT에 업로드하지 않는다. 실제 운영 데이터는 별도 승인된 비공개 저장소에 보관한다.

## 측정 절차
1. https://app.netlify.com/ 에서 apuda.app 프로젝트의 Analytics & metrics > Web analytics를 확인한다. 기존 활성화 여부를 확인하고 미활성화라면 비용 및 개인정보 처리 검토 후 운영자가 결정한다.
2. 동일 기간(한국시간 기준, 대시보드의 시간대 확인)의 HTML 페이지뷰와 Top sources에서 chatgpt.com, gemini.google.com, perplexity.ai 유입 집계값을 확인한다. UI에 수치가 없거나 상위 목록에 없으면 null로 기록한다. 상위 목록에 없다는 사실은 0을 뜻하지 않는다.
3. ChatGPT 검색 링크는 utm_source=chatgpt.com을 포함한다. 해당 쿼리 조건의 집계가 실제 제공될 때만 chatgpt_utm_pageviews에 기록한다. Referrer와 UTM은 중복될 수 있어 합산하지 않는다. Netlify Log Drains는 공식 문서상 Enterprise 기능이므로 별도 비용 및 개인정보 승인 없이는 설정하지 않는다.
4. https://search.google.com/search-console/ 에서 Google 웹 검색 클릭수·노출수, https://searchadvisor.naver.com/ 에서 네이버 검색 클릭수를 확인한다. 실제 표시되는 집계만 입력한다. 구글/네이버 수치를 ChatGPT 유입과 혼동하지 않는다.
5. docs/geo-aggregate-template.json을 비공개 로컬 경로에 복사하여 현재·이전 동일 길이 기간의 집계 숫자만 입력한다. source에는 동일 집계 방법과 시간대 버전을 사용한다. `node tools/geo-summary.mjs /private/path/aggregate.json`으로 증감률·페이지뷰 비중을 계산한다. null은 미확인, 0은 측정된 0이다. 전기 0 또는 누락 시 증가율은 계산하지 않는다.
6. 주 1회 브랜드 및 비브랜드 질의를 각각 독립 검색한다. 검색 도구, 질의, 날짜, 반환 URL과 인용 여부를 기록한다. 검색 결과 표본은 실제 전체 ChatGPT 추천률·검색 노출량이 아니다.

## 초기 확인 결과
2026-12-03 공개 웹 검색 결과에서 https://apuda.app/ , https://apuda.app/library/first30/ , https://apuda.app/community/ 링크가 반환되었다. 암환자 노트도 검색 결과에 나타났으나 운영 소스의 noindex 설정은 유지한다. 이번 다중 질의 결과는 질의별 순위나 인용률로 환산하지 않는다. 운영 robots.txt와 sitemap.xml은 사용한 웹 검색 도구에서 직접 열리지 않아 HTTP 상태와 실제 크롤링 여부 미확인이다. 운영 분석 계정의 실제 방문자 및 검색 클릭 수는 확보하지 못했다.

## 참고 문서
- OpenAI Publishers and Developers FAQ: https://help.openai.com/en/articles/12627856-publishers-and-developers-faq
- Netlify Web Analytics: https://docs.netlify.com/manage/monitoring/web-analytics/overview/
- Netlify 집계 방식: https://docs.netlify.com/manage/monitoring/web-analytics/how-web-analytics-works/
- Netlify Log Drains: https://docs.netlify.com/manage/monitoring/log-drains/

이 지침은 측정 준비 작업이며 실제 분석 서비스 활성화 또는 검색 노출 보장을 의미하지 않는다.
