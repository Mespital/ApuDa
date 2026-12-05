import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createContext, runInContext } from 'node:vm';

// These are synthetic regression fixtures for existing ApuDa behavior, not clinical validation.
// No network, browser, data store, external packages or real health information are involved.
const root = new URL('../../public-site/note/', import.meta.url);
const safety = readFileSync(new URL('note-safety.js', root), 'utf8');
const app = readFileSync(new URL('note-app.js', root), 'utf8');
const html = readFileSync(new URL('index.html', root), 'utf8');

// Exercise the real alert-priority wrapper around the parser without bootstrapping the UI.
// If the wrapper moves, update this narrow boundary rather than copying alert logic into tests.
const wrapper = app.match(/^function interpret\(raw\)\{\n[\s\S]*?^\}\r?$/m)?.[0];
assert.ok(wrapper, 'Cannot find the patient note interpretation wrapper');
const today = '2026-12-05';
const yesterday = '2026-12-04';

function evaluate(input, hasCrisisCard = false) {
  const context = createContext({
    window: {},
    state: { logs: [] },
    today: () => today,
    parseDate: text => /어제/.test(text) ? { date: yesterday } : null,
    inNadir: () => false,
    uid: () => 'fixture',
    fmt: date => date,
    interpretCore: () => ({
      notes: [], saved: [], alerts: [],
      cards: [{ kind: hasCrisisCard ? 'crisis' : 'fallback' }],
    }),
  });
  runInContext(safety, context, { filename: 'note-safety.js', timeout: 1000 });
  context.SAFETY = context.window.ApuDaNoteSafety;
  context.input = input;
  const out = runInContext(wrapper + '\ninterpret(input);', context, { filename: 'note-app-interpret.js', timeout: 1000 });
  return {
    alerts: Array.from(out.alerts),
    cards: Array.from(out.cards, card => card.kind),
    dates: Array.from(context.state.logs, log => log.date),
  };
}

const cases = [
  { input: '체온 38.0℃', alerts: ['fever'], dates: [today], noFallback: true },
  { input: '항암은 어제 했고 체온 38.2℃', alerts: ['fever'], dates: [today], noFallback: true },
  { input: '항암은 어제 했고 지금 체온 38.2℃', alerts: ['fever'], dates: [today], noFallback: true },
  { input: '어제 항암했고 체온이 38.2℃였어요', alerts: [], dates: [yesterday] },
  { input: '체온 37.8℃', alerts: ['lowfever'], dates: [today] },
  { input: '37.8℃, 오한이 심해요', alerts: ['severeChill'], dates: [today], noFallback: true },
  { input: '어제 검사했고 숨이 많이 차요', alerts: [], emergency: true },
  { input: '어제 검사했고 지금 숨이 많이 차요', alerts: [], emergency: true },
  { input: '멈추지 않는 출혈이에요', alerts: [], emergency: true },
  { input: '피가 안 멈춰요', alerts: [], emergency: true },
  { input: '멈추지 않는 출혈은 없어요', alerts: [] },
  { input: '멈추지 않는 출혈이 있으면 어디에 전화하나요?', alerts: [] },
  { input: '어제 숨이 많이 찼지만 지금은 호흡곤란 없어요', alerts: [] },
  { input: '38도라면 어떻게 하나요?', alerts: [] },
];

for (const { input, alerts, dates = [], emergency = false, noFallback = false } of cases) {
  test('synthetic note input: ' + input, () => {
    const actual = evaluate(input);
    assert.deepEqual(actual.alerts, alerts, 'only the appropriate-priority alert should remain');
    assert.deepEqual(actual.dates, dates, 'past treatment dates must not be assigned to current symptoms');
    assert.equal(actual.cards.includes('emergency'), emergency);
    if (noFallback || emergency) assert.equal(actual.cards.includes('fallback'), false);
  });
}

test('the existing crisis card is not replaced by a fever card', () => {
  assert.deepEqual(evaluate('체온 38.2℃', true), { alerts: [], cards: ['crisis'], dates: [] });
});

test('the note chat has a direct 119 link even before an input is entered', () => {
  const todayView = html.split('id="v-today"')[1]?.split('</section>')[0];
  assert.match(todayView ?? '', /class="note-chat-privacy"[\s\S]*?href="tel:119"/);
});
