(function(root){
'use strict';
const locales=[['ko','/','한국어'],['en','/en/','English'],['ja','/ja/','日本語'],['zh-Hans','/zh-cn/','简体中文'],['zh-Hant','/zh-tw/','繁體中文'],['vi','/vi/','Tiếng Việt'],['th','/th/','ไทย'],['id','/id/','Bahasa Indonesia'],['es','/es/','Español'],['fr','/fr/','Français'],['de','/de/','Deutsch'],['pt','/pt/','Português'],['ar','/ar/','العربية'],['hi','/hi/','हिन्दी'],['ru','/ru/','Русский']].map(([code,path,label])=>Object.freeze({code,path,label,dir:code==='ar'?'rtl':'ltr',status:code==='ko'?'existing':['en','ja','zh-Hans'].includes(code)?'candidate':'planned'}));
const api=Object.freeze({locales:Object.freeze(locales),recommend(tag){const t=String(tag||'').toLowerCase();if(/^zh(?:-|$)/.test(t))return /(?:-hant|-tw|-hk|-mo)(?:-|$)/.test(t)?'zh-Hant':'zh-Hans';return locales.find(x=>x.code.toLowerCase()===t.split('-')[0])?.code||null;},route(page,code){return page==='home'?locales.find(x=>x.code===code&&['existing','candidate'].includes(x.status))?.path||null:null;}});
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ApuDaGlobal=api;
})(typeof globalThis!=='undefined'?globalThis:this);
