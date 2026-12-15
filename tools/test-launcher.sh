#!/bin/bash
# 학교 서버나 설치된 Wine에 접속하지 않는 실행기 회귀 검사
set -eu
cd "$(dirname "$0")/.."
/bin/bash -n mac/Resources/xpl.sh
exec python3 -IB tools/launcher-test/run.py
