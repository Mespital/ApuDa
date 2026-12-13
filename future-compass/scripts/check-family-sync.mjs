// 가족 동기화: 두 기기가 동시에(오프라인 포함) 고쳐도 서로 지우지 않는지 확인
import vm from 'node:vm'; import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const fsrc = fs.readFileSync(path.join(root, 'netlify/functions/family.mjs'),'utf8');
const KEYS = new Function('return ' + fsrc.match(/export const KEYS = (\[[\s\S]*?\]);/)[1])(), MAX_VALUE = 400000;
assert.ok(KEYS.includes('fc_academy_occurrences_v1'));
const mergeData = new Function('KEYS','MAX_VALUE', fsrc.slice(fsrc.indexOf('export function mergeData')).split('\nconst size')[0].replace('export ','') + '; return mergeData;')(KEYS, MAX_VALUE);
const src = fs.readFileSync(path.join(root, 'dist/family-sync.js'),'utf8');
let server = {}, online = true, clock = 1000;
function mkDevice(id) {
  const store = new Map([['fc-device-id', id], ['fc-family-v1', JSON.stringify({ token: 'x'.repeat(48) })]]);
  const ls = { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
  const win = { localStorage: ls, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    document: { documentElement: { classList: { contains: () => true } }, addEventListener() {}, createElement: () => ({ setAttribute() {}, appendChild() {}, remove() {} }), body: { appendChild() {} }, visibilityState: 'visible' },
    addEventListener() {}, setInterval() {}, setTimeout() {}, location: { reload() {} }, Date: { now: () => clock }, JSON, Math, Promise, Object, Array, String, Number,
    fetch: async (u, o) => { if (!online) throw new Error('off'); const b = JSON.parse(o.body); clock += 10;
      let r; if (b.action === 'push') { const m = mergeData(server, b.changes, clock); server = m.data; r = { applied: m.applied, conflicts: m.conflicts, ts: m.ts }; } else r = { data: server };
      return { ok: true, status: 200, json: async () => r }; } };
  win.window = win; vm.createContext(win);
  vm.runInContext('var localStorage=window.localStorage,sessionStorage=window.sessionStorage,document=window.document,fetch=window.fetch,location=window.location;' + src.replace('(window);', '(window);').replace(/Date\.now\(\)/g, 'window.Date.now()'), win);
  return { ls, FS: win.FamilySync };
}
const K = 'compass-study-v1';
const A = mkDevice('kidAAAAA'), B = mkDevice('momBBBBB');
A.ls.setItem(K, JSON.stringify({ tasks: [{ id: 't1', title: 'a' }] })); clock += 100; await A.FS.pushNow();
await B.FS.pullNow(); assert.equal(B.ls.getItem(K), A.ls.getItem(K));
// both edit offline
online = false;
A.ls.setItem(K, JSON.stringify({ tasks: [{ id: 't1', title: 'a', done: true }, { id: 't2', title: 'kid new' }] })); clock += 100; await A.FS.pushNow().catch(()=>{});
B.ls.setItem(K, JSON.stringify({ tasks: [{ id: 't1', title: 'a' }, { id: 't3', title: 'mom new' }] }));
online = true; clock += 100;
await B.FS.pushNow();
await A.FS.pushNow(); assert.deepEqual(JSON.parse(server[K].v).tasks.map(t => t.id), ['t1', 't2', 't3']); assert.equal(JSON.parse(server[K].v).tasks[0].done, true);
await B.FS.pullNow(); assert.equal(B.ls.getItem(K), server[K].v);
// pull-first case: A edits while offline, B pushes, A pulls before pushing
online=false; A.ls.setItem(K, JSON.stringify({ ...JSON.parse(A.ls.getItem(K)), tasks: [...JSON.parse(A.ls.getItem(K)).tasks, { id: 't4', title: 'kid2' }] })); await A.FS.pushNow().catch(()=>{}); online=true;
B.ls.setItem(K, JSON.stringify({ ...JSON.parse(B.ls.getItem(K)), tasks: [...JSON.parse(B.ls.getItem(K)).tasks, { id: 't5', title: 'mom2' }] })); clock+=50; await B.FS.pushNow();
await A.FS.pullNow(); await A.FS.pushNow(); await B.FS.pullNow();
for (const v of [A.ls.getItem(K), B.ls.getItem(K), server[K].v]) assert.equal(JSON.parse(v).tasks.map(t => t.id).join(','), 't1,t2,t3,t4,t5');
// Dated academy changes made on different devices survive reconnects. For the
// same occurrence, the newest actual edit wins instead of a stale local copy.
const CK = 'fc_academy_occurrences_v1';
const first = { id: 'math@one@2026-10-15', academyId: 'math', scope: 'one', date: '2026-10-15', days: [], start: '18:00', end: '22:00', updatedAt: 10 };
A.ls.setItem(CK, JSON.stringify([first])); clock += 100; await A.FS.pushNow(); await B.FS.pullNow();
online = false;
A.ls.setItem(CK, JSON.stringify([{ ...first, start: '17:00', updatedAt: 20 }])); await A.FS.pushNow();
const second = { ...first, id: 'math@one@2026-10-22', date: '2026-10-22', start: '16:00', updatedAt: 25 };
B.ls.setItem(CK, JSON.stringify([{ ...first, start: '19:00', updatedAt: 30 }, second]));
online = true; clock += 100; await B.FS.pushNow(); await A.FS.pushNow(); await B.FS.pullNow();
for (const v of [A.ls.getItem(CK), B.ls.getItem(CK), server[CK].v]) {
  const records = JSON.parse(v); assert.equal(records.length, 2);
  assert.equal(records.find(x => x.id === first.id).start, '19:00');
  assert.equal(records.find(x => x.id === second.id).start, '16:00');
}
// Equal clocks resolve deterministically in either device order.
const merge = new Function(src.slice(src.indexOf('  function mergeOccurrences')).split('  function mergeJSON')[0] + '; return mergeOccurrences;')();
const left = [{ ...first, start: '16:00' }], right = [{ ...first, start: '19:00' }];
assert.deepEqual(merge(left, right), merge(right, left));
console.log('PASS: family sync merges offline tasks and dated academy changes; newest occurrence edits and equal-clock ties converge.');


// V253: simulated storage failure, stale response, and token replacement.
{
const values=new Map([['fc-device-id','qa-device'],['fc-family-v1',JSON.stringify({token:'qa-old'})]]);
let failedKey='',response=null,release=null,requests=0;
const disk={getItem:k=>values.get(k)??null,setItem(k,v){if(k===failedKey)throw Error('quota');values.set(k,String(v))},removeItem:k=>values.delete(k)};
const win={localStorage:disk,sessionStorage:{getItem:()=>null,setItem(){}},document:{documentElement:{classList:{contains:()=>true}},addEventListener(){},visibilityState:'visible'},addEventListener(){},setInterval(){},setTimeout(){},location:{reload(){}},Date,JSON,Math,Promise,Object,Array,String,Number,fetch:async(u,o)=>{requests++;return {ok:true,status:200,json:()=>release?new Promise(ok=>{const cb=release;release=null;cb(ok)}):Promise.resolve(response)}}};
win.window=win;vm.createContext(win);vm.runInContext(src,win);const f=win.FamilySync,k='compass-study-v1',meta='fc-family-meta-v1';
response={data:{[k]:{v:'{"tasks":[]}',t:10}}};failedKey=k;assert.equal(await f.pullNow(),0);assert.equal(disk.getItem(k),null);assert.equal(JSON.parse(disk.getItem(meta)||'{}')[k],undefined);
failedKey='';assert.equal(await f.pullNow(),1);assert.equal(JSON.parse(disk.getItem(meta))[k].st,10);
response={data:{[k]:{v:'{"tasks":[{"id":"old"}]}',t:9}}};assert.equal(await f.pullNow(),0);assert.equal(disk.getItem(k),'{"tasks":[]}');
let resolve;release=ok=>resolve=ok;const pending=f.pullNow();for(let i=0;i<10&&!resolve;i++)await Promise.resolve();assert.ok(resolve);disk.setItem('fc-family-v1',JSON.stringify({token:'qa-new'}));resolve({error:'rejoin'});assert.equal(await pending,0);assert.equal(JSON.parse(disk.getItem('fc-family-v1')).token,'qa-new');
disk.setItem(k,'{"tasks":[{"id":"new"}]}');failedKey=meta;const prior=requests;await f.pushNow();assert.equal(requests,prior);
console.log('PASS: V253 failed local write, stale pull, replaced token and metadata quota guards');
}
