// Aggregate-only offline GEO report. No network, cookies, visitor identifiers or logs.
import {readFileSync} from 'node:fs';
function summarize(input){
 const keys=["html_pageviews","chatgpt_referrer_pageviews","chatgpt_utm_pageviews","gemini_referrer_pageviews","perplexity_referrer_pageviews","google_search_clicks","google_search_impressions","naver_search_clicks"];
 function validPeriod(p){if(!p||!/^\d{4}-\d{2}-\d{2}$/.test(p.start)||!/^\d{4}-\d{2}-\d{2}$/.test(p.end)||p.end<p.start||typeof p.source!=="string"||!p.source.trim())throw Error("Invalid period");for(const d of [p.start,p.end]){const t=Date.parse(d+"T00:00:00Z");if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==d)throw Error("Invalid date")}for(const k of keys){const n=p.metrics?.[k];if(n!==null&&n!==undefined&&(!Number.isSafeInteger(n)||n<0))throw Error("Invalid metric: "+k)}return (Date.parse(p.end)-Date.parse(p.start))/86400000+1}
 const a=input.current,b=input.previous??null,days=validPeriod(a),comparable=b?validPeriod(b)===days&&b.end<a.start&&b.source===a.source:false;
 const metrics=Object.fromEntries(keys.map(k=>{const current=a.metrics?.[k]??null,previous=b?.metrics?.[k]??null;const change=comparable&&current!==null&&previous!==null?current-previous:null;return [k,{current,previous,change,change_pct:change!==null&&previous>0?Math.round(change/previous*10000)/100:null}]}));
 const pv=metrics.html_pageviews.current,ref=metrics.chatgpt_referrer_pageviews.current;return {period:{start:a.start,end:a.end,days,source:a.source},comparable,metrics,chatgpt_referrer_pageview_share_pct:pv>0&&ref!==null&&ref<=pv?Math.round(ref/pv*10000)/100:null,notes:["null = 미확인 또는 비교 불가; 0 = 실제 측정된 0","referrer와 UTM은 겹칠 수 있으므로 합산 금지","페이지뷰는 방문자·검색 인용 횟수가 아님"]};
}
try {
  if (process.argv.length !== 3) throw Error('Usage: node tools/geo-summary.mjs aggregate.json');
  console.log(JSON.stringify(summarize(JSON.parse(readFileSync(process.argv[2],'utf8'))),null,2));
} catch(e) { console.error(e.message); process.exitCode=1; }
