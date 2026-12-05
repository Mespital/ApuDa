// /risk/: reuse the cancer checker’s already-confirmed language, without auto-selecting.
(function(){
  'use strict';
  if(!/^\/risk\/?$/.test(location.pathname))return;
  function init(){
    // The checker has already restored and rendered this setting before the deferred bridge runs.
    var saved=typeof SAFE_STORE!=='undefined'&&typeof SAFE_STORE.get==='function' ? SAFE_STORE.get('apudaCancerCheckerLang') : null;
    var rendered=(document.documentElement.lang||'').toLowerCase().split('-')[0];
    if(!/^(ko|en|ja|zh)$/.test(saved||'')||rendered!==saved||typeof closeLanguagePopup!=='function')return;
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
