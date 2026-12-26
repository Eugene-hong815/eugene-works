# -*- coding: utf-8 -*-
"""全站视觉缺陷扫描：每条路由 × 多宽度 × 双主题，机械抓出可判定的美化 bug。

用法：python scripts/visual_sweep.py [--widths 1366,390] [--themes light,dark]
输出：docs/visual-sweep-<date>.md（问题账本）+ 控制台摘要

抓的是能被客观判定的那类问题，不替代肉眼：
  O1 横向溢出            O2 字号 < 11px           O3 触控目标过小
  O4 对比度不达 WCAG AA  O5 元素互相重叠          O6 内容被裁切
  O7 元素跑出视口        O8 空容器 / 零高可见块    O9 图片缺尺寸
"""
from __future__ import annotations

import argparse
import io
import json
import os
import subprocess
import sys
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from verify import ROUTES, WIDTHS  # noqa: E402

from selenium import webdriver
from selenium.webdriver.edge.options import Options

PROBE = r"""
return (function () {
  const vw = document.documentElement.clientWidth;
  const out = { O1: [], O2: [], O3: [], O4: [], O5: [], O6: [], O7: [], O8: [], O9: [], O10: [], O11: [] };
  const vis = (e) => {
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) return false;
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight * 4;
  };
  const label = (e) => {
    const c = (e.className && typeof e.className === 'string') ? '.' + e.className.trim().split(/\s+/).slice(0,2).join('.') : '';
    const t = (e.textContent || '').trim().replace(/\s+/g,' ').slice(0, 22);
    return e.tagName.toLowerCase() + c + (t ? ' “' + t + '”' : '');
  };
  const inChrome = (e) => !!e.closest('.sidebar, .bottom-nav, .mobile-top, .toast, [hidden]');

  // O1 横向溢出
  if (document.documentElement.scrollWidth > vw + 1) {
    const wide = Array.from(document.querySelectorAll('body *')).filter((e) => {
      if (!vis(e) || inChrome(e)) return false;
      const r = e.getBoundingClientRect();
      return r.right > vw + 1 && r.width > 8;
    }).slice(0, 3).map(label);
    out.O1.push({ n: document.documentElement.scrollWidth - vw, samples: wide });
  }

  const all = Array.from(document.querySelectorAll('body *')).filter((e) => !inChrome(e));

  // O2 字号过小（只看自己有直接文字的元素）
  all.forEach((e) => {
    const own = Array.from(e.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!own || !vis(e)) return;
    const fs = parseFloat(getComputedStyle(e).fontSize);
    if (fs < 11) out.O2.push({ sel: label(e), px: +fs.toFixed(2) });
  });

  // O3 触控目标。门槛必须跟项目自己的口径走，不能凭印象定：
  //   · 窄屏 40px —— refine.css §12「触控基准 40」是站点自定标准，44px 是我上一版
  //     凭 WCAG AAA 拍的，项目从没采用过，用它量会把 2000+ 个合规元素报成缺陷。
  //   · 宽屏 24px —— WCAG 2.2 SC 2.5.8（AA）的最小目标尺寸。
  //   · display:inline 一律豁免 —— SC 2.5.8 明确豁免「在句子中、尺寸由非目标文字的
  //     行高决定」的行内目标（a.tiny、正文里的 a）；强行撑大会打断正文节奏。
  //     .btn 是 inline-flex、.audio-pill 是 button，都不在豁免内，照量。
  //   · stretched-link（.essay-board-hit）与 skip-link 是刻意的模式，见 visual-standard §3。
  const need = vw <= 560 ? 40 : 24;
  all.forEach((e) => {
    const t = e.tagName.toLowerCase();
    const interactive = t === 'button' || t === 'a' || t === 'input' || t === 'select' || e.hasAttribute('data-action');
    if (!interactive || !vis(e) || e.closest('[hidden]')) return;
    const cs = getComputedStyle(e);
    if (cs.position === 'fixed' && e.offsetHeight < 5) return;
    if (cs.display === 'inline') return;
    if (e.classList.contains('skip-link') || e.classList.contains('essay-board-hit')) return;
    const r = e.getBoundingClientRect();
    if (r.width < need - 0.5 || r.height < need - 0.5) {
      out.O3.push({ sel: label(e), w: +r.width.toFixed(1), h: +r.height.toFixed(1), need: need });
    }
  });

  // O4 对比度
  /* 颜色解析必须同时吃 rgb() 和 color(srgb ...)：
     后者是 0–1 浮点，按 0–255 读会把整站背景算成近黑，
     于是把大量正常文字误报成 cr≈1（实测踩到）。alpha 要沿祖先链合成。 */
  const parse = (s) => {
    const str = String(s).trim();
    let m = /^rgba?\(([^)]+)\)$/.exec(str);
    if (m) {
      const p = m[1].split(/[\s,\/]+/).filter(Boolean).map(Number);
      if (p.length >= 3) return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
    }
    m = /^color\(\s*([a-z-]+)\s+([^)]+)\)$/.exec(str);
    if (m) {
      const p = m[2].split(/[\s\/]+/).filter(Boolean).map(Number);
      if (p.length >= 3) return [p[0] * 255, p[1] * 255, p[2] * 255, p.length > 3 ? p[3] : 1];
    }
    return null;
  };
  const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const over = (fg, alpha, bg) => [fg[0] * alpha + bg[0] * (1 - alpha),
                                   fg[1] * alpha + bg[1] * (1 - alpha),
                                   fg[2] * alpha + bg[2] * (1 - alpha)];
  const bgOf = (e) => {
    const stack = [];
    let n = e;
    while (n) { const c = parse(getComputedStyle(n).backgroundColor); if (c && c[3] > 0.01) stack.push(c); if (c && c[3] > 0.95) break; n = n.parentElement; }
    let acc = [255, 255, 255];
    for (let i = stack.length - 1; i >= 0; i--) {
      const c = stack[i];
      acc = over([c[0], c[1], c[2]], c[3], acc);
    }
    return acc;
  };
  const rgba = parse;
  all.forEach((e) => {
    const own = Array.from(e.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!own || !vis(e)) return;
    const fg = parse(getComputedStyle(e).color); if (!fg || fg[3] < 0.5) return;
    const bg = bgOf(e); if (!bg) return;
    const l1 = lum(fg), l2 = lum(bg);
    const cr = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const fs = parseFloat(getComputedStyle(e).fontSize);
    const fw = parseInt(getComputedStyle(e).fontWeight, 10) || 400;
    const large = fs >= 24 || (fs >= 18.66 && fw >= 700);
    if (cr < (large ? 3 : 4.5)) out.O4.push({ sel: label(e), cr: +cr.toFixed(2), need: large ? 3 : 4.5, px: +fs.toFixed(1) });
  });

  // O5 同级元素重叠（只抓明显：交叠面积占小者 >35%）
  Array.from(document.querySelectorAll('body *')).forEach((p) => {
    if (inChrome(p)) return;
    const kids = Array.from(p.children).filter((c) => vis(c) && getComputedStyle(c).position !== 'static');
    for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) {
      const a = kids[i].getBoundingClientRect(), b = kids[j].getBoundingClientRect();
      const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ox <= 4 || oy <= 4) continue;
      const inter = ox * oy, small = Math.min(a.width * a.height, b.width * b.height);
      if (small > 0 && inter / small > 0.35) {
        out.O5.push({ sel: label(kids[i]) + ' × ' + label(kids[j]), pct: +(inter / small * 100).toFixed(0) });
      }
    }
  });

  // O6 文字被裁切
  all.forEach((e) => {
    if (!vis(e)) return;
    const cs = getComputedStyle(e);
    const clips = /hidden|clip/.test(cs.overflow) && cs.textOverflow !== 'ellipsis' && !e.querySelector('canvas,svg,img');
    if (!clips) return;
    const own = Array.from(e.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!own) return;
    if (e.scrollWidth > e.clientWidth + 2) out.O6.push({ sel: label(e), over: e.scrollWidth - e.clientWidth });
  });

  // O7 跑出视口。两类合法情形必须排除，否则整屏都是假阳性：
  //   1. skip-link 是刻意移出视口的键盘入口；
  //   2. 祖先本身可横向滚动（筛选 chip 轨道、宽表格容器）——里面的元素
  //      超出视口是设计意图，页面级 scrollWidth 并不会被撑开。
  const scrollable = (e) => {
    let n = e.parentElement;
    while (n && n !== document.body) {
      const c = getComputedStyle(n);
      if (/auto|scroll/.test(c.overflowX + c.overflowY)) return true;
      n = n.parentElement;
    }
    return false;
  };
  all.forEach((e) => {
    if (e.classList.contains('skip-link')) return;
    if (!vis(e) || getComputedStyle(e).position === 'fixed') return;
    const r = e.getBoundingClientRect();
    if (r.width < 12 || r.height < 12) return;
    if (r.left < -8 || r.right > vw + 8) {
      if (scrollable(e)) return;
      out.O7.push({ sel: label(e), l: +r.left.toFixed(0), rt: +r.right.toFixed(0) });
    }
  });

  // O8 可见但空的面板
  Array.from(document.querySelectorAll('.panel, .card, section')).forEach((e) => {
    if (inChrome(e) || !vis(e)) return;
    const has = (e.textContent || '').trim().length > 0 || e.querySelector('img,canvas,svg,input,button');
    if (!has) out.O8.push({ sel: label(e) || e.className });
  });

  // O9 图片缺显式尺寸
  Array.from(document.querySelectorAll('img')).forEach((e) => {
    if (!e.getAttribute('width') && !e.getAttribute('height') && !/\d+(px|%)/.test(e.getAttribute('style') || '')) {
      out.O9.push({ sel: e.getAttribute('alt') || e.getAttribute('src') });
    }
  });

  // O10 容器有直接文字却没有内边距——.panel 基类不带 padding，
  //     组件漏写就会让文字贴到圆角边框上（本次实际踩到的 bug 类）
  /* 只查「自己就是一个容器」的元素：有自身背景或边框。
     裸 section 常是纯布局块、零内边距是对的，纳入检查会整屏假阳性。 */
  Array.from(document.querySelectorAll('.panel, .card, .ln-sec, section')).forEach((e) => {
    if (inChrome(e) || !vis(e)) return;
    const self = getComputedStyle(e);
    const hasBg = self.backgroundImage !== 'none' || !/rgba\(0, 0, 0, 0\)|transparent/.test(self.backgroundColor);
    const hasBorder = parseFloat(self.borderLeftWidth) > 0 || parseFloat(self.borderTopWidth) > 0;
    if (!e.classList.contains('panel') && !e.classList.contains('card') && !hasBg && !hasBorder) return;
    const direct = Array.from(e.children).some((c) =>
      c.tagName !== 'SCRIPT' && (c.textContent || '').trim().length > 0 && vis(c));
    if (!direct) return;
    const cs = getComputedStyle(e);
    const pt = parseFloat(cs.paddingTop) || 0, pl = parseFloat(cs.paddingLeft) || 0;
    if (pt < 6 || pl < 6) {
      out.O10.push({ sel: label(e).slice(0, 60), pt: +pt.toFixed(1), pl: +pl.toFixed(1) });
    }
  });

  // O11 子元素文字盒越出父容器内容盒（真实压边/重叠，不只是没留白）
  Array.from(document.querySelectorAll('.panel, .card')).forEach((p) => {
    if (inChrome(p) || !vis(p)) return;
    const pr = p.getBoundingClientRect(), cs = getComputedStyle(p);
    const inner = { l: pr.left + parseFloat(cs.paddingLeft || 0),
                    r: pr.right - parseFloat(cs.paddingRight || 0),
                    t: pr.top + parseFloat(cs.paddingTop || 0),
                    b: pr.bottom - parseFloat(cs.paddingBottom || 0) };
    Array.from(p.children).forEach((c) => {
      if (!vis(c) || !(c.textContent || '').trim()) return;
      const r = c.getBoundingClientRect();
      const over = Math.max(inner.l - r.left, r.right - inner.r, 0);
      if (over > 6) out.O11.push({ sel: label(c).slice(0, 56), over: +over.toFixed(1), in: label(p).slice(0, 30) });
    });
  });

  return out;
})();
"""


