(function (global) {
  'use strict';
  // ApuDa official YouTube uploads and shorts cross-checked on 2026-12-06 KST.
  // Keep previous IDs and put the complete episode before individual Shorts.
  var catalog = {
    breast: [
      {"name": "유방암", "id": "CLpKUrsdqwE"},
      {"name": "유방암 치료의 새로운 지평", "id": "nspbfEa98Sg", "externalOnly": true}
    ],
    lung: [
      {"name": "폐암", "id": "RkS8stwpToo"},
      {"name": "폐암 치료의 결정", "id": "eNAIVxDwTyY", "externalOnly": true},
      {"name": "폐암 치료의 새로운 시대", "id": "fpis2Q4F4g4", "externalOnly": true},
      {"name": "폐암에 대한 모든 것 ApuDa #폐암", "id": "FEVPpgzM0yA", "externalOnly": true},
      {"name": "폐암 01편", "id": "BYlEK3IeIBg", "short": true, "externalOnly": true},
      {"name": "폐암 02편", "id": "iGZDfhx3-yM", "short": true, "externalOnly": true},
      {"name": "폐암 03편", "id": "XRmFzt-a0Hc", "short": true, "externalOnly": true},
      {"name": "폐암 04편", "id": "cNMKNI01fIw", "short": true, "externalOnly": true},
      {"name": "폐암 05편", "id": "sFY7FdtH7GU", "short": true, "externalOnly": true},
      {"name": "폐암 06편", "id": "6uwkgE6XnjY", "short": true, "externalOnly": true},
      {"name": "폐암 07편", "id": "Co26rdac1_E", "short": true, "externalOnly": true},
      {"name": "폐암 08편", "id": "5UWrSVPzNaM", "short": true, "externalOnly": true},
      {"name": "폐암 09편", "id": "73JkiSmx_5s", "short": true, "externalOnly": true},
      {"name": "폐암 10편", "id": "vftlRvfeQrM", "short": true, "externalOnly": true}
    ],
    stomach: [
      {"name": "위암", "id": "mynn9ffOZ6I"}
    ],
    colorectal: [
      {"name": "대장암", "id": "ZQQ5KgjjeNg"}
    ],
    thyroid: [
      {"name": "갑상선암", "id": "3EVVz_A5-IA"}
    ],
    kidney: [
      {"name": "신장암", "id": "1D6v3xzonkI"}
    ],
    prostate: [
      {"name": "전립선암", "id": "iD1Nq_kwWpw"}
    ],
    pancreas: [
      {"name": "췌장암", "id": "8OXEsyMIzQ4"}
    ],
    biliary: [
      {"name": "담관암", "id": "8ugvUyiv93U"}
    ],
    liver: [
      {"name": "간암", "id": "-W704eKSUNI"}
    ],
    lymphoma: [
      {"name": "림프종", "id": "UJe95LBjXgQ"},
      {"name": "림프종 아형 구분", "id": "C-U62IjZgXQ"},
      {"name": "림프종 투병 중이라면 꼭 알아야 할 3가지", "id": "nOk0qxWtaHM", "externalOnly": true}
    ],
    cervical: [
      {"name": "자궁경부암", "id": "gccIZhC4LW4"}
    ],
    ovarian: [
      {"name": "난소암", "id": "8Pch-BKNJTE"},
      {"name": "난소암 01편", "id": "lgysCnZtEbo", "short": true, "externalOnly": true},
      {"name": "난소암 02편", "id": "HFZuGEjAnpM", "short": true, "externalOnly": true},
      {"name": "난소암 03편", "id": "OvCSCrRRm6Q", "short": true, "externalOnly": true},
      {"name": "난소암 04편", "id": "UxTo4pYjvU4", "short": true, "externalOnly": true},
      {"name": "난소암 05편", "id": "cHLyax2tkzc", "short": true, "externalOnly": true},
      {"name": "난소암 06편", "id": "QUL_1SvtK6Q", "short": true, "externalOnly": true},
      {"name": "난소암 07편", "id": "YsFSkN6dBHw", "short": true, "externalOnly": true},
      {"name": "난소암 08편", "id": "VysHphKkMVA", "short": true, "externalOnly": true},
      {"name": "난소암 09편", "id": "TNrH2r36Y2c", "short": true, "externalOnly": true},
      {"name": "난소암 10편", "id": "ebMgD1u4uro", "short": true, "externalOnly": true}
    ],
    esophageal: [
      {"name": "식도암", "id": "hyuAJ9720E8"}
    ],
    bladder: [
      {"name": "방광암", "id": "xpYwGJ7cM3k"},
      {"name": "방광암 01편", "id": "Gf2LbMn9fEA", "short": true, "externalOnly": true},
      {"name": "방광암 02편", "id": "69rul2gtoYI", "short": true, "externalOnly": true},
      {"name": "방광암 03편", "id": "Nsn554I8__A", "short": true, "externalOnly": true},
      {"name": "방광암 04편", "id": "D5_RbBhXusM", "short": true, "externalOnly": true},
      {"name": "방광암 05편", "id": "OqNLNJP2H_I", "short": true, "externalOnly": true},
      {"name": "방광암 06편", "id": "UyY9zR3lewg", "short": true, "externalOnly": true},
      {"name": "방광암 07편", "id": "7Oab_3Rf0r8", "short": true, "externalOnly": true},
      {"name": "방광암 08편", "id": "i2Pis4dINTw", "short": true, "externalOnly": true},
      {"name": "방광암 09편", "id": "VjW2Rh5hGtg", "short": true, "externalOnly": true},
      {"name": "방광암 10편", "id": "YXMaOtyPN88", "short": true, "externalOnly": true}
    ],
    sarcoma: [
      {"name": "육종암 치료의 모든 것", "id": "6QqAzcoATJ4"},
      {"name": "육종 01편", "id": "FYjI61LTYsE", "short": true, "externalOnly": true},
      {"name": "육종 02편", "id": "Uq7qoXLB46s", "short": true, "externalOnly": true},
      {"name": "육종 03편", "id": "4LJ7zU5yVM8", "short": true, "externalOnly": true},
      {"name": "육종 04편", "id": "eSg1ekgoyCQ", "short": true, "externalOnly": true},
      {"name": "육종 05편", "id": "U-U-tMbaZ7Q", "short": true, "externalOnly": true},
      {"name": "육종 06편", "id": "_rOphebhjO4", "short": true, "externalOnly": true},
      {"name": "육종 07편", "id": "TYs6fgQbXM0", "short": true, "externalOnly": true},
      {"name": "육종 08편", "id": "vIf0Bi9aQXo", "short": true, "externalOnly": true},
      {"name": "육종 10편", "id": "sBdIDr_T9xU", "short": true, "externalOnly": true}
    ],
    melanoma: [
      {"name": "흑색종 치료의 결정 통합편", "id": "uQMww0h7paU"},
      {"name": "흑색종 치료의 결정", "id": "T4wOvr_Bnoc", "externalOnly": true},
      {"name": "흑색종 01편", "id": "hRuRoEAZfDo", "short": true, "externalOnly": true},
      {"name": "흑색종 02편", "id": "MBi_adv7aTY", "short": true, "externalOnly": true},
      {"name": "흑색종 03편", "id": "bcC73cWVxmQ", "short": true, "externalOnly": true},
      {"name": "흑색종 04편", "id": "MAtlan8ZKn0", "short": true, "externalOnly": true},
      {"name": "흑색종 05편", "id": "3BBbJLPfJdQ", "short": true, "externalOnly": true},
      {"name": "흑색종 06편", "id": "ma-fKNLSkwU", "short": true, "externalOnly": true},
      {"name": "흑색종 07편", "id": "5gOBieB4suw", "short": true, "externalOnly": true},
      {"name": "흑색종 08편", "id": "hdYAtzSJmE8", "short": true, "externalOnly": true},
      {"name": "흑색종 09편", "id": "BNtyzfpx6Tg", "short": true, "externalOnly": true},
      {"name": "흑색종 10편", "id": "-nmW-_HkGH4", "short": true, "externalOnly": true}
    ],
    brain: [
      {"name": "교모세포종 1~10편 합본", "id": "kk3R5BO7avg", "externalOnly": true},
      {"name": "교모세포종 01편", "id": "6W8iv75Fcbs", "short": true, "externalOnly": true},
      {"name": "교모세포종 02편", "id": "94C6gnu94D4", "short": true, "externalOnly": true},
      {"name": "교모세포종 03편", "id": "aR0joqQUNVw", "short": true, "externalOnly": true},
      {"name": "교모세포종 04편", "id": "7uhdKVqKjso", "short": true, "externalOnly": true},
      {"name": "교모세포종 05편", "id": "6JacT0rh1ds", "short": true, "externalOnly": true},
      {"name": "교모세포종 06편", "id": "bAMsi3qk-vs", "short": true, "externalOnly": true},
      {"name": "교모세포종 07편", "id": "j3Imlla1hsw", "short": true, "externalOnly": true},
      {"name": "교모세포종 08편", "id": "GC-crcLPd-8", "short": true, "externalOnly": true},
      {"name": "교모세포종 09편", "id": "5o3zaJFWk70", "short": true, "externalOnly": true},
      {"name": "교모세포종 10편", "id": "Ix-fIyz_4dI", "short": true, "externalOnly": true}
    ],
    myeloma: [
      {"name": "다발골수종 치료의 결정", "id": "MgVTVKsol3s", "externalOnly": true},
      {"name": "다발성골수종 항암치료 VRD 및 VCD 요법의 부작용 관리와 대응 전략", "id": "idmDVR0T5Q4", "externalOnly": true},
      {"name": "다발골수종 01편", "id": "BnnyrtUFj3E", "short": true, "externalOnly": true},
      {"name": "다발골수종 02편", "id": "A5hZAXj5tn0", "short": true, "externalOnly": true},
      {"name": "다발골수종 03편", "id": "b9lnLcTJLN0", "short": true, "externalOnly": true},
      {"name": "다발골수종 04편", "id": "q34j78ZMNao", "short": true, "externalOnly": true},
      {"name": "다발골수종 05편", "id": "yjotK6BZjPM", "short": true, "externalOnly": true},
      {"name": "다발골수종 06편", "id": "VLzEWLL_nkc", "short": true, "externalOnly": true},
      {"name": "다발골수종 07편", "id": "z-zV5D9GdCM", "short": true, "externalOnly": true},
      {"name": "다발골수종 08편", "id": "OY5VXLYUyUg", "short": true, "externalOnly": true},
      {"name": "다발골수종 09편", "id": "oLOyFjfZ6-A", "short": true, "externalOnly": true},
      {"name": "다발골수종 10편", "id": "hyNEC9cxr5w", "short": true, "externalOnly": true}
    ],
    aml: [
      {"name": "급성골수성백혈병(AML) 통합편", "id": "cv0EnjOR9ho", "externalOnly": true},
      {"name": "급성골수성백혈병(AML) 01편", "id": "0IcAH6xu6Gg", "short": true, "externalOnly": true},
      {"name": "급성골수성백혈병(AML) 02편", "id": "YrReN3yCei8", "short": true, "externalOnly": true},
      {"name": "급성골수성백혈병(AML) 03편", "id": "pQ_vZovb1-k", "short": true, "externalOnly": true},
      {"name": "급성골수성백혈병(AML) 04편", "id": "DJBky01oUrU", "short": true, "externalOnly": true},
      {"name": "급성골수성백혈병(AML) 05편", "id": "7cSZNt_Gu7E", "short": true, "externalOnly": true},
      {"name": "급성골수성백혈병(AML) 06편", "id": "9MGwcHp9lPg", "short": true, "externalOnly": true},
      {"name": "급성골수성백혈병(AML) 07편", "id": "tVtprktSLUQ", "short": true, "externalOnly": true},
      {"name": "급성골수성백혈병(AML) 08편", "id": "oy6RZ9NN0Yw", "short": true, "externalOnly": true},
      {"name": "급성골수성백혈병(AML) 09편", "id": "96DNQtx5bgo", "short": true, "externalOnly": true},
      {"name": "급성골수성백혈병(AML) 10편", "id": "e60eD_A_yVg", "short": true, "externalOnly": true}
    ],
    all: [
      {"name": "급성림프모구백혈병(ALL) 치료의 결정", "id": "xxyhLIljklo", "externalOnly": true},
      {"name": "급성림프모구백혈병(ALL) 01편", "id": "Fii9ZNoXmfo", "short": true, "externalOnly": true},
      {"name": "급성림프모구백혈병(ALL) 02편", "id": "V1Vz6Ih4gwU", "short": true, "externalOnly": true},
      {"name": "급성림프모구백혈병(ALL) 03편", "id": "653eUaLdsqE", "short": true, "externalOnly": true},
      {"name": "급성림프모구백혈병(ALL) 04편", "id": "B9_FWGiFDE4", "short": true, "externalOnly": true},
      {"name": "급성림프모구백혈병(ALL) 05편", "id": "U-KHj_KG8Mk", "short": true, "externalOnly": true},
      {"name": "급성림프모구백혈병(ALL) 06편", "id": "MDvWzj9mBV8", "short": true, "externalOnly": true},
      {"name": "급성림프모구백혈병(ALL) 07편", "id": "PBwEBS9IzpU", "short": true, "externalOnly": true},
      {"name": "급성림프모구백혈병(ALL) 08편", "id": "EYnJAQtgw6o", "short": true, "externalOnly": true},
      {"name": "급성림프모구백혈병(ALL) 09편", "id": "udtEAQP2Uzk", "short": true, "externalOnly": true},
      {"name": "급성림프모구백혈병(ALL) 10편", "id": "QHcd9BB8bZg", "short": true, "externalOnly": true}
    ],
    cml: [
      {"name":"만성골수성백혈병(CML) 치료의 결정","id":"PCScJoH06H4","externalOnly":true},
      {"name":"만성골수성백혈병(CML) 01편","id":"i1nvnXXQf1I","short":true,"externalOnly":true},
      {"name":"만성골수성백혈병(CML) 02편","id":"8DIxG0I1ZeE","short":true,"externalOnly":true},
      {"name":"만성골수성백혈병(CML) 03편","id":"IeKCCGAz1O0","short":true,"externalOnly":true},
      {"name":"만성골수성백혈병(CML) 04편","id":"mXhGEGuQ3f8","short":true,"externalOnly":true},
      {"name":"만성골수성백혈병(CML) 05편","id":"qNbEJqAuvRs","short":true,"externalOnly":true},
      {"name":"만성골수성백혈병(CML) 06편","id":"xxxwYasLKeQ","short":true,"externalOnly":true},
      {"name":"만성골수성백혈병(CML) 07편","id":"-nTaTg6hADY","short":true,"externalOnly":true},
      {"name":"만성골수성백혈병(CML) 08편","id":"5lLg22E85OA","short":true,"externalOnly":true},
      {"name":"만성골수성백혈병(CML) 09편","id":"avPgoecWEeE","short":true,"externalOnly":true},
      {"name":"만성골수성백혈병(CML) 10편","id":"NX5qT0FCFSU","short":true,"externalOnly":true}
    ],
    hodgkin: [
      {"name":"호지킨림프종(HL) 01편","id":"QeLf-36LHaA","short":true,"externalOnly":true}
    ]
  };
  Object.keys(catalog).forEach(function (slug) {
    catalog[slug].forEach(Object.freeze);
    Object.freeze(catalog[slug]);
  });
  Object.freeze(catalog);
  function normalize(value) {
    var slug = String(value || '').trim().toLowerCase();
    if (slug === 'pancreatic') slug = 'pancreas';
    return Object.prototype.hasOwnProperty.call(catalog, slug) ? slug : null;
  }
  function items(value) {
    var slug = normalize(value);
    return slug ? catalog[slug].slice() : [];
  }
  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function html(value, options) {
    var slug=normalize(value);if(!slug)return '';var heading=options&&options.heading;if([2,3,4].indexOf(heading)<0)heading=2;
    var list=items(slug),play='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 5.5v13l10-6.5z" fill="currentColor"/></svg>';
    function links(videos) {
      return '<div class="apuda-video-list">'+videos.map(function(video){return '<a class="apuda-video-link" href="/watch/?cancer='+slug+'&amp;v='+video.id+'" data-apuda-video="'+slug+'" data-video-id="'+video.id+'" aria-haspopup="dialog" aria-label="'+esc(video.name)+' 영상과 자료 팝업 열기"><span class="apuda-video-play">'+play+'</span><span class="apuda-video-copy"><b>'+esc(video.name)+(video.short?'':' 영상 보기')+'</b><small>'+(video.externalOnly?'YouTube에서 시청 · 책자 · FAQ':'이 창에서 영상 · 책자 · FAQ')+'</small></span><span class="apuda-video-external" aria-hidden="true">▶</span></a>';}).join('')+'</div>';
    }
    var full=list.filter(function(video){return !video.short;}), short=list.filter(function(video){return video.short;});
    return '<section class="apuda-videos" aria-label="'+esc(list[0].name)+' 유튜브 영상"><div class="apuda-videos-head"><span class="apuda-video-eyebrow">영상으로 이해하기</span><h'+heading+'>ApuDa 암종별 영상</h'+heading+'></div>'+links(full)+(short.length?(full.length?'<details class="apuda-video-episodes"><summary>짧은 영상 '+short.length+'편 보기</summary>'+links(short)+'</details>':links(short)):'')+'<p class="apuda-video-note">'+(slug==='biliary'?'담도암 자료와 함께 볼 수 있는 담관암 영상입니다. ':'')+'영상과 함께 같은 암종의 자료를 확인하세요.</p></section>';
  }
  global.ApuDaCancerVideos = Object.freeze({ catalog: catalog, normalize: normalize, items: items, html: html });
})(window);


