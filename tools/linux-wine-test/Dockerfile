# macOS용 Wine(Gcenx wine-stable, WoW64 빌드)과 같은 방식으로 빌드된 Arch Linux Wine 으로
# xpl.sh 와 XPLATFORM 엔진을 검증하는 테스트 환경입니다. (가상 디스플레이 Xvfb + 스크린샷)
FROM archlinux:latest
# macOS 빌드에는 wine-gecko/wine-mono 가 내장돼 있으므로 테스트 환경에도 같이 설치합니다.
RUN pacman -Syu --noconfirm --needed wine wine-gecko wine-mono perl xorg-server-xvfb xorg-xwininfo xdotool imagemagick \
        cabextract unzip curl glibc-locales ttf-dejavu \
 && pacman -Scc --noconfirm
ENV LANG=ko_KR.UTF-8 LC_ALL=ko_KR.UTF-8 DISPLAY=:99
WORKDIR /src
