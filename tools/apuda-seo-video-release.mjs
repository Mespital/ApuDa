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
let catalog=await readFile(join(dir,'apuda-cancer-videos.js'),'utf8');
let dialog=await readFile(join(dir,'apuda-video-dialog.js'),'utf8');
// Show an HL episode even when no compilation exists.
catalog=replace(catalog,"links(full)+(short.length?'<details class=\"apuda-video-episodes\"><summary>짧은 영상 '+short.length+'편 보기</summary>'+links(short)+'</details>':'')","links(full)+(short.length?(full.length?'<details class=\"apuda-video-episodes\"><summary>짧은 영상 '+short.length+'편 보기</summary>'+links(short)+'</details>':links(short)):'')");
dialog=replace(dialog,"session.status.textContent='이 영상은 YouTube에서 열 수 있어요. 같은 암종의 책자와 FAQ는 아래에서 읽을 수 있습니다.';","session.status.textContent=slug==='sarcoma'&&id==='nSybzEXOGl4'?'이 영상은 골육종·유잉육종 교육 영상입니다. 아래 글 자료는 연부조직육종 안내이며 동일 질환의 치료 지침이 아닙니다.':'이 영상은 YouTube에서 열 수 있어요. 같은 암종의 책자와 FAQ는 아래에서 읽을 수 있습니다.';");
dialog=replace(dialog,"session.readInstead.href='/library/faq/?cancer='+slug+'#faq-questions';","session.readInstead.href='/library/faq/?cancer='+slug+'#faq-questions';session.readInstead.textContent=slug==='sarcoma'&&id==='nSybzEXOGl4'?'관련 연부조직육종 FAQ 읽기':'같은 암종 FAQ 읽기';");
dialog=replace(dialog,"if(slug==='sarcoma')intro.appendChild(el('p','avd-muted','육종 영상과 함께 제공하는 책자와 FAQ는 연부조직육종 안내입니다.'));","if(slug==='sarcoma')intro.appendChild(el('p','avd-muted',session.id==='nSybzEXOGl4'?'이 영상은 골육종·유잉육종을 다룹니다. 아래 연부조직육종 책자와 FAQ를 해당 질환의 진단·치료 지침으로 사용하지 마세요.':'육종 영상과 함께 제공하는 책자와 FAQ는 연부조직육종 안내입니다.'));");
dialog=replace(dialog,"intro.appendChild(el('p','avd-muted','자막이 제공되는 영상은 CC 버튼에서 한국어 자막을 선택할 수 있어요. 아래 FAQ는 같은 암종의 글 자료이며 영상의 대본은 아니에요.'));","intro.appendChild(el('p','avd-muted','자막이 제공되는 영상은 CC 버튼에서 한국어 자막을 선택할 수 있어요. 아래 FAQ는 관련 글 자료이며 영상의 대본은 아니에요.'));");
edits.set('public-site/assets/apuda-cancer-videos.js',catalog);
edits.set('public-site/assets/apuda-video-dialog.js',dialog);
const oldContext={window:{}};vm.runInNewContext(await read('public-site/assets/apuda-cancer-videos.js'),oldContext);
const context={window:{addEventListener(){}},document:{addEventListener(){}}};vm.runInNewContext(catalog,context);vm.runInNewContext(dialog,context);
const old=oldContext.window.ApuDaCancerVideos.catalog,api=context.window.ApuDaCancerVideos;
const ids=Object.values(api.catalog).flat().map(v=>v.id);assert.equal(ids.length,131);assert.equal(new Set(ids).size,131);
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
// Bump all actual HTML script references, without changing unrelated content.
const files=git('ls-files','-z','public-site').split('\0').filter(f=>f.endsWith('.html'));
let cacheFiles=0;
for(const file of files){
 const original=edits.get(file)??await read(file);
 const changed=original.replace(/(\/assets\/apuda-(?:cancer-videos|video-dialog)\.js)\?v=[^"'\s<>&]+/g,'$1?v=20261207-video131');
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
const summary={status:'release_patch_verified_not_deployed',verification,videos:ids.length,groups:Object.keys(api.catalog).length,staticFaqPages:faqPaths.length,cacheFiles,changedFiles:manifest.length,manifest,limitations:['No public deployment; verify current base before applying patch','YouTube live playback, video duration and clinical content not independently verified','External-only new videos; explicit bone/Ewing versus soft-tissue sarcoma resource scope warning','Legacy full generation drift remains a separate check; no blanket regeneration performed']};
await writeFile(join(dir,'release-summary.json'),JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify({...summary,manifest:undefined},null,2));
