(function (global) {
  'use strict';
  // ApuDa official YouTube uploads and shorts cross-checked on 2026-12-06 KST.
  // 2026-12-21: channel videos and Shorts verified; keep existing IDs, list full episodes first.
  // Testicular EP01 explicitly labelled draft (시안) is withheld from the patient catalog.
  var catalog = {
    breast: [
      {"name": "유방암", "id": "CLpKUrsdqwE"},
      {"name": "유방암 치료의 새로운 지평", "id": "nspbfEa98Sg", "externalOnly": true},
      {"name":"유방암 시리즈 1","id":"p1dkQWLjbHs","externalOnly":true},
      {"name":"유방암 시리즈 2 #apuda","id":"bg8syu9wv50","externalOnly":true},
      {"name":"유방암 시리즈 3 #apuda","id":"3sghMeTazzA","externalOnly":true},
      {"name":"유방암 시리즈 4","id":"gsPXbR-6Bj0","externalOnly":true},
      {"name":"유방암 시리즈 5","id":"zz34m6A4yLc","externalOnly":true},
      {"name":"유방암 시리즈 6","id":"1xp-Dczlnx8","externalOnly":true},
      {"name":"유방암 시리즈 7","id":"jq3-b6eICrY","externalOnly":true},
      {"name":"유방암 시리즈 8","id":"cut_JutQFXo","externalOnly":true},
      {"name":"유방암 시리즈 9","id":"5LL5pBG-W9E","externalOnly":true},
      {"name":"유방암 시리즈 10","id":"3Rx-NMwzAiw","externalOnly":true},
      {"name":"유방암 BRCA 검사, 왜 피나 침으로 할 수 있을까요?｜BRCA 검사 방법과 의미","id":"BGknv84bBfY","externalOnly":true},
      {"name":"암을 자라게 하던 HER2가 어떻게 치료 표적이 될까요?｜HER2 양성 유방암 표적치료의 원리","id":"2tpT0rZcKK8","externalOnly":true},
      {"name":"수술이 끝났는데 왜 약을 5년씩 먹을까요?｜유방암 항호르몬치료를 오래 하는 이유","id":"fEMr4XvON4o","externalOnly":true},
      {"name":"유방 멍울, 크기보다 더 중요한 변화가 있습니다｜유방암","id":"aF7xP23nFlU","externalOnly":true}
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
      {"name": "폐암 10편", "id": "vftlRvfeQrM", "short": true, "externalOnly": true},
      {"name":"폐암 시리즈 1","id":"acQU-zKfu5g","externalOnly":true},
      {"name":"폐암시리즈 2","id":"127ejdSahUE","externalOnly":true},
      {"name":"폐암시리즈 3","id":"TQ7S6l_J_7k","externalOnly":true},
      {"name":"폐암 시리즈 4","id":"AbzMhe8kByE","externalOnly":true},
      {"name":"폐암 시리즈 5","id":"QwJedjJExfs","externalOnly":true},
      {"name":"폐암 시리즈 6","id":"oDVwdiGfUVI","externalOnly":true},
      {"name":"폐암 시리즈 7","id":"zkmKwV-sca4","externalOnly":true},
      {"name":"폐암 시리즈 8 #apuda","id":"vAjxaaJQE5I","externalOnly":true},
      {"name":"폐암 시리즈 9","id":"wsgrwdblopQ","externalOnly":true},
      {"name":"폐암 시리즈 10","id":"r-cjbOs9Vwo","externalOnly":true},
      {"name":"폐암이 뇌로 전이되면 왜 치료가 달라질까요?｜폐암 뇌전이 치료의 기준","id":"kgeERA-7qD4","externalOnly":true},
      {"name":"PD-L1이 높으면 면역항암제가 더 잘 들을까요?｜폐암 면역항암제의 기준","id":"gMV1TByUmhY","externalOnly":true},
      {"name":"같은 폐암인데 왜 치료제가 달라질까요?｜EGFR·ALK·ROS1·BRAF 검사의 이유","id":"z-eEV1-paZs","externalOnly":true},
      {"name":"같은 폐암인데 왜 더 빨리 퍼질까요?｜소세포폐암(SCLC)이 다른 이유","id":"ULecr9HfgMY","externalOnly":true},
      {"name":"같은 폐암인데 왜 치료법은 달라질까요?｜비소세포폐암(NSCLC) 유전자 검사의 이유","id":"Zsm-Mzc6d8Y","externalOnly":true},
      {"name":"기침이 3주 넘게 계속되고 피가 섞인다면?｜폐암 신호","id":"-7cSavbJs-o","externalOnly":true}
    ],
    stomach: [
      {"name": "위암", "id": "mynn9ffOZ6I"},
      {"name":"같은 위암인데,왜 사람마다 치료가 달라질까요?","id":"hGvn_GukJP8","externalOnly":true},
      {"name":"위암 치료에서 HER2, PD-L1만큼또 하나 중요해진 단서가 있습니다.","id":"b9l0yrFyDG0","externalOnly":true},
      {"name":"같은 위암인데, HER2 양성이면 왜 치료가 달라질까요?","id":"sCy1yjiAgVg","externalOnly":true},
      {"name":"수술로 위암을 다 떼어냈는데,왜 떼어낸 조직을 다시 검사할까요?","id":"H1BCxUUffQc","externalOnly":true},
      {"name":"같은 위암인데, 왜 환자마다 치료약이 다를까요?","id":"V9LEQYJMZ8Q","externalOnly":true},
      {"name":"위암을 수술로 다 떼어냈는데,왜 항암치료를 또 해야 할까요?","id":"9QaZheG6IEY","externalOnly":true},
      {"name":"위암은 이미 찾았는데,수술 전 검사는 왜 이렇게 많을까요?","id":"qkl5Knfy8SQ","externalOnly":true},
      {"name":"위암이 작으면 무조건 1기일까요?","id":"dscAtMhzd1g","externalOnly":true},
      {"name":"위암이면 무조건 위를 잘라내야 할까요?","id":"Tm2TbOh2qGk","externalOnly":true},
      {"name":"소화불량이 오래가고 체중까지 줄었다면?｜위암 신호","id":"M0xitOz8aqY","externalOnly":true}
    ],
    colorectal: [
      {"name": "대장암", "id": "ZQQ5KgjjeNg"},
      {"name":"대장암의 치료 1","id":"Xe_fBUjDzt4","externalOnly":true},
      {"name":"대장암 치료 2","id":"0qKd7oZxn8g","externalOnly":true},
      {"name":"대장암 치료 3","id":"KQJTes_Rybk","externalOnly":true},
      {"name":"대장암 치료 4","id":"qYwocseEQeU","externalOnly":true},
      {"name":"대장암 치료 5","id":"n7GEWpJ6TNY","externalOnly":true},
      {"name":"대장암 치료 6","id":"S3aCvx22GBk","externalOnly":true},
      {"name":"대장암 치료 7","id":"S1mOFM03g8Y","externalOnly":true},
      {"name":"대장암의 치료 8","id":"0UvezPjQNqo","externalOnly":true},
      {"name":"대장암 치료 9","id":"xXfStYuGY28","externalOnly":true},
      {"name":"대장암 치료 10","id":"ZhBrzJq2hxI","externalOnly":true},
      {"name":"치질인 줄 알았는데 혈변이 반복된다면?｜대장암 신호","id":"1CAGtf1Z5pE","externalOnly":true}
    ],
    thyroid: [
      {"name": "갑상선암", "id": "3EVVz_A5-IA"},
      {"name":"갑상선암 치료의 결정 1","id":"XQ49EoTwxro","externalOnly":true},
      {"name":"갑상선암의 치료결정 2","id":"sdmW07E7O1k","externalOnly":true},
      {"name":"갑상선암의 치료결정 3","id":"DIV7snFNtBg","externalOnly":true},
      {"name":"갑상선 암의 치료결정 4","id":"QerjYj23aEc","externalOnly":true},
      {"name":"갑상선 암의 치료결정 5 #암치료","id":"mhthbv6xtso","externalOnly":true},
      {"name":"갑상선 암의 치료결정 6","id":"s3wApFOfSnU","externalOnly":true},
      {"name":"갑상선 암의 치료결정 7","id":"5Yma5jlX-NE","externalOnly":true},
      {"name":"갑상선암의 치료결정 9","id":"zuD0nHcXyak","externalOnly":true},
      {"name":"갑상선 암의 치료결정 10","id":"75F2bdnMgCY","externalOnly":true},
      {"name":"갑상선 혹, 크기보다 더 중요한 것이 있습니다｜갑상선암","id":"ZFXNrlaHlwI","externalOnly":true}
    ],
    kidney: [
      {"name": "신장암", "id": "1D6v3xzonkI"},
      {"name":"신장암 치료의 결정 1","id":"5axxs8MlwUw","externalOnly":true},
      {"name":"신장암 치료의 결정 2","id":"4nqK5n3iaFw","externalOnly":true},
      {"name":"신장암 치료의 결정 4","id":"8F6iqXYmeiM","externalOnly":true},
      {"name":"신장암의 치료결정 5","id":"i2ZoAYLSMA4","externalOnly":true},
      {"name":"신장암 치료의 결정 6","id":"vdUPOmayXVo","externalOnly":true},
      {"name":"신장암의 치료결정 7","id":"-mWdbte8Nng","externalOnly":true},
      {"name":"신장암 치료의 결정 8","id":"eHcPqMpMDYM","externalOnly":true},
      {"name":"신장암 치료의 결정 9","id":"bMGmu35_woQ","externalOnly":true},
      {"name":"신장암 치료의 결정 10","id":"_hOS35b_ygY","externalOnly":true},
      {"name":"아프지 않은데 소변에 피가 보인다면?｜신장암 신호","id":"eVMT3Fumyp0","externalOnly":true}
    ],
    prostate: [
      {"name": "전립선암", "id": "iD1Nq_kwWpw"},
      {"name":"전림선암의 치료결졍 1","id":"GUDPGyq4NM4","externalOnly":true},
      {"name":"전립서암의 치료결정 2","id":"ylwxDLQFa6M","externalOnly":true},
      {"name":"전립선암의 치료결정 3","id":"W7g8LAQl4Yw","externalOnly":true},
      {"name":"전립선암의 치료결정 4","id":"a2Lil_SUeNI","externalOnly":true},
      {"name":"전립선암의 치료결정 5","id":"G-exRG6RVIQ","externalOnly":true},
      {"name":"전립선암의 치료결정 6","id":"hdDR-pX4jSU","externalOnly":true},
      {"name":"전립선암의 치료결정 7","id":"C8vYgfZw4Qk","externalOnly":true},
      {"name":"전립서 암의 치료 결정 10","id":"Q_zX7XEE2bw","externalOnly":true},
      {"name":"소변이 잘 나온다고 전립선암이 아닌 것은 아닙니다","id":"SOZfJLWt-h4","externalOnly":true}
    ],
    pancreas: [
      {"name": "췌장암", "id": "8OXEsyMIzQ4"},
      {"name":"췌장암의 치료결정 1","id":"JqZpEMPLhNA","externalOnly":true},
      {"name":"췌장암 치료의 결정 2","id":"f9V-rV6huQM","externalOnly":true},
      {"name":"췌장암의 치료결정 3","id":"vDrZYDO9GMU","externalOnly":true},
      {"name":"췌장암의 치료결정 4","id":"8oE5ylBSLHQ","externalOnly":true},
      {"name":"췌장암의 치료결정 5","id":"fv7R4LW7uZU","externalOnly":true},
      {"name":"췌장암의 치료결정 6","id":"EibXEu_Bmwc","externalOnly":true},
      {"name":"췌장암의 치료결정 7","id":"MEeXVK7GUSA","externalOnly":true},
      {"name":"췌장암 치료의 결정 8","id":"9icKg7LNhLY","externalOnly":true},
      {"name":"췌장암의 치료결정 9","id":"m5xyO58HH7M","externalOnly":true},
      {"name":"췌장암 치료의 결정 10","id":"lpMdrrggz7o","externalOnly":true},
      {"name":"눈이 노래지고 살까지 빠진다면?｜췌장암이 보내는 신호","id":"Xg7EZCIZpPk","externalOnly":true}
    ],
    biliary: [
      {"name": "담관암", "id": "8ugvUyiv93U"},
      {"name":"담도암의 치료결정 1","id":"D4WFgYoU4xU","externalOnly":true},
      {"name":"담관암의 치료결정 2","id":"vBKcb_vQcUY","externalOnly":true},
      {"name":"담관암의 치료결정 3","id":"Or49c_bwFeI","externalOnly":true},
      {"name":"담관암의 치료결정 4 #apuda","id":"ADcqneHNv0w","externalOnly":true},
      {"name":"담도암의 치료 5","id":"uRfJKzbUHwY","externalOnly":true},
      {"name":"담도암의 치료결정 6","id":"F_wyxTEorzc","externalOnly":true},
      {"name":"담도암의 치료결정 7","id":"jdJfrqzTd7Y","externalOnly":true},
      {"name":"담도암의 치료결정 8","id":"DjT1JkZ4DQI","externalOnly":true},
      {"name":"담도암 치료의 결정 9","id":"gsWNnrDaIVE","externalOnly":true},
      {"name":"담도암의 치료결정 10","id":"TBmgjF92eEA","externalOnly":true},
      {"name":"오른쪽 윗배가 아프고 눈이 노래진다면?｜담낭암 신호","id":"vHY8xfL6RZg","externalOnly":true}
    ],
    liver: [
      {"name": "간암", "id": "-W704eKSUNI"},
      {"name":"간암 치료 1","id":"LpB9uuJwa94","externalOnly":true},
      {"name":"간암의 치료 2","id":"vexI0nQX-lc","externalOnly":true},
      {"name":"간암 치료 3","id":"NP_GTV1pfic","externalOnly":true},
      {"name":"간암 치료   4","id":"qeyCa79BKLE","externalOnly":true},
      {"name":"간암 치료 5","id":"QhynOrjwmRo","externalOnly":true},
      {"name":"간암 치료 6","id":"crPBIfP_tXc","externalOnly":true},
      {"name":"간암 치료 7","id":"shzUc58RIDE","externalOnly":true},
      {"name":"간암 치료 8","id":"YyWo_BxUg04","externalOnly":true},
      {"name":"간암 치료 9","id":"_DUzPciheNQ","externalOnly":true},
      {"name":"간암 치료 10","id":"Uc0gkT8rHQs","externalOnly":true},
      {"name":"간암은 왜 증상이 생기기 전에 찾아야 할까요?","id":"MNCO3DbyU5w","externalOnly":true}
    ],
    lymphoma: [
      {"name":"림프종","id":"UJe95LBjXgQ"},
      {"name":"림프종 아형 구분","id":"C-U62IjZgXQ"},
      {"name":"림프종 투병 중이라면 꼭 알아야 할 3가지","id":"nOk0qxWtaHM","externalOnly":true},
      {"name":"림프종 아형 구분 1","id":"-c7CkacTCHI","externalOnly":true},
      {"name":"림프종DLBCL 치료의 결정 1","id":"wDpZvBLHm3Q","externalOnly":true},
      {"name":"림프종 아형 구분 2","id":"vKBCP1LuCBo","externalOnly":true},
      {"name":"림프종DLBCL 치료의 결정 2","id":"dMPo2WY1dro","externalOnly":true},
      {"name":"림프종 아형 구분 3","id":"oLHQo5P31n4","externalOnly":true},
      {"name":"림프종DLBCL 치료의 결정 3","id":"zi1LdkyaVds","externalOnly":true},
      {"name":"림프종 아형 구분 4","id":"IJkDmvK0M4Y","externalOnly":true},
      {"name":"림프종DLBCL 치료의 결정 4","id":"ymwBMahQ31A","externalOnly":true},
      {"name":"림프종 아형 구분 5","id":"g6bnYyPQtvI","externalOnly":true},
      {"name":"림프종DLBCL 치료의 결정 5","id":"EbVZxHKxHps","externalOnly":true},
      {"name":"림프종 아형 구분 6","id":"-rUOD3rvKYk","externalOnly":true},
      {"name":"림프종DLBCL 치료의 결정 6","id":"px3tgX-bYJU","externalOnly":true},
      {"name":"림프종 아형 구분 7","id":"1Z0yYHUKyMY","externalOnly":true},
      {"name":"림프종DLBCL 치료의 결정 7","id":"PDVrFEHB1aM","externalOnly":true},
      {"name":"림프종 아형 구분 8","id":"ixV-Hn4Gle8","externalOnly":true},
      {"name":"림프종DLBCL 치료의 결정 8","id":"WG1zu4H9bmM","externalOnly":true},
      {"name":"림프종 아형 구분 9","id":"p5kNJCAfXQE","externalOnly":true},
      {"name":"림프종DLBCL 치료의 결정 9","id":"GrcYlI1L_qM","externalOnly":true},
      {"name":"림프종 아형 구분 10","id":"ijrxz2Qyf1M","externalOnly":true},
      {"name":"림프종DLBCL 치료의 결정 10","id":"zAjVXDTM1uY","externalOnly":true},
      {"name":"열·야간발한·체중감소가 반복된다면?｜T세포 림프종","id":"RcHn43h-Ulo","externalOnly":true},
      {"name":"같은 림프종인데 치료가 완전히 다른 이유｜B세포 림프종","id":"IVTmLvbJsus","externalOnly":true},
      {"name":"목의 멍울이 안 아픈데 계속 커진다면?｜림프종이 보내는 신호","id":"5sadAN9d3mI","externalOnly":true},
      {"name":"‘림프종’은 하나의 암이 아닙니다｜종류가 수십 개인 이유","id":"00TsVw4D1Mg","externalOnly":true}
    ],
    cervical: [
      {"name": "자궁경부암", "id": "gccIZhC4LW4"},
      {"name":"자궁경부암의 치료결정 1","id":"WtyeXKYdsJ4","externalOnly":true},
      {"name":"자궁경부암의 치료결정 2","id":"vc_UcjezJbQ","externalOnly":true},
      {"name":"자궁경부암 치료의 결정 3","id":"iGMd_OH8RRA","externalOnly":true},
      {"name":"자궁경부암의 치료결정 4","id":"1HoeL6KSUY4","externalOnly":true},
      {"name":"자궁경부암의 치료결정 5","id":"G1acQBfnyD8","externalOnly":true},
      {"name":"자궁경부암의 치료결정 6","id":"0LvpAEOpKt0","externalOnly":true},
      {"name":"자궁경부암의 치료결정 7","id":"7qaSRolAvog","externalOnly":true},
      {"name":"자궁경부암의 치료결정 10","id":"J21aO7-UR2s","externalOnly":true}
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
      {"name": "난소암 10편", "id": "ebMgD1u4uro", "short": true, "externalOnly": true},
      {"name":"배가 자꾸 더부룩하고 금방 배부르다면?｜난소암이 보내는 신호","id":"ZAKfYfFg_8k","externalOnly":true}
    ],
    esophageal: [
      {"name": "식도암", "id": "hyuAJ9720E8"},
      {"name":"Ep01식도암 치료의 결정","id":"MkKoid-XwOI","externalOnly":true},
      {"name":"Ep02 식도암은 어떤 검사로 확진할까요","id":"HskUduKxfyI","externalOnly":true},
      {"name":"Ep06 초기 식도암은 내시경으로 치료할 수 있을까요","id":"iV5RfNugjwA","externalOnly":true},
      {"name":"Ep08 수술하지 않고 식도암을 치료할 수 있을까요","id":"knlnRJX4kPI","externalOnly":true},
      {"name":"Ep09 전이성 식도암에는 어떤 약을 쓸까요","id":"kIUj7GllIao","externalOnly":true},
      {"name":"Ep10 식도암 치료가 끝난 뒤 무엇을 살펴봐야 할까요","id":"GiZNvtCDTnE","externalOnly":true},
      {"name":"밥은 걸리고 물은 잘 넘어간다면?｜식도암의 대표 신호","id":"vb6TMSMt9ZM","externalOnly":true}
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
      {"name": "방광암 10편", "id": "YXMaOtyPN88", "short": true, "externalOnly": true},
      {"name":"통증 없이 혈뇨가 나왔다면?｜방광암이 보내는 신호","id":"Xv0v8ey5I5s","externalOnly":true}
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
      {"name": "흑색종 10편", "id": "-nmW-_HkGH4", "short": true, "externalOnly": true},
      {"name":"평생 있던 점이 갑자기 변한다면?｜흑색종 ABCDE 법칙","id":"NGGz4EXMOGo","externalOnly":true}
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
      {"name": "다발골수종 10편", "id": "hyNEC9cxr5w", "short": true, "externalOnly": true},
      {"name":"허리통증·빈혈·신장수치가 함께 이상하다면?｜다발골수종","id":"venPU4FCMF8","externalOnly":true}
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
      {"name": "급성골수성백혈병(AML) 10편", "id": "e60eD_A_yVg", "short": true, "externalOnly": true},
      {"name":"갑자기 멍이 늘고 쉽게 지친다면?｜급성골수성백혈병 AML","id":"M8EkTPObpe0","externalOnly":true}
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
      {"name": "급성림프모구백혈병(ALL) 10편", "id": "QHcd9BB8bZg", "short": true, "externalOnly": true},
      {"name":"멍·피로·열이 함께 나타난다면?｜급성림프모구백혈병 ALL","id":"kYcRdVCqjck","externalOnly":true}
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
      {"name":"만성골수성백혈병(CML) 10편","id":"NX5qT0FCFSU","short":true,"externalOnly":true},
      {"name":"백혈구가 계속 높다면? 하나의 유전자 스위치가 만든 CML","id":"lQ-7ILNcoR4","externalOnly":true}
    ],
    hodgkin: [
      {"name":"호지킨림프종(HL) 치료의 결정 통합편","id":"IpxtQ4UQ9ow","externalOnly":true},
      {"name":"호지킨림프종 01편","id":"QeLf-36LHaA","short":true,"externalOnly":true},
      {"name":"호지킨림프종 02편","id":"iANLjFvcC4U","short":true,"externalOnly":true},
      {"name":"호지킨림프종 03편","id":"PUX2DSUdPpo","short":true,"externalOnly":true},
      {"name":"호지킨림프종 04편","id":"Jdv322_zWQU","short":true,"externalOnly":true},
      {"name":"호지킨림프종 05편","id":"fKOTQepzexk","short":true,"externalOnly":true},
      {"name":"호지킨림프종 06편","id":"JhbzmuIyBPo","short":true,"externalOnly":true},
      {"name":"호지킨림프종 07편","id":"aM-VSDn6u9Y","short":true,"externalOnly":true},
      {"name":"호지킨림프종 08편","id":"rWKKb6J-L_I","short":true,"externalOnly":true},
      {"name":"호지킨림프종 09편","id":"w-0wHH1h2tQ","short":true,"externalOnly":true},
      {"name":"호지킨림프종 10편","id":"UWskCOpUeKs","short":true,"externalOnly":true}
    ],
    endometrial: [
      {"name":"자궁내막암 1~10편 합본","id":"19LePl5PY0k","externalOnly":true},
      {"name":"폐경 후 피가 비쳤다면 그냥 넘기면 안 되는 이유｜자궁내막암","id":"UURzRnSiL80","externalOnly":true},
      {"name":"자궁내막암 01편","id":"1rL5LFVbIqk","short":true,"externalOnly":true},
      {"name":"자궁내막암 02편","id":"MX7Kk67JETg","short":true,"externalOnly":true},
      {"name":"자궁내막암 03편","id":"ojJGvMYfGYM","short":true,"externalOnly":true},
      {"name":"자궁내막암 04편","id":"w4QjTobu2qQ","short":true,"externalOnly":true},
      {"name":"자궁내막암 05편","id":"BZN-5di3NLc","short":true,"externalOnly":true},
      {"name":"자궁내막암 06편","id":"wJ90pYngFPo","short":true,"externalOnly":true},
      {"name":"자궁내막암 07편","id":"GZHg1DxPUPU","short":true,"externalOnly":true},
      {"name":"자궁내막암 08편","id":"T46qXHB94ME","short":true,"externalOnly":true},
      {"name":"자궁내막암 09편","id":"E0u2mLyZ9No","short":true,"externalOnly":true},
      {"name":"자궁내막암 10편","id":"6yrl9M4IC3k","short":true,"externalOnly":true}
    ],
    testicular: [
      {"name":"고환암 1~10편 합본","id":"sTgirB4TwW8","externalOnly":true},
      {"name":"고환암 02편","id":"1KjPrGlmWS4","short":true,"externalOnly":true},
      {"name":"고환암 03편","id":"0qRLzlY2Brw","short":true,"externalOnly":true},
      {"name":"고환암 04편","id":"LCkOf7Y6ciQ","short":true,"externalOnly":true},
      {"name":"고환암 05편","id":"iQKlYnddHQc","short":true,"externalOnly":true},
      {"name":"고환암 06편","id":"fudUIDJh508","short":true,"externalOnly":true},
      {"name":"고환암 07편","id":"0akuLguM3UY","short":true,"externalOnly":true},
      {"name":"고환암 08편","id":"LojD9auyjPY","short":true,"externalOnly":true},
      {"name":"고환암 09편","id":"2bXkCqVtoPs","short":true,"externalOnly":true},
      {"name":"고환암 10편","id":"NVd6UALsYxw","short":true,"externalOnly":true}
    ],
    laryngeal: [
      {"name":"후두암 01편","id":"JX6gFLRE8Hs","short":true,"externalOnly":true},
      {"name":"후두암 02편","id":"uMW8tzFmW9A","short":true,"externalOnly":true},
      {"name":"후두암 03편","id":"ZFxVmPDOSfg","short":true,"externalOnly":true},
      {"name":"후두암 04편","id":"2T-ReDq3u5c","short":true,"externalOnly":true},
      {"name":"후두암 05편","id":"35aHs3T5e-4","short":true,"externalOnly":true},
      {"name":"후두암 06편","id":"veWo2Ld_ZxI","short":true,"externalOnly":true},
      {"name":"후두암 07편","id":"m6dx79KzWAQ","short":true,"externalOnly":true},
      {"name":"후두암 08편","id":"yciZsVsanPI","short":true,"externalOnly":true},
      {"name":"후두암 09편","id":"ax_Y9kUNe6A","short":true,"externalOnly":true},
      {"name":"후두암 10편","id":"eg9kRUdGwKU","short":true,"externalOnly":true}
    ],
    pcnsl: [
      {"name":"원발성 중추신경계 림프종(PCNSL) 통합편","id":"LgXX_4fRxLo","externalOnly":true},
      {"name":"원발성 중추신경계 림프종 01편","id":"Ei7ujbftI2k","short":true,"externalOnly":true},
      {"name":"원발성 중추신경계 림프종 02편","id":"Bo92LXOc8oo","short":true,"externalOnly":true},
      {"name":"원발성 중추신경계 림프종 03편","id":"WDtmzJgnDOY","short":true,"externalOnly":true},
      {"name":"원발성 중추신경계 림프종 04편","id":"g1FClPhYC14","short":true,"externalOnly":true},
      {"name":"원발성 중추신경계 림프종 05편","id":"1WEC4v0P10M","short":true,"externalOnly":true},
      {"name":"원발성 중추신경계 림프종 06편","id":"DThoq6G0qko","short":true,"externalOnly":true},
      {"name":"원발성 중추신경계 림프종 07편","id":"nMQTCcpjL2U","short":true,"externalOnly":true},
      {"name":"원발성 중추신경계 림프종 08편","id":"I9U692IbcGQ","short":true,"externalOnly":true},
      {"name":"원발성 중추신경계 림프종 09편","id":"mM7-59gweJw","short":true,"externalOnly":true},
      {"name":"원발성 중추신경계 림프종 10편","id":"hP6kiuvnMUI","short":true,"externalOnly":true}
    ],
    cup: [
      {"name":"원발불명암 치료의 결정 통합편","id":"Tp2goS3qXJM","externalOnly":true},
      {"name":"원발불명암 01편","id":"0uHghaLNzOc","short":true,"externalOnly":true},
      {"name":"원발불명암 02편","id":"BfANPMZowIs","short":true,"externalOnly":true},
      {"name":"원발불명암 03편","id":"SohhepTM84w","short":true,"externalOnly":true},
      {"name":"원발불명암 04편","id":"LUIu9ffe4I4","short":true,"externalOnly":true},
      {"name":"원발불명암 05편","id":"D6KvL00ked0","short":true,"externalOnly":true},
      {"name":"원발불명암 06편","id":"MBR7DTbTujY","short":true,"externalOnly":true},
      {"name":"원발불명암 07편","id":"gnoQ5DTlhPo","short":true,"externalOnly":true},
      {"name":"원발불명암 08편","id":"Y8HzMhEcg-Y","short":true,"externalOnly":true},
      {"name":"원발불명암 09편","id":"GVdNwccFHN0","short":true,"externalOnly":true},
      {"name":"원발불명암 10편","id":"qPqXZwec4vU","short":true,"externalOnly":true}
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


