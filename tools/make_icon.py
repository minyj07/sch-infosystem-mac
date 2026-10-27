"""앱 아이콘(mac/Icon/AppIcon.png, 1024x1024)을 만듭니다. 학교 로고는 쓰지 않습니다.

    python tools/make_icon.py

Pillow 와 한글 굵은 글꼴(윈도우: 맑은 고딕, macOS: Apple SD Gothic Neo)이 필요합니다.
"""
import os

from PIL import Image, ImageDraw, ImageFilter, ImageFont

SIZE = 1024
BODY = 824                       # macOS 아이콘 그리드: 1024 캔버스 안의 본체 크기
OFFSET = (SIZE - BODY) // 2
RADIUS = 185

FONT_CANDIDATES = [
    r"C:\Windows\Fonts\malgunbd.ttf",
    "/System/Library/Fonts/AppleSDGothicNeo.ttc",
]


def font(size):
    for path in FONT_CANDIDATES:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    raise SystemExit("한글 글꼴을 찾지 못했습니다.")


def main():
    # 세로 그라데이션 본체
    gradient = Image.new("RGB", (BODY, BODY))
    top, bottom = (24, 92, 196), (10, 42, 112)
    for y in range(BODY):
        t = y / (BODY - 1)
        color = tuple(round(a + (b - a) * t) for a, b in zip(top, bottom))
        ImageDraw.Draw(gradient).line([(0, y), (BODY, y)], fill=color)
    mask = Image.new("L", (BODY, BODY), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, BODY - 1, BODY - 1], RADIUS, fill=255)

    canvas = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    shadow = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle(
        [OFFSET, OFFSET + 12, OFFSET + BODY, OFFSET + BODY + 12], RADIUS, fill=(0, 0, 0, 90))
    canvas = Image.alpha_composite(canvas, shadow.filter(ImageFilter.GaussianBlur(14)))
    canvas.paste(gradient, (OFFSET, OFFSET), mask)

    draw = ImageDraw.Draw(canvas)
    # 창(윈도우) 모양: 엔진 화면을 상징
    win = [OFFSET + 150, OFFSET + 150, OFFSET + BODY - 150, OFFSET + 470]
    draw.rounded_rectangle(win, 36, fill=(255, 255, 255, 235))
    draw.rounded_rectangle([win[0], win[1], win[2], win[1] + 64], 36, fill=(255, 196, 64, 255))
    draw.rectangle([win[0], win[1] + 36, win[2], win[1] + 64], fill=(255, 196, 64, 255))
    for i in range(3):
        y = win[1] + 110 + i * 62
        draw.rounded_rectangle([win[0] + 50, y, win[2] - 50 - i * 90, y + 30], 15, fill=(24, 92, 196, 255))

    text = "종합정보"
    f = font(150)
    w = draw.textlength(text, font=f)
    draw.text(((SIZE - w) / 2, OFFSET + 520), text, font=f, fill=(255, 255, 255, 255))

    out = os.path.join(os.path.dirname(__file__), "..", "mac", "Icon", "AppIcon.png")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    canvas.save(out)
    print("saved", os.path.normpath(out))


if __name__ == "__main__":
    main()
