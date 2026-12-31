# 화순전남대학교병원(`www.cnuhh.com`) TLS 중간 인증서

`www.cnuhh.com`은 2026-12-28 실측 기준 리프 인증서만 내려 보내고 중간 인증서를 누락합니다.
그래서 Python `requests`(certifi 루트 번들)의 HTTPS 검증이
`SSLCertVerificationError: unable to get local issuer certificate`로 실패합니다.
TLS 검증은 끄지 않고(`verify=False` 금지), 서버가 빠뜨린 **공식 중간 인증서만** certifi 루트 번들에
덧붙여 `verify=` 번들을 만듭니다(`scripts/cnuhh_tls.py`).

## 파일

| 파일 | 설명 |
|---|---|
| `sectigo-public-server-authentication-ca-dv-r36.pem` | Sectigo Public Server Authentication CA DV R36 중간 인증서 (PEM) |

## 출처 (2026-12-28 21:28 KST 직접 확인)

- 리프 인증서 `subject=CN=www.cnuh.com`(SAN에 `www.cnuhh.com` 포함)의
  Authority Information Access → CA Issuers 항목:
  `http://crt.sectigo.com/SectigoPublicServerAuthenticationCADVR36.crt`
- 위 AIA URL에서 내려받은 그대로가 DER 1,616바이트이며, `openssl x509 -inform DER -out`로 PEM 변환했습니다.
- 신뢰 체인: 리프 → **Sectigo Public Server Authentication CA DV R36(이 파일)** →
  `Sectigo Public Server Authentication Root R46`(certifi 기본 번들에 포함, 2026-12-28 certifi 실측).
- `openssl verify -CAfile $(python3 -c "import certifi;print(certifi.where())") -untrusted sectigo-public-server-authentication-ca-dv-r36.pem leaf.pem` → `OK`

## 인증서 정보

| 항목 | 값 |
|---|---|
| Subject | `C=GB, O=Sectigo Limited, CN=Sectigo Public Server Authentication CA DV R36` |
| Issuer | `C=GB, O=Sectigo Limited, CN=Sectigo Public Server Authentication Root R46` |
| 유효기간 | `2021-03-22 00:00:00 UTC` ~ `2036-03-21 23:59:59 UTC` |
| Serial | `397A66CC2756362E0DAA87CA6EABE3B1` |
| SHA-256 (PEM 파일) | `b40358316fd9e1caaaab92c382927d2c13ef51b481eec9371a82e16c86f2a687` |
| SHA-256 (AIA 원본 DER, `openssl x509 -fingerprint -sha256`) | `8C:54:C3:34:B6:6B:A4:E4:26:77:2A:F4:A3:F9:13:6C:19:A1:AE:C7:29:FD:B2:8C:53:5C:07:A5:A4:EF:22:E0` |

## 갱신 조건

- 중간 인증서 자체는 2036-03-21까지 유효합니다. 다만 Sectigo가 이 중간 CA를 교체하면
  `www.cnuhh.com` 리프 인증서의 AIA(CA Issuers) URL이 바뀌므로, 그때는 새 AIA URL에서 다시 받아
  이 파일과 `scripts/cnuhh_tls.py` 주석·이 표를 갱신합니다.
- `www.cnuhh.com`이 정상적으로 중간 인증서를 포함해 보내기 시작하면 이 파일과 `cnuhh_tls.py`는
  제거해도 됩니다.
