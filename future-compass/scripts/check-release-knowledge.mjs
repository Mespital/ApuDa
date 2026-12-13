import fs from 'node:fs';
import assert from 'node:assert/strict';
const src=name=>JSON.parse(fs.readFileSync(new URL('../dist/'+name,import.meta.url),'utf8'));
function verifyKnowledge(kb,learn){
  assert.ok(kb&&typeof kb.updated==='string');
  assert.ok(Array.isArray(kb.chunks)&&kb.chunks.length>0);
  assert.equal(kb.count,kb.chunks.length);
  assert.ok(kb.chunks.every(c=>c&&['title','text','src'].every(k=>typeof c[k]==='string')));
  assert.ok(learn&&typeof learn.updated==='string');
  assert.ok(Array.isArray(learn.concepts)&&learn.concepts.length>0);
  assert.equal(learn.total,learn.concepts.length);
  assert.ok(learn.concepts.every(c=>c&&['title','subject','text'].every(k=>typeof c[k]==='string')));
  return {chunks:kb.chunks.length,concepts:learn.concepts.length};
}
const data=verifyKnowledge(src('shiro-kb.json'),src('shiro-learn.json'));
console.log('PASS V249 knowledge data contracts '+JSON.stringify(data));
