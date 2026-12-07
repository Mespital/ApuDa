// Candidate-only generator. Never writes public-site or deploys.
import {readFile,mkdir,writeFile,readdir} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=p=>readFile(join(root,p),'utf8');
const blob=s=>createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const paths={catalog:'public-site/assets/apuda-cancer-videos.js',dialog:'public-site/assets/apuda-video-dialog.js',guides:'public-site/assets/apuda-first30-catalog.js',evidence:'tools/apuda-growth/youtube-catalog-reconciliation-20261207.json'};
const expected={catalog:'810707ee12a3661ce96268f969e394ebc40aefd8',dialog:'0dee9fdc86cd33cb3039ba8186bbe6d2af2ae620',guides:'daa2e7a420b778bda8f4f5b2929b5394f132b7d8'};
const input=Object.fromEntries(await Promise.all(Object.entries(paths).map(async ([k,p])=>[k,await read(p)])));
for(const k of Object.keys(expected))assert.equal(blob(input[k]),expected[k],k+' changed; regenerate against latest source');
const evidence=JSON.parse(input.evidence);
assert.equal(evidence.catalog.blob,expected.catalog);
const context={window:{addEventListener(){}},document:{addEventListener(){}}};
const load=(s,c)=>vm.runInNewContext(s,c,{timeout:1000});
load(input.catalog,context);load(input.dialog,context);load(input.guides,context);
const old=context.window.ApuDaCancerVideos.catalog;
const oldNames=context.window.ApuDaVideoDialog.names;
const oldIds=new Set(Object.values(old).flat().map(v=>v.id));
assert.equal(oldIds.size,118);
const cml=evidence.candidates.filter(v=>v.explicitTitleGroups.length===1&&v.explicitTitleGroups[0]==='cml');
const ep=v=>Number(v.title.match(/^EP\s*(\d+)/i)?.[1]??0);
assert.deepEqual(cml.map(ep).sort((a,b)=>a-b),Array.from({length:11},(_,i)=>i));
const selected=[...cml,...evidence.candidates.filter(v=>v.id==='QeLf-36LHaA')];
assert.equal(selected.length,12);
assert.equal(new Set(selected.map(v=>v.id)).size,12);
for(const v of selected){assert.match(v.id,/^[A-Za-z0-9_-]{11}$/);assert.equal(v.url,'https://www.youtube.com/watch?v='+v.id);assert.ok(!oldIds.has(v.id));}
const row=(name,v,short)=>({name,id:v.id,...(short?{short:true}:{}),externalOnly:true});
const cmlRows=cml.sort((a,b)=>ep(a)-ep(b)).map(v=>row(ep(v)?'만성골수성백혈병(CML) '+String(ep(v)).padStart(2,'0')+'편':'만성골수성백혈병(CML) 치료의 결정',v,!!ep(v)));
const hl=selected.find(v=>v.id==='QeLf-36LHaA');
assert.deepEqual(hl.explicitTitleGroups,['hodgkin']);
const hlRows=[row('호지킨림프종(HL) 01편',hl,true)];
const replaceOnce=(s,find,repl)=>{assert.equal(s.split(find).length,2,'ambiguous patch anchor');return s.replace(find,repl);};
const line=v=>'      '+JSON.stringify(v);
let catalog=input.catalog;
const group=(slug,list)=>'    '+slug+': [\n'+list.map(line).join(',\n')+'\n    ]';
catalog=replaceOnce(catalog,'\n  };\n  Object.keys(catalog)',',\n'+group('cml',cmlRows)+',\n'+group('hodgkin',hlRows)+'\n  };\n  Object.keys(catalog)');
const dialog=replaceOnce(input.dialog,"all:'급성림프모구백혈병(ALL)'};","all:'급성림프모구백혈병(ALL)',cml:'만성골수성백혈병(CML)',hodgkin:'호지킨림프종(HL)'};");
const next={window:{addEventListener(){}},document:{addEventListener(){}}};
load(catalog,next);load(dialog,next);load(input.guides,next);
const api=next.window.ApuDaCancerVideos, names=next.window.ApuDaVideoDialog.names;
const newIds=Object.values(api.catalog).flat().map(v=>v.id);
assert.equal(newIds.length,130);assert.equal(new Set(newIds).size,130);
for(const [slug,list] of Object.entries(old))assert.equal(JSON.stringify(api.catalog[slug].filter(v=>oldIds.has(v.id))),JSON.stringify(list),'legacy data changed: '+slug);
for(const [slug,name] of Object.entries(oldNames))assert.equal(names[slug],name);
assert.equal(api.items('cml').length,11);assert.equal(api.items('cml')[0].id,'PCScJoH06H4');
assert.equal(api.items('hodgkin')[0].id,'QeLf-36LHaA');
assert.ok(!newIds.includes('nSybzEXOGl4'));
for(const slug of ['cml','hodgkin','sarcoma']){
  assert.ok(names[slug]);
  const guide=next.window.ApuDaFirst30Catalog.get(slug);
  assert.ok(guide?.hasFaq&&guide.faqCount===100);
  const faq=JSON.parse(await read('public-site/library/faq/data/'+slug+'.json'));
  assert.equal(faq.slug,slug);assert.equal(faq.items.length,100);
  for(const v of api.items(slug))assert.ok(api.html(slug).includes('cancer='+slug+'&amp;v='+v.id));
}
for(const v of selected){const match=Object.values(api.catalog).flat().find(x=>x.id===v.id);assert.ok(match?.externalOnly);}
// Prepare actual page-level changes in the external candidate directory only.
const pageChanges=new Map();
const targets=[{slug:'cml',vol:27,name:'만성골수성백혈병',faqBlob:'cd436e6feadff7bc335297155cc677809cb2fba2',bookBlob:'624f6cdd289615aaaca5a7436a25e3289ce01afe'},{slug:'hodgkin',vol:28,name:'호지킨림프종',faqBlob:'964719767d493f7dbc1fa118a7874a8296e3872e',bookBlob:'5e76784219b00d3dbc58c0a8c94ccd55e54df43e'}];
for(const t of targets){
 const faq='public-site/library/faq/'+t.slug+'/index.html';
 const book='public-site/library/first30/books/'+t.vol+'.html';
 const fa=await read(faq),bo=await read(book);
 assert.equal(blob(fa),t.faqBlob);assert.equal(blob(bo),t.bookBlob);
 const link='<a class="apuda-static-video-shortcut" href="/watch/?cancer='+t.slug+'">관련 ApuDa 교육 영상 보기</a>';
 const faqAnchor='<a href="/library/first30/books/'+t.vol+'">'+t.name+' 첫 30일 무료 안내서</a>';
 const bookAnchor='<a class="apuda-faq-shortcut" href="/library/faq/'+t.slug+'/">'+t.name+' FAQ 100문항 보기 →</a>';
 const faNew=replaceOnce(fa,faqAnchor,faqAnchor+' · '+link);
 const boNew=replaceOnce(bo,bookAnchor,bookAnchor+link);
 assert.equal(faNew.replace(' · '+link,''),fa);assert.equal(boNew.replace(link,''),bo);
 pageChanges.set(faq,{old:fa,next:faNew});pageChanges.set(book,{old:bo,next:boNew});
}
async function walk(dir){
 const result=[];
 for(const e of await readdir(join(root,dir),{withFileTypes:true})){
 const p=dir+'/'+e.name;
 if(e.isDirectory())result.push(...await walk(p));
 else if(e.isFile()&&e.name.endsWith('.html'))result.push(p);
 }
 return result;
}
const version='20261207-cml-hl-candidate';
for(const p of await walk('public-site')){
 const prior=pageChanges.get(p);const old=prior?.old??await read(p);
 const current=prior?.next??old;
 const patched=current.replace(/(src=["']\/assets\/apuda-(?:cancer-videos|video-dialog)\.js)(?:\?[^"']*)?(["'])/g,'$1?v='+version+'$2');
 if(patched!==current)pageChanges.set(p,{old,next:patched});
}
assert.ok(pageChanges.has('public-site/watch/index.html'));
const manifest=[...pageChanges].map(([path,{old,next}])=>({path,sourceBlob:blob(old),candidateBlob:blob(next)}));
const summary={status:'candidate_only_not_deployed',originalVideoCount:118,candidateVideoCount:130,added:12,originalGroups:Object.keys(old).length,candidateGroups:Object.keys(api.catalog).length,staticCrossLinks:4,pageChanges:manifest,sourceBlobs:expected,checks:['source blob identity','exact evidence IDs','episode order','no duplicate IDs','all prior catalog rows preserved','dialog names preserved','guide and FAQ records exist','generated watch links','external-only playback'],limitations:['Video content, privacy, duration, and live playback not independently verified; short flag follows EP title convention only','Sarcoma EP09 withheld because bone sarcoma and Ewing disease scope does not match soft tissue sarcoma FAQ','No live site edits; verify static HTML links and cache versioning in release batch','No vaccine mapping into cancer groups','Candidate files cannot be released without separate validation']};
const args=process.argv.slice(2);
if(args[0]==='--out-dir'&&args.length===2){const dir=resolve(args[1]);assert.ok(!dir.startsWith(resolve(root)),'output must be outside repository');await mkdir(dir,{recursive:true});await writeFile(join(dir,'apuda-cancer-videos.js'),catalog);await writeFile(join(dir,'apuda-video-dialog.js'),dialog);await writeFile(join(dir,'summary.json'),JSON.stringify(summary,null,2)+'\n');for(const [path,{next}] of pageChanges){const dest=join(dir,path);await mkdir(join(dest,'..'),{recursive:true});await writeFile(dest,next);}}else assert.deepEqual(args,['--self-test']);
console.log(JSON.stringify(summary,null,2));