def serve():
    class H(SimpleHTTPRequestHandler):
        def __init__(self, *a, **kw):
            super().__init__(*a, directory=ROOT, **kw)

        def log_message(self, *a):
            pass

    httpd = ThreadingHTTPServer(("127.0.0.1", 0), H)
    th = threading.Thread(target=httpd.serve_forever, daemon=True)
    th.start()
    return httpd, "http://127.0.0.1:%d/index.html" % httpd.server_address[1]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--widths", default="1366,390")
    ap.add_argument("--themes", default="light,dark")
    ap.add_argument("--out", default="")
    args = ap.parse_args()
    widths = [int(w) for w in args.widths.split(",")]
    themes = args.themes.split(",")

    httpd, base = serve()
    opt = Options()
    for a in ("--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-sandbox",
              "--force-device-scale-factor=1"):
        opt.add_argument(a)
    drv = webdriver.Edge(options=opt)

    ledger = {}
    try:
        for route in ROUTES:
            for w in widths:
                for theme in themes:
                    # 必须用 CDP 覆盖视口：set_window_size 在 Windows Edge 上有最小宽度，
                    # 请求 320 实际拿到 ~494，会把大量元素误报成「跑出视口」
                    # （本机实测：假 320 报 308 处，真 320 是 0 处）。
                    drv.set_window_size(max(1200, w), 1100)
                    drv.execute_cdp_cmd("Emulation.setDeviceMetricsOverride",
                                        {"width": w, "height": 1100, "deviceScaleFactor": 1,
                                         "mobile": w <= 560})
                    drv.get(base + route)
                    time.sleep(1.1)
                    drv.execute_script("document.documentElement.setAttribute('data-theme','%s');" % theme)
                    time.sleep(0.35)
                    res = drv.execute_script(PROBE)
                    key = "%s @%d %s" % (route, w, theme)
                    hits = {k: v for k, v in res.items() if v}
                    if hits:
                        ledger[key] = hits
                    print("%-42s %s" % (key, " ".join("%s:%d" % (k, len(v)) for k, v in hits.items()) or "clean"),
                          flush=True)
    finally:
        drv.quit()
        httpd.shutdown()

    date = time.strftime("%Y-%m-%d")
    path = args.out or os.path.join(ROOT, "docs", "visual-sweep-%s.md" % date)
    codes = ["O1", "O2", "O3", "O4", "O5", "O6", "O7", "O8", "O9", "O10", "O11"]
    names = {"O1": "横向溢出", "O2": "字号<11px", "O3": "触控目标过小", "O4": "对比度不达标",
             "O5": "元素重叠", "O6": "文字被裁切", "O7": "跑出视口", "O8": "空面板", "O9": "图片缺尺寸",
             "O10": "容器无内边距", "O11": "文字越出内容盒"}
    totals = {c: 0 for c in codes}
    for hits in ledger.values():
        for c, v in hits.items():
            totals[c] += len(v)

    with io.open(path, "w", encoding="utf-8") as f:
        f.write("# 全站视觉缺陷扫描（%s）\n\n" % date)
        f.write("扫描 %d 条路由 × %s px × %s 主题。\n\n" % (len(ROUTES), "/".join(map(str, widths)), "/".join(themes)))
        f.write("| 码 | 问题 | 命中 |\n|---|---|---|\n")
        for c in codes:
            f.write("| %s | %s | %d |\n" % (c, names[c], totals[c]))
        f.write("\n## 逐页明细\n\n")
        for key in sorted(ledger):
            f.write("### %s\n\n" % key)
            for c in codes:
                for it in ledger[key].get(c, [])[:6]:
                    f.write("- **%s %s** `%s`\n" % (c, names[c], json.dumps(it, ensure_ascii=False)[:170]))
            f.write("\n")
    print("\n合计：" + " · ".join("%s %d" % (names[c], totals[c]) for c in codes if totals[c]))
    print("账本 -> %s" % path)


if __name__ == "__main__":
    main()
