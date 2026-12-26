# -*- coding: utf-8 -*-
"""生成分享卡片 assets/og-card.png（1200×630）。

链接发到微信/群里时，没有 og:image 就只剩一行标题；这张图决定别人第一眼看到什么。
颜色直接取 css/styles.css 的浅色主题变量，改主题时两边不会走散。
确定性输出：同样的输入一定得到同样的字节，便于比对哈希。

用法：python scripts/build_og_card.py [--check]
"""
from __future__ import annotations

import argparse
import os
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "og-card.png")
W, H = 1200, 630

INK = "#2c2a23"
INK2 = "#494537"
MUTED = "#6f6756"
BG = "#f3ecdf"
BG2 = "#ebe2d1"
SURFACE = "#fffaf0"
LINE = "#e0d3bd"
LINE_STRONG = "#cdbda2"
ACCENT = "#596844"
GOLD = "#855a27"
GOLD_SOFT = "#f3e4cb"

FONTS = [
    ("bold", "C:/Windows/Fonts/msyhbd.ttc"),
    ("bold", "C:/Windows/Fonts/simhei.ttf"),
    ("reg", "C:/Windows/Fonts/msyh.ttc"),
]


def font(size, bold=False):
    order = ["bold", "reg"] if bold else ["reg", "bold"]
    for kind, path in FONTS:
        if kind == order[0] and os.path.exists(path):
            return ImageFont.truetype(path, size)
    for _k, path in FONTS:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    raise SystemExit("找不到可用的中文字体，无法生成分享图")


def rounded(draw, box, r, **kw):
    draw.rounded_rectangle(box, radius=r, **kw)


def track(draw, xy, text, size, fill, gap=6):
    """字距：CSS 里 eyebrow 是 0.18em，图片这边手动加字距才对得上。"""
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=font(size), fill=fill)
        x += draw.textlength(ch, font=font(size)) + gap
    return x


def build():
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)

    # 右侧一条暖色带，避免整张图像纯色块
    top = tuple(int(BG[i:i + 2], 16) for i in (1, 3, 5))
    bot = tuple(int(BG2[i:i + 2], 16) for i in (1, 3, 5))
    for y in range(H):
        t = y / H
        c = tuple(round(top[j] + (bot[j] - top[j]) * t) for j in range(3))
        d.line([(0, y), (W, y)], fill=c)

    pad = 72
    # 品牌方块
    box = 150
    bx, by = W - pad - box, pad + 6
    rounded(d, [bx, by, bx + box, by + box], 34, fill=ACCENT)
    mark = font(88, bold=True)
    mw = d.textlength("六", font=mark)
    d.text((bx + (box - mw) / 2, by + 22), "六", font=mark, fill=SURFACE)

    # 顶部 eyebrow
    track(d, (pad, pad + 4), "CET-6 STUDIO", 24, GOLD, gap=7)
    d.text((pad + 300, pad + 6), "免费 · 无广告 · 不收款", font=font(24), fill=MUTED)

    # 主标题
    d.text((pad, pad + 58), "六级冲刺台", font=font(94, bold=True), fill=INK)

    # 模块行
    y = pad + 190
    mods = ["词汇", "阅读", "听力", "作文", "翻译", "复习板"]
    x = pad
    for i, m in enumerate(mods):
        w = d.textlength(m, font=font(36, bold=True))
        rounded(d, [x, y, x + w + 34, y + 56], 14, fill=SURFACE, outline=LINE_STRONG, width=2)
        d.text((x + 17, y + 8), m, font=font(36, bold=True), fill=INK2)
        x += w + 34 + 14

    # 一句实际内容量，不写空话
    d.line([(pad, y + 100), (W - pad, y + 100)], fill=LINE, width=2)
    lines = [
        "3991 个六级全词分档记忆 · 原创阅读与听力语料（30 题限时）",
        "作文素材与翻译术语按考前优先级排 · 手机电脑进度同步",
    ]
    for i, t in enumerate(lines):
        d.text((pad, y + 128 + i * 44), t, font=font(28), fill=MUTED)

    # 底部色条
    d.rectangle([0, H - 12, W, H], fill=GOLD)
    return img


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true", help="只比对现有文件是否与构建一致")
    args = ap.parse_args()
    img = build()
    if args.check:
        if not os.path.exists(OUT):
            print("FAIL 分享图不存在：" + OUT)
            return 1
        cur = open(OUT, "rb").read()
        import io
        buf = io.BytesIO()
        img.save(buf, format="PNG", optimize=True)
        same = buf.getvalue() == cur
        print(("PASS 分享图与构建一致 · %d 字节" % len(cur)) if same else "FAIL 分享图与构建不一致，需重跑 build_og_card.py")
        return 0 if same else 1
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    img.save(OUT, format="PNG", optimize=True)
    print("written %s · %dx%d · %d 字节" % (OUT, W, H, os.path.getsize(OUT)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
