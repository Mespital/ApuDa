import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

// Use only disposable in-memory storage and synthetic records.
const source = readFileSync(new URL('../../public-site/note/note-storage.js', import.meta.url), 'utf8');
const browser = { crypto: webcrypto };
runInNewContext(source, { window: browser, TextEncoder }, { filename:'note-storage.js', timeout:1000 });
const api = browser.ApuDaNoteStorage;
const key = 'fixture-note';
const backKey = api.recoveryKey(key);
const entry = label => ({ profile: {}, logs: [], questions: [{ id: label, question: label }] });
const original = JSON.stringify(entry('가상 기존 질문'), null, 2);
const incoming = entry('가상 백업 질문');
const restored = JSON.stringify(incoming);

function memory(initial = original) {
  const contents = new Map(initial === null ? [] : [[key, initial]]);
  return {
    getItem: k => contents.get(k) ?? null,
    setItem: (k, value) => contents.set(k, String(value)),
    removeItem: k => contents.delete(k),
  };
}

test('current backup round-trips and does not alias the original object', () => {
  const fixture = entry('가상 질문');
  const envelope = api.envelope(fixture);
  const copy = api.unpack(JSON.stringify(envelope));
  fixture.questions[0].question = '가상 수정';
  assert.equal(envelope.state.questions[0].question, '가상 질문');
  assert.equal(copy.questions[0].question, '가상 질문');
});

test('supported legacy Drive backup remains readable', () => {
  assert.equal(api.unpack({ appVersion:'3.0', schemaVersion:1, state:incoming }).questions[0].question, incoming.questions[0].question);
});

test('malformed JSON and unsupported format are not accepted', () => {
  assert.throws(() => api.unpack('{oops'));
  assert.throws(() => api.unpack({ format:'apuda.note.backup', schemaVersion:999, state:incoming }), /unsupported-backup-version/);
});

test('invalid record dates cannot replace the current note', async () => {
  const storage = memory();
  await assert.rejects(api.replace(storage, key, { ...incoming, logs:[{date:'2026-02-30'}] }), /invalid-backup/);
  assert.equal(storage.getItem(key), original);
  assert.equal(storage.getItem(backKey), null);
});

test('restore writes verified checkpoint; one recovery restores the exact old bytes', async () => {
  const storage = memory();
  await api.replace(storage, key, incoming, 'file');
  assert.equal(storage.getItem(key), restored);
  assert.equal(api.checkpoint(storage,key).before, original);
  await api.recover(storage,key);
  assert.equal(storage.getItem(key), original);
  assert.equal(storage.getItem(backKey), null);
  await assert.rejects(api.recover(storage,key), /no-checkpoint/);
});

test('restore into an empty browser can be undone to empty', async () => {
  const storage = memory(null);
  await api.replace(storage,key,incoming,'file');
  assert.equal(storage.getItem(key), restored);
  await api.recover(storage,key);
  assert.equal(storage.getItem(key), null);
  assert.equal(storage.getItem(backKey), null);
});

test('checkpoint quota error aborts before overwriting', async () => {
  const storage = memory(), write = storage.setItem;
  storage.setItem = (k,v) => {
    if(k===backKey) throw new DOMException('fixture quota reached','QuotaExceededError');
    write(k,v);
  };
  await assert.rejects(api.replace(storage,key,incoming), {name:'QuotaExceededError'});
  assert.equal(storage.getItem(key), original);
});

test('silently missing checkpoint aborts before overwriting', async () => {
  const storage = memory(), write = storage.setItem;
  storage.setItem = (k,v) => {if(k!==backKey)write(k,v);};
  await assert.rejects(api.replace(storage,key,incoming), /checkpoint-not-saved/);
  assert.equal(storage.getItem(key), original);
});

test('a failed current-note write keeps the original and its checkpoint', async () => {
  const storage = memory(), write = storage.setItem;
  storage.setItem = (k,v) => {
    if(k===key) throw new DOMException('fixture write failed','QuotaExceededError');
    write(k,v);
  };
  await assert.rejects(api.replace(storage,key,incoming), {name:'QuotaExceededError'});
  assert.equal(storage.getItem(key), original);
  assert.equal(api.checkpoint(storage,key).before, original);
});

test('another tab writing during restore is not overwritten', async () => {
  const storage = memory(), newer = JSON.stringify(entry('가상 다른 창의 새 질문'));
  const attempt = api.replace(storage,key,incoming);
  storage.setItem(key,newer);
  await assert.rejects(attempt, /records-changed/);
  assert.equal(storage.getItem(key), newer);
  assert.equal(storage.getItem(backKey), null);
});

test('recovery cannot overwrite a question saved after restore', async () => {
  const storage = memory(), newer = JSON.stringify(entry('가상 복원 후 작성한 질문'));
  await api.replace(storage,key,incoming);
  const checkpoint = storage.getItem(backKey);
  storage.setItem(key,newer);
  await assert.rejects(api.recover(storage,key), /records-changed/);
  assert.equal(storage.getItem(key), newer);
  assert.equal(storage.getItem(backKey), checkpoint);
});
