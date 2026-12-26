# -*- coding: utf-8 -*-
"""把源码目录里的静态资源同步到 dist/，只覆盖公开文件。

用法：python scripts/build_dist.py [--stage <cet6-site 路径>]

--stage 会同时把 dist/ 复制到 <site>/dist、functions/ 复制到 <site>/functions，
这是发布前的两步（functionDirectory 解析的是 <site>/functions，漏了会静默发旧函数）。
"""
from __future__ import annotations

import argparse
import io
import os
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, "dist")
PUBLIC_DIRS = ["assets", "audio", "css", "data", "downloads", "icons", "js", "licenses"]
PUBLIC_FILES = ["index.html", "manifest.webmanifest", "sw.js", "favicon.ico", "robots.txt", "sitemap.xml"]
SKIP_EXT = {".map", ".tsbuildinfo"}
SKIP_NAME = {".DS_Store", "Thumbs.db"}


def sync_tree(src, dst):
    copied = 0
    for dirpath, dirnames, filenames in os.walk(src):
        dirnames[:] = [d for d in dirnames if d not in ("node_modules", ".git")]
        rel = os.path.relpath(dirpath, src)
        target = dst if rel == "." else os.path.join(dst, rel.replace(os.sep, "/"))
        os.makedirs(target, exist_ok=True)
        for name in filenames:
            if name in SKIP_NAME or os.path.splitext(name)[1] in SKIP_EXT:
                continue
            s = os.path.join(dirpath, name)
            d = os.path.join(target, name)
            if os.path.exists(d) and os.path.getsize(d) == os.path.getsize(s) \
                    and os.path.getmtime(d) >= os.path.getmtime(s):
                continue
            shutil.copy2(s, d)
            copied += 1
    return copied


def prune(dst, keep_dirs, keep_files):
    """删掉 dist 里不再属于公开集合的顶层条目。"""
    removed = []
    if not os.path.isdir(dst):
        return removed
    for name in os.listdir(dst):
        path = os.path.join(dst, name)
        if os.path.isdir(path):
            if name not in keep_dirs:
                shutil.rmtree(path)
                removed.append(name + "/")
        elif name not in keep_files:
            os.remove(path)
            removed.append(name)
    return removed


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--stage", help="cet6-site 目录，同步 dist 与 functions 两处")
    args = ap.parse_args()

    os.makedirs(DIST, exist_ok=True)
    total = 0
    for name in PUBLIC_DIRS:
        src = os.path.join(ROOT, name)
        if not os.path.isdir(src):
            print("跳过缺失目录 %s" % name)
            continue
        n = sync_tree(src, os.path.join(DIST, name))
        total += n
        print("%-10s %d 个文件" % (name, n))
    for name in PUBLIC_FILES:
        src = os.path.join(ROOT, name)
        if os.path.exists(src):
            shutil.copy2(src, os.path.join(DIST, name))
            total += 1
    removed = prune(DIST, set(PUBLIC_DIRS), set(PUBLIC_FILES))
    print("合计复制 %d 个文件%s" % (total, "；清理 %s" % ", ".join(removed) if removed else ""))

    if args.stage:
        site = args.stage
        if not os.path.isdir(site):
            print("站点目录不存在：%s" % site, file=sys.stderr)
            return 1
        dst = os.path.join(site, "dist")
        n = sync_tree(DIST, dst)
        # 说明：functions 不在 dist 的保留清单里——functionDirectory 解析的是 <site>/functions，
        # dist/functions 只是历史残留，留着会把旧版后端源码打进发布物（不服务，但在压缩包里）。
        prune(dst, set(PUBLIC_DIRS), set(PUBLIC_FILES))
        fn_src = os.path.join(ROOT, "functions")
        fn_dst = os.path.join(site, "functions")
        os.makedirs(fn_dst, exist_ok=True)
        n2 = sync_tree(fn_src, fn_dst)
        print("发布副本：dist 同步 %d 个、functions 同步 %d 个" % (n, n2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
