#!/bin/bash
# 학교 서버나 설치된 Wine에 접속하지 않는 실행기 회귀 검사
set -eu
cd "$(dirname "$0")/.."
/bin/bash -n mac/Resources/xpl.sh

ui_pid=
if [ "$(uname -s)" = Darwin ]; then
    /bin/bash tools/launcher-test/test-ui.sh &
    ui_pid=$!
fi
status=0
python3 -IB tools/launcher-test/run.py || status=$?
if [ -n "$ui_pid" ]; then wait "$ui_pid" || status=$?; fi
exit "$status"
