#!/usr/bin/env python3
"""TLS trust bundle for www.cnuhh.com (화순전남대학교병원), which omits its intermediate certificate.

2026-12-28 실측: www.cnuhh.com 은 리프 인증서만 내려 보내고 중간 인증서를 빠뜨려
`SSLCertVerificationError: unable to get local issuer certificate`로 실패한다.
빠진 중간 인증서는 리프 인증서의 Authority Information Access(CA Issuers)에 적힌
  http://crt.sectigo.com/SectigoPublicServerAuthenticationCADVR36.crt
(Sectigo Public Server Authentication CA DV R36)이며, 이 인증서의 발급자는
Sectigo Public Server Authentication Root R46으로 certifi 기본 루트 번들에 이미 들어 있다.

TLS 검증은 절대 끄지 않는다(verify=False 금지). certifi 루트 번들에 이 공식 중간 인증서만
덧붙인 PEM 번들을 만들어 verify= 인자로 넘긴다. 출처·SHA-256·유효기간은 ../certs/README.md 참조.
"""
import atexit
import os
import tempfile
from functools import lru_cache
from pathlib import Path

import certifi

INTERMEDIATE_CERT = (Path(__file__).resolve().parent.parent
                     / "certs" / "sectigo-public-server-authentication-ca-dv-r36.pem")


@lru_cache(maxsize=1)
def verify_bundle():
    """certifi 기본 CA 번들 + 화순 공식 중간 인증서를 합친 PEM 파일 경로를 돌려준다."""
    if not INTERMEDIATE_CERT.is_file():
        raise RuntimeError("Hwasun intermediate certificate missing: " + str(INTERMEDIATE_CERT))
    roots = Path(certifi.where()).read_bytes().rstrip() + b"\n"
    intermediate = INTERMEDIATE_CERT.read_bytes()
    if not intermediate.endswith(b"\n"):
        intermediate += b"\n"
    fd, path = tempfile.mkstemp(prefix="apuda-cnuhh-ca-", suffix=".pem")
    with os.fdopen(fd, "wb") as out:
        out.write(roots)
        out.write(intermediate)
    atexit.register(lambda: os.path.exists(path) and os.unlink(path))
    return path
