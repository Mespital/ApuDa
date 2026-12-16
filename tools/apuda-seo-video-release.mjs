// Prepare a reproducible release patch in CI only; never commit or deploy.
import {readFile,writeFile,readdir,mkdir} from 'node:fs/promises';
import {join,resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const root=fileURLToPath(new URL('../',import.meta.url));
assert.equal(process.env.GITHUB_ACTIONS,'true','Run in disposable CI checkout only');
const dir=resolve(process.argv[2]??'');
assert.ok(dir.startsWith(resolve(process.env.RUNNER_TEMP)+ '/'),'Expected runner temp candidate directory');
const read=p=>readFile(join(root,p),'utf8');
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',timeout:120000,maxBuffer:32*1024*1024});
assert.equal(git('status','--porcelain'),'','CI checkout must be clean');
const edits=new Map();
const replace=(s,a,b)=>{assert.equal(s.split(a).length,2,'Non-unique patch anchor: '+a.slice(0,80));return s.replace(a,b);};
const candidate=JSON.parse(await readFile(join(dir,'summary.json'),'utf8'));
const gate=JSON.parse(await readFile(join(dirname(dir),'video-live-gate.json'),'utf8'));
assert.equal(candidate.originalVideoCount,118);
assert.equal(candidate.candidateVideoCount,130);
assert.equal(candidate.added,12);
assert.equal(candidate.candidateGroups,23);
assert.equal(gate.metadataPassed,12,'All twelve video metadata checks required');
assert.equal(gate.resourcePassed,4,'All four resource checks required');
assert.equal(gate.results.length,12);
assert.ok(gate.results.every(x=>x.status==='metadata_pass'));
assert.ok(gate.resources.every(x=>x.status==='pass'));
assert.ok(gate.held.some(x=>x.id==='nSybzEXOGl4'));
let catalog=await readFile(join(dir,'apuda-cancer-videos.js'),'utf8');
let dialog=await readFile(join(dir,'apuda-video-dialog.js'),'utf8');
// Show an HL episode even when no compilation exists.
catalog=replace(catalog,"links(full)+(short.length?'<details class=\"apuda-video-episodes\"><summary>짧은 영상 '+short.length+'편 보기</summary>'+links(short)+'</details>':'')","links(full)+(short.length?(full.length?'<details class=\"apuda-video-episodes\"><summary>짧은 영상 '+short.length+'편 보기</summary>'+links(short)+'</details>':links(short)):'')");
dialog=replace(dialog,"intro.appendChild(el('p','avd-muted','자막이 제공되는 영상은 CC 버튼에서 한국어 자막을 선택할 수 있어요. 아래 FAQ는 같은 암종의 글 자료이며 영상의 대본은 아니에요.'));","intro.appendChild(el('p','avd-muted','자막이 제공되는 영상은 CC 버튼에서 한국어 자막을 선택할 수 있어요. 아래 FAQ는 관련 글 자료이며 영상의 대본은 아니에요.'));");
edits.set('public-site/assets/apuda-cancer-videos.js',catalog);
edits.set('public-site/assets/apuda-video-dialog.js',dialog);
const oldContext={window:{}};vm.runInNewContext(await read('public-site/assets/apuda-cancer-videos.js'),oldContext);
const context={window:{addEventListener(){}},document:{addEventListener(){}}};vm.runInNewContext(catalog,context);vm.runInNewContext(dialog,context);
const old=oldContext.window.ApuDaCancerVideos.catalog,api=context.window.ApuDaCancerVideos;
const ids=Object.values(api.catalog).flat().map(v=>v.id);assert.equal(ids.length,130);assert.equal(new Set(ids).size,130);
assert.ok(!ids.includes('nSybzEXOGl4'),'Held bone sarcoma video must not be released');
const oldIds=new Set(Object.values(old).flat().map(v=>v.id));
assert.deepEqual(ids.filter(id=>!oldIds.has(id)).sort(),gate.results.map(v=>v.id).sort());
assert.equal(api.items('cml').length,11);assert.equal(api.items('hodgkin').length,1);
for(const [slug,list] of Object.entries(old)){const legacy=new Set(list.map(v=>v.id));assert.equal(JSON.stringify(api.catalog[slug].filter(v=>legacy.has(v.id))),JSON.stringify(list));}
assert.ok(api.html('hodgkin').includes('QeLf-36LHaA'));assert.ok(!api.html('hodgkin').includes('<details'));
assert.ok(context.window.ApuDaVideoDialog.names.cml&&context.window.ApuDaVideoDialog.names.hodgkin);
const sitemap=await read('public-site/sitemap.xml');
const faqPaths=[...sitemap.matchAll(/<loc>https:\/\/apuda\.app(\/library\/faq\/(?:cml|hodgkin)\/(?:[a-z0-9-]+\/)?)<\/loc>/g)].map(m=>'public-site'+m[1]+'index.html');
assert.ok(faqPaths.length>=4);assert.equal(new Set(faqPaths).size,faqPaths.length);
for(const file of faqPaths){
 const slug=file.includes('/cml/')?'cml':'hodgkin',vol=slug==='cml'?'27':'28';
 const original=await read(file);
 assert.ok(!original.includes('class="apuda-static-video-shortcut"'));
 const pattern=new RegExp('(<a href="/library/first30/books/'+vol+'">[^<]+첫 30일 무료 안내서</a>)');
 const match=original.match(pattern);assert.ok(match,file+' missing guide anchor');
 const shortcut=' · <a class="apuda-static-video-shortcut" href="/watch/?cancer='+slug+'">관련 ApuDa 교육 영상 보기</a>';
 const next=replace(original,match[0],match[0]+shortcut);
 assert.equal(next.replace(shortcut,''),original);
 edits.set(file,next);
}
// Carry the two book links through release, verifying both source and candidate blobs.
const blob=s=>createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
for(const [slug,vol] of [['cml',27],['hodgkin',28]]){
 const file='public-site/library/first30/books/'+vol+'.html';
 const m=candidate.pageChanges.find(x=>x.path===file);
 assert.ok(m,'Missing candidate book cross-link');
 const original=await read(file),next=await readFile(join(dir,file),'utf8');
 assert.equal(blob(original),m.sourceBlob);assert.equal(blob(next),m.candidateBlob);
 assert.ok(next.includes('href="/watch/?cancer='+slug+'"'));
 edits.set(file,next);
}
// Bump all actual HTML script references, without changing unrelated content.
const files=git('ls-files','-z','public-site').split('\0').filter(f=>f.endsWith('.html'));
let cacheFiles=0;
for(const file of files){
 const original=edits.get(file)??await read(file);
 const changed=original.replace(/(\/assets\/apuda-(?:cancer-videos|video-dialog)\.js)\?v=[^"'\s<>&]+/g,'$1?v=20261207-video130');
 if(changed!==original){edits.set(file,changed);cacheFiles++;}
}
assert.ok(cacheFiles>=3,'Missing expected script references');
const patchDir=join(dir,'release-files');await mkdir(patchDir,{recursive:true});
const manifest=[];
for(const [file,next] of edits){
 const original=await read(file);
 assert.notEqual(original,next);
 const sha=s=>createHash('sha256').update(s).digest('hex');
 manifest.push({path:file,beforeSha256:sha(original),afterSha256:sha(next)});
 const out=join(patchDir,file);await mkdir(dirname(out),{recursive:true});await writeFile(out,next);
}
let verification='not_run';
try{
 for(const [file,next] of edits)await writeFile(join(root,file),next);
 git('diff','--check');
 const changed=git('diff','--name-only').trim().split('\n').sort();
 assert.deepEqual(changed,[...edits.keys()].sort());
 const output=execFileSync(process.execPath,['public-site/scripts/check-seo.mjs'],{cwd:root,encoding:'utf8',timeout:120000,maxBuffer:8*1024*1024});
 console.log(output);verification='pass';
 await writeFile(join(dir,'release.patch'),git('diff','--binary'));
}finally{
 git('restore','--',...edits.keys());
 assert.equal(git('status','--porcelain'),'','CI worktree not restored');
}
const summary={status:'release_patch_verified_not_deployed',verification,videos:ids.length,groups:Object.keys(api.catalog).length,staticFaqPages:faqPaths.length,staticBookPages:2,metadataPassed:gate.metadataPassed,resourcePassed:gate.resourcePassed,cacheFiles,changedFiles:manifest.length,manifest,limitations:['No public deployment; verify current base before applying patch','YouTube live playback, video duration and clinical content not independently verified','External-only new videos; bone/Ewing video explicitly withheld due to resource scope mismatch','Legacy full generation drift remains a separate check; no blanket regeneration performed']};
await writeFile(join(dir,'release-summary.json'),JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify({...summary,manifest:undefined},null,2));
