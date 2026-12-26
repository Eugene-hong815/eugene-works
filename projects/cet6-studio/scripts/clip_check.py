# -*- coding: utf-8 -*-
"""排版体检：找出被裁切的内容（横向/纵向）以及横向溢出的页面。

用法：python scripts/clip_check.py [URL]
默认 http://127.0.0.1:8770/index.html
"""
from __future__ import annotations

import os
import sys
import time

from selenium import webdriver
from selenium.webdriver.edge.options import Options
from selenium.webdriver.edge.service import Service

BASE = sys.argv[1] if len(sys.argv) > 1 else os.environ.get("CLIP_URL", "http://127.0.0.1:8770/index.html")
ROUTES = ["#/today", "#/words", "#/words/map", "#/words/offline", "#/words/custom", "#/words/phrases",
          "#/words/full-study", "#/review", "#/essay", "#/essay/structure", "#/essay/prompts",
          "#/essay/patterns", "#/essay/figures", "#/essay/models", "#/translation",
          "#/translation/review", "#/translation/terms", "#/translation/expressions",
          "#/exam", "#/guide", "#/settings"]
WIDTHS = [1366, 768, 390]

PROBE = r"""
const out = {clipX: [], clipY: [], page: 0};
const sel = (e) => {
  let p = e.tagName.toLowerCase();
  if (e.id) return p + '#' + e.id;
  if (e.className && typeof e.className === 'string') {
    const c = e.className.trim().split(/\s+/).filter(x => x && x.length < 26).slice(0, 2).join('.');
    if (c) p += '.' + c;
  }
  const par = e.parentElement;
  if (par && par.tagName) p = par.tagName.toLowerCase() > 0 ? p : p;
  return p;
};
const visible = (e) => {
  const s = getComputedStyle(e);
  if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) return false;
  const r = e.getBoundingClientRect();
  return r.width > 1 && r.height > 1;
};
document.querySelectorAll('body *').forEach((e) => {
  if (!visible(e)) return;
  if (e.closest('canvas')) return;
  const s = getComputedStyle(e);
  const text = (e.textContent || '').trim();
  if (!text) return;
  const ellipsis = s.textOverflow === 'ellipsis' || (s.webkitLineClamp && s.webkitLineClamp !== 'none');
  if (e.scrollWidth > e.clientWidth + 2 && !ellipsis && s.whiteSpace !== 'nowrap' && s.overflowX === 'hidden') {
    out.clipX.push({ sel: sel(e), w: e.scrollWidth, c: e.clientWidth, t: text.slice(0, 26) });
  }
  if (e.scrollHeight > e.clientHeight + 3 && s.overflowY === 'hidden' && !ellipsis && e.clientHeight > 12 && e.children.length < 8) {
    out.clipY.push({ sel: sel(e), h: e.scrollHeight, c: e.clientHeight, t: text.slice(0, 22) });
  }
});
out.page = document.documentElement.scrollWidth - document.documentElement.clientWidth;
return out;
"""


def main():
    opt = Options()
    opt.add_argument("--headless=new")
    opt.add_argument("--disable-gpu")
    opt.add_argument("--no-sandbox")
    opt.add_argument("user-data-dir=%s" % os.path.join(os.environ.get("TEMP", "/tmp"), "edge-clip-check"))
    d = webdriver.Edge(service=Service(), options=opt)
    bad = 0
    try:
        for width in WIDTHS:
            d.set_window_size(width, 940)
            d.get(BASE)
            time.sleep(1.0)
            d.execute_script("try{navigator.serviceWorker.getRegistrations().then(r=>r.forEach(x=>x.unregister()))}catch(e){}")
            d.get(BASE)
            time.sleep(1.2)
            d.execute_script("App.store.setSetting('theme','light')")
            for route in ROUTES:
                d.execute_script("location.hash='%s'" % route)
                time.sleep(0.75)
                try:
                    res = d.execute_script(PROBE)
                except Exception as exc:  # noqa
                    print("ERR %s @%s %s" % (route, width, exc))
                    bad += 1
                    continue
                if not res:
                    continue
                cx = res.get("clipX") or []
                cy = res.get("clipY") or []
                if res.get("page", 0) > 1 or cx or cy:
                    print("\n[%d] %s  页面溢出=%s" % (width, route, res.get("page")), flush=True)
                    for item in cx[:4]:
                        print("   横向裁切 %-40s %s>%s  %s" % (item["sel"][:40], item["w"], item["c"], item["t"]), flush=True)
                    for item in cy[:6]:
                        print("   纵向裁切 %-40s %s>%s  %s" % (item["sel"][:40], item["h"], item["c"], item["t"]), flush=True)
                    bad += len(cx) + len(cy) + (1 if res.get("page", 0) > 1 else 0)
    finally:
        d.quit()
    print("\n裁切/溢出计数：%d" % bad)
    return 0 if bad == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
