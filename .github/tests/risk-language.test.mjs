import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const code = readFileSync(new URL('../../public-site/assets/apuda-risk-lang.js', import.meta.url), 'utf8');

// Runs the /risk bridge against a minimal stand-in for the checker page and
// reports how often it closed the startup language prompt.
function run({ saved = null, rendered = 'ko', languages = ['ko-KR'], path = '/risk/', hasCloser = true } = {}) {
  let closed = 0;
  const dialog = { classList: { contains: () => false } };
  const change = { addEventListener() {}, removeEventListener() {} };
  const context = {
    location: { pathname: path, search: '' },
    navigator: { languages, language: languages[0] },
    document: {
      readyState: 'complete',
      documentElement: { lang: rendered },
      getElementById: (id) => ({ 'language-overlay': dialog, 'lang-current': change })[id] || null,
      querySelector: () => null,
      addEventListener() {}
    },
    SAFE_STORE: { get: (key) => key === 'apudaCancerCheckerLang' ? saved : null },
    MutationObserver: class { observe() {} disconnect() {} },
    URLSearchParams,
    setTimeout: () => 0
  };
  if (hasCloser) context.closeLanguagePopup = () => { closed++; };
  runInNewContext(code, context);
  return closed;
}

test('a Korean-first browser on its first visit skips the prompt without saving anything', () => {
  assert.equal(run({ languages: ['ko-KR', 'en-US'] }), 1);
  assert.equal(run({ languages: ['ko'] }), 1);
});

test('other first visits still see the language prompt', () => {
  assert.equal(run({ languages: ['en-US', 'ko-KR'] }), 0);
  assert.equal(run({ languages: ['ja-JP'] }), 0);
  assert.equal(run({ languages: [''] }), 0);
  // Korean browser, but the checker did not render Korean: leave the choice to the person.
  assert.equal(run({ languages: ['ko-KR'], rendered: 'en' }), 0);
});

test('a saved choice keeps winning over the browser language', () => {
  assert.equal(run({ saved: 'en', rendered: 'en', languages: ['ko-KR'] }), 1);
  assert.equal(run({ saved: 'ja', rendered: 'ja', languages: ['en-US'] }), 1);
  // Saved English but the page still shows Korean: do not hide the prompt.
  assert.equal(run({ saved: 'en', rendered: 'ko', languages: ['ko-KR'] }), 0);
});

test('nothing runs outside /risk/ or when the checker has no close function', () => {
  assert.equal(run({ path: '/risk/check/' }), 0);
  assert.equal(run({ hasCloser: false }), 0);
});
