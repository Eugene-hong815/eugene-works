# -*- coding: utf-8 -*-
"""按路由扫描页面标题层级，找出 h1→h3 这类跳级。

用法：python scripts/check_headings.py [路由…]
不传路由就扫 verify.ROUTES 里的全部路由。只看 .page 容器内的 h1–h6。
"""
from __future__ import annotations

import sys
import time

import verify


SCAN_JS = """
const page = document.querySelector('.page');
if (!page) return { ok: false, seq: [], why: 'no .page' };
const hs = Array.from(page.querySelectorAll('h1,h2,h3,h4,h5,h6'));
const seq = hs.map((h) => ({ lv: Number(h.tagName[1]), tag: h.tagName, text: (h.textContent || '').trim().slice(0, 28) }));
const skips = [];
let prev = 0;
seq.forEach((h, i) => {
  if (i === 0 && h.lv !== 1) skips.push(`首标题不是 h1（${h.tag}）`);
  if (prev && h.lv > prev + 1) skips.push(`${prev}→${h.lv}（${h.text}）`);
  prev = h.lv;
});
return { ok: skips.length === 0, seq, skips };
"""


def main():
    import os
    env_routes = os.environ.get("HEADING_ROUTES", "").strip()
    routes = sys.argv[1:] or (env_routes.split() if env_routes else verify.ROUTES)
    if os.environ.get("HEADING_ALL") == "1":
        routes = list(verify.ROUTES)
    httpd, base = verify.start_server()
    drv = verify.browser()
    bad = 0
    try:
        if os.environ.get("HEADING_ESSAY") == "1":
            drv.get(base + "#/essay")
            time.sleep(1.5)
            ids = drv.execute_script(
                "return (window.CET6_ESSAY && window.CET6_ESSAY.sections || []).map(function (s) { return s.id; })")
            routes = routes + ["#/essay/" + i for i in ids]
        for route in routes:
            drv.get(base + route)
            time.sleep(0.7)
            info = drv.execute_script(SCAN_JS)
            if not info:
                print("SKIP", route, "(无 .page)")
                continue
            mark = "OK  " if info["ok"] else "SKIP?"
            detail = " | ".join(h["tag"] + ":" + h["text"] for h in info["seq"])
            if info["ok"]:
                print("OK  ", route, "→", detail[:160])
            else:
                bad += 1
                print("FAIL", route)
                print("      seq:", detail[:220])
                for s in info.get("skips") or [info.get("why", "未知")]:
                    print("      skip:", s)
    finally:
        drv.quit()
        httpd.shutdown()
    print("\n=== 跳级页面 %d 个 ===" % bad)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.exit(main())
