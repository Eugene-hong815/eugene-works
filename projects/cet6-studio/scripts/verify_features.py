#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""只跑页内功能断言（verify.py 的快速子集）。

正控制要反复"改一处、看哪条红"，全量 verify.py 一轮要几分钟，这里只启浏览器 + 跑断言，
通常十几秒出结果。断言实现（scripts/verify_assertions.js）和被测代码都是从磁盘现读，
所以改完 js/css/data 直接再跑一次就行，不用先构建。

用法：
  python scripts/verify_features.py                 # 跑全部页内断言
  python scripts/verify_features.py --grep 六级新增   # 全跑，但只打印标题含该词的行
  VERIFY_URL=... python scripts/verify_features.py  # 对线上跑同一套断言
"""
import io
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import verify as V  # noqa: E402


def main():
    grep = None
    if "--grep" in sys.argv:
        grep = sys.argv[sys.argv.index("--grep") + 1]
    external = os.environ.get("VERIFY_URL")
    httpd = None
    if external:
        base = external
    else:
        httpd, base = V.start_server()
    drv = V.browser()
    try:
        V.check_features(drv, base)
        V.check_translation_mobile(drv, base)
        V.check_word_loop_mobile(drv, base)
        V.check_study_ultrawide(drv, base)
    finally:
        drv.quit()
        if httpd:
            httpd.shutdown()
    failed = [(n, d) for n, ok, d in V.results if not ok]
    shown = [(n, d) for n, ok, d in V.results if not grep or grep in n]
    for n, d in shown:
        print(n, "->", d[:200])
    print("=== 页内断言 %d 项，失败 %d ===" % (len(V.results) - 1, len(failed)))
    for n, d in failed:
        print("  FAIL", n, "->", (d or "")[:220])
    return 1 if failed else 0


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass
    raise SystemExit(main())
