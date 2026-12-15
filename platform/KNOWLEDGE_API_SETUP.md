# My ApuDa knowledge search proxy

## Route

POST /api/ai/knowledge/search

The route is a server-side proxy to the ApuDa AI Input Service endpoint
POST /api/v1/knowledge/search. It never sends the server API key or owner HMAC
secret to the browser.

## Request body

~~~json
{
  "profileId": "the active My ApuDa profile UUID",
  "query": "사용자가 입력한 검색어",
  "cancerSlug": "breast",
  "limit": 5
}
~~~

cancerSlug is optional. limit is 1–10 and defaults to 5.

## Authorization and consent

1. Verify the Supabase Auth session with auth.getUser().
2. Resolve profileId through the user's RLS-protected profiles table.
3. Require the latest ai_assisted_processing consent for that profile.
4. Derive the existing HMAC owner token server-side and forward it with the
   server-only APUDA_AI_API_KEY.
5. Pass only the query, cancer slug and result limit to the ApuDa AI service.
6. Return the upstream status and result with Cache-Control: no-store.

The route does not write to profiles, consents, medical records or calendars.
It does not call a third-party LLM and does not persist the search query.

## Dependency and current expected result

This route depends on the RC8 ApuDa AI Service API being merged and deployed,
with both the FAQ JSON directory and human review registry mounted read-only.

The current content audit found 3,000 FAQ items and zero clinically approved
items. Until the human review registry and each FAQ's clinical approval are
updated by authorized reviewers, the expected response is:

~~~json
{
  "status": "no_approved_content",
  "results": []
}
~~~

Do not enable a patient-facing search UI or claim that medical answers are
available until actual expert review and the service runtime check are complete.
