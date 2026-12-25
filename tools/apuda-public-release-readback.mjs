// Read-only deployed-content verification. No tokens or browser tracking.
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const expected='20261207-video130';
const files=[
 {path:'/assets/apuda-cancer-videos.js?v='+expected,blob:'49fbbb66d94be935d81a5b92c4e32ec5617be0f6',markers:['PCScJoH06H4','QeLf-36LHaA']},
 {path:'/assets/apuda-video-dialog.js?v='+expected,blob:'2b01f07c537fa159559f72b90e3301fc5d178083',markers:["cml:'만성골수성백혈병(CML)'","hodgkin:'호지킨림프종(HL)'"]},
 {path:'/watch/',blob:'a878300252792b5fb3dff267d0d5a82db24608c3',markers:[expected]},
 {path:'/',blob:'e380654979593d76125e4416bd7d46aae42c9627',markers:[expected]},
 {path:'/library/faq/cml/',blob:'d026a7fb37a32ecefb11bf196326df6e09643b53',markers:['href="/watch/?cancer=cml"']},
 {path:'/library/faq/hodgkin/',blob:'710f79c23a98720c6ce868d75452ef1599db0be0',markers:['href="/watch/?cancer=hodgkin"']},
 {path:'/library/first30/books/27',blob:'2dfd44de94acdd8ca22894626f10a9dd55126feb',markers:['href="/watch/?cancer=cml"']},
 {path:'/library/first30/books/28',blob:'371a450cf728054fd4c6e18b604b0fcc7986a4d6',markers:['href="/watch/?cancer=hodgkin"']}
];
const gitBlob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
function inspect(f,b){
 const s=b.toString('utf8'), exact=gitBlob(b)===f.blob, markers=f.markers.every(m=>s.includes(m));
 const ids=f.path.startsWith('/assets/apuda-cancer-videos.js')?[...s.matchAll(/"id"\s*:\s*"([A-Za-z0-9_-]{11})"/g)].map(m=>m[1]):null;
 const catalogOk=!ids||(ids.length===130&&new Set(ids).size===130&&!ids.includes('nSybzEXOGl4'));
 return {exact,markers,catalogCount:ids?.length??null,catalogOk,status:markers&&catalogOk?(exact?'exact_match':'markers_match_content_differs'):'release_not_observed'};
}
if(process.argv.includes('--self-test')){
 const b=Buffer.from('abc');
 assert.equal(gitBlob(b),'f2ba8f84ab5c1bce84a7b441cb1959cfc7093b7f');
 assert.equal(inspect({path:'/',blob:gitBlob(b),markers:['abc']},b).status,'exact_match');
 assert.equal(inspect({path:'/',blob:'0',markers:['abc']},b).status,'markers_match_content_differs');
 assert.equal(inspect({path:'/',blob:'0',markers:['xyz']},b).status,'release_not_observed');
 console.log(JSON.stringify({fixturesPassed:4}));process.exit(0);
}
const results=await Promise.all(files.map(async f=>{
 try{
  const url='https://apuda.app'+f.path;
  const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(15000),headers:{'User-Agent':'ApuDa-public-release-readback/1.0','Cache-Control':'no-cache'}});
  if(!r.ok){await r.body?.cancel();return {path:f.path,http:r.status,status:'http_review'};}
  const reader=r.body.getReader(),parts=[];let total=0;
  try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>2_000_000){await reader.cancel();return {path:f.path,http:r.status,status:'body_limit'};}parts.push(Buffer.from(value));}}finally{reader.releaseLock();}
  return {path:f.path,http:r.status,...inspect(f,Buffer.concat(parts))};
 }catch(e){return {path:f.path,status:'unmeasured',error:String(e.cause?.code??e.name).slice(0,80)};}
}));
console.log(JSON.stringify({checkedAt:new Date().toISOString(),merge:'c10a7cc01c8a87dd54d59289d9a9e650d00897a3',required:files.length,exact:results.filter(x=>x.status==='exact_match').length,releaseMarkers:results.filter(x=>['exact_match','markers_match_content_differs'].includes(x.status)).length,results,limitations:['Public response content only, not Netlify dashboard deployment status, browser playback, medical review or actual user visits','A changed hash with expected markers can reflect later legitimate edits; do not overwrite','No site writes or deployment']},null,2));
