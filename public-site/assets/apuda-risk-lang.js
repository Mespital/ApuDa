// /risk/: skip the startup language prompt when the screen already shows the right language.
// - A confirmed choice the checker saved earlier always wins (it is never changed here).
// - First visit with no saved choice: skip only for a Korean-first browser that already sees the
//   Korean default (patient review P0, 2026-10-31). Nothing is saved for the person, and the 🌐
//   button still opens the prompt; other browsers still see it on their first visit.
(function(){
  'use strict';
  if(!/^\/risk\/?$/.test(location.pathname))return;
  function init(){
    // The checker has already restored and rendered this setting before the deferred bridge runs.
    var saved=typeof SAFE_STORE!=='undefined'&&typeof SAFE_STORE.get==='function' ? SAFE_STORE.get('apudaCancerCheckerLang') : null;
    var rendered=(document.documentElement.lang||'').toLowerCase().split('-')[0];
    var first=(typeof navigator!=='undefined'&&((navigator.languages&&navigator.languages[0])||navigator.language))||'';
    var skip=/^(ko|en|ja|zh)$/.test(saved||'') ? rendered===saved : (/^ko\b/i.test(first)&&rendered==='ko');
    if(!skip||typeof closeLanguagePopup!=='function')return;
    var dialog=document.getElementById('language-overlay');
    var change=document.getElementById('lang-current');
    if(!dialog||!change)return;

    // Ignore only the original app's delayed startup prompt, never an intentional open.
    var stopped=false, observer=new MutationObserver(function(){
      if(!stopped&&!dialog.classList.contains('off'))closeLanguagePopup();
    });
    function stop(){stopped=true;observer.disconnect();change.removeEventListener('click',stop,true);}
    change.addEventListener('click',stop,true);
    observer.observe(dialog,{attributes:true,attributeFilter:['class']});
    closeLanguagePopup();
    setTimeout(stop,1200);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();

// Navigate only to these two existing entry screens. Do not start or answer a check.
(function(){
  'use strict';
  var view=new URLSearchParams(location.search).get('view');
  var target=view==='eligibility'?'screen-eligibility':view==='signs'?'screen-start':null;
  if(!target||!/^\/risk\/?$/.test(location.pathname))return;
  function openRequestedView(){
    var home=document.querySelector('#screen-home.on');
    var button=home&&home.querySelector('button[data-go="'+target+'"]');
    if(button) button.click();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',openRequestedView,{once:true});
  else openRequestedView();
})();

// Keep the building exit separate from the checker's own home control.
(function(){
  'use strict';
  if(!/^\/risk\/?$/.test(location.pathname))return;
  var header=document.querySelector('header.top');
  if(!header||document.getElementById('apuda-risk-floor-return'))return;
  var row=document.createElement('nav'),link=document.createElement('a'),style=document.createElement('style');
  row.className='apuda-risk-return-row';
  link.id='apuda-risk-floor-return';link.href='/#floor-1';
  var names={
    ko:['‹ 1층 확인센터','건물 1층 확인센터로 돌아가기'],
    en:['‹ Floor 1 screening','Return to the building’s Floor 1 screening center'],
    ja:['‹ 1階 検診案内','建物の1階の検診案内に戻る'],
    zh:['‹ 1楼筛查中心','返回大楼1楼筛查中心']
  };
  function sync(){
    var copy=names[(document.documentElement.lang||'').toLowerCase().split('-')[0]]||names.ko;
    link.textContent=copy[0];link.setAttribute('aria-label',copy[1]);row.setAttribute('aria-label',copy[1]);
  }
  style.textContent='.apuda-risk-return-row{max-width:1100px;margin:auto;padding:0 16px}.apuda-risk-return-row a{display:inline-flex;align-items:center;min-height:44px;padding:0 8px;color:#164779;font-weight:800;text-decoration:underline;text-underline-offset:3px}.apuda-risk-return-row a:focus-visible{outline:2px solid #246bfe;outline-offset:-2px}';
  document.head.appendChild(style);
  row.appendChild(link);header.appendChild(row);sync();
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
