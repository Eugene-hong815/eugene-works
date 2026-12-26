# -*- coding: utf-8 -*-
"""六级冲刺台一键回归：语法检查 + 数据校验 + 路由冒烟 + 功能断言 + 函数单测。

用法：python scripts/verify.py            （自动起本地静态服务，跑完自动关）
环境变量 VERIFY_URL 可指向已运行的服务（例如线上地址）以做线上回归。
"""
from __future__ import annotations

import glob
import io
import json
import os
import re
import socket
import subprocess
import sys
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROUTES = ["#/today", "#/last-night", "#/words", "#/words/map", "#/words/library", "#/words/full-study", "#/words/offline", "#/words/custom",
          "#/words/phrases", "#/words/usage", "#/words/usage/drill", "#/words/loop", "#/review", "#/essay", "#/essay/structure", "#/essay/prompts", "#/essay/teacher-types", "#/essay/patterns",
          "#/essay/sentence-upgrade", "#/listening", "#/listening/drill", "#/listening/signals",
          "#/listening/intensive", "#/listening/intensive/c1", "#/listening/mock",
          "#/translation", "#/translation/review", "#/translation/terms", "#/translation/expressions",
          "#/reading", "#/reading/drill",
          "#/exam", "#/exam/rules", "#/exam/sources", "#/guide", "#/settings"]
WIDTHS = [1366, 1024, 768, 390, 320]
IGNORE_LOG = ("favicon", "manifest", "Service Worker", "DevTools", "Download the_freq")

results = []


def record(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + name + (("  -> " + detail) if detail else ""), flush=True)


def free_port():
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    port = s.getsockname()[1]
    s.close()
    return port


class Quiet(SimpleHTTPRequestHandler):
    """本地测试服务器，带字节区间支持。

    SimpleHTTPRequestHandler 不处理 Range，音频按句 seek 会静默失败
    （currentTime 停在 0），线上 CDN 是支持区间的——不支持就会让精听的
    句级定位在本地被误判为坏，或在本地测不出问题。
    """

    def log_message(self, *a):
        pass

    def send_head(self):
        path = self.translate_path(self.path)
        if not os.path.isfile(path):
            return SimpleHTTPRequestHandler.send_head(self)
        size = os.path.getsize(path)
        rng = self.headers.get("Range")
        start, end, partial = 0, size - 1, False
        if rng and rng.startswith("bytes="):
            a, _, b = rng[6:].partition("-")
            try:
                start = int(a) if a else 0
                end = min(int(b), size - 1) if b else size - 1
            except ValueError:
                start, end = 0, size - 1
            partial = True
            if start >= size or start > end:
                self.send_error(416, "Requested Range Not Satisfiable")
                return None
        try:
            f = open(path, "rb")
        except OSError:
            self.send_error(404, "File not found")
            return None
        if start:
            f.seek(start)
        self._range_left = end - start + 1 if partial else None
        self.send_response(206 if partial else 200)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(end - start + 1))
        if partial:
            self.send_header("Content-Range", "bytes %d-%d/%d" % (start, end, size))
        self.end_headers()
        return f

    def copyfile(self, source, outputfile):
        left = getattr(self, "_range_left", None)
        if left is None:
            return SimpleHTTPRequestHandler.copyfile(self, source, outputfile)
        while left > 0:
            chunk = source.read(min(64 * 1024, left))
            if not chunk:
                break
            left -= len(chunk)
            outputfile.write(chunk)


def start_server():
    port = free_port()
    os.chdir(ROOT)
    httpd = ThreadingHTTPServer(("127.0.0.1", port), Quiet)
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, "http://127.0.0.1:%d/index.html" % port


CHILD_ENV = dict(os.environ, PYTHONIOENCODING="utf-8", PYTHONUTF8="1")


def run(cmd):
    p = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True,
                       encoding="utf-8", errors="replace", env=CHILD_ENV)
    return p.returncode, (p.stdout or "") + (p.stderr or "")


def check_syntax():
    files = []
    for folder in ("js", "data"):
        files += [folder + "/" + f for f in sorted(os.listdir(os.path.join(ROOT, folder))) if f.endswith(".js")]
    files.append("sw.js")
    bad = []
    for f in files:
        code, err = run(["node", "--check", f])
        if code != 0:
            bad.append(f + ": " + err.strip().splitlines()[-1] if err.strip() else f)
    record("语法检查（%d 个 js）" % len(files), not bad, "; ".join(bad[:4]))


def check_markup():
    """index.html 静态体检：属性引号不能错位、引用的脚本必须存在、导航必须都能路由。"""
    import html.parser
    import re as _re
    src = io.open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    swallowed = _re.findall(r'(\w+(?:-\w+)*)="[^"]*?\s(?:id|class|data-[\w-]+|aria-[\w-]+)=', src)
    missing_js = [m for m in _re.findall(r'<script src="([^"]+)"', src)
                  if not m.startswith("http") and not os.path.exists(os.path.join(ROOT, m))]
    missing_css = [m for m in _re.findall(r'<link[^>]+href="([^"]+)"', src)
                   if not m.startswith("http") and not m.endswith(".ico") and not os.path.exists(os.path.join(ROOT, m))]

    class Grab(html.parser.HTMLParser):
        def __init__(self):
            html.parser.HTMLParser.__init__(self)
            self.ids = set()
            self.navs = []
            self.actions = []

        def handle_starttag(self, tag, attrs):
            d = dict(attrs)
            if d.get("id"):
                self.ids.add(d.get("id"))
            if d.get("data-nav"):
                self.navs.append(d.get("data-nav"))
            if d.get("data-action"):
                self.actions.append(d.get("data-action"))

    g = Grab()
    g.feed(src)
    # 外壳上被 JS 直接取用的静态节点：名字写错或引号错位都会静默失效
    shell = {"syncStatusBtn": "sync-now", "syncStatusText": None, "app": None}

    record("index.html 属性未错位（引号吞属性）", not swallowed, str(swallowed[:2]))
    record("index.html 引用的脚本/样式都在", not (missing_js or missing_css),
           "js=%s css=%s" % (missing_js[:2], missing_css[:2]))
    # 反向闸：站内每个 js 都要被 index.html 引用。
    # 只查「引用的是不是都在」会漏掉另一半——生成出来却没人加载的数据文件
    # 既白占发布包体积，又让人误以为内容已经上线（v103 自检轮实际踩过）。
    html_src = io.open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    orphans = []
    for sub in ("js", "data"):
        d = os.path.join(ROOT, sub)
        if not os.path.isdir(d):
            continue
        for name in sorted(os.listdir(d)):
            if name.endswith(".js") and ("%s/%s" % (sub, name)) not in html_src:
                orphans.append("%s/%s" % (sub, name))
    record("没有未被引用的 js/data 脚本（孤儿产物不进发布包）", not orphans,
           "孤儿=%s" % orphans[:4] if orphans else "js 与 data 全部被 index.html 引用")
    NAV_KEYS = ["today", "review", "words", "essay", "translation", "listening", "reading"]
    missing_navs = [k for k in NAV_KEYS if g.navs.count(k) != 2]
    record("导航项都在（侧栏 + 底栏各 7，含阅读）", not missing_navs and len(set(g.navs)) == 7,
           "缺/重复=%s · 实际=%s" % (missing_navs, ",".join(sorted(set(g.navs)))))
    gone = [k for k in shell if k not in g.ids]
    record("外壳关键节点都在（同步按钮 / 状态文字 / 容器）", not gone, "缺 %s" % gone[:3])
    record("同步按钮带 data-action", "sync-now" in g.actions, "actions=%d" % len(g.actions))


def check_public_meta():
    """公开交付面：canonical / CSP / referrer / favicon / robots / sitemap，
    以及公开 JS 与数据里不再出现词书品牌和导出来源。"""
    import re as _re
    src = io.open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    canonical = "https://cet6-studio-xjhyffqaiil.qoder.zone/" in src and 'rel="canonical"' in src
    csp = 'http-equiv="Content-Security-Policy"' in src and "default-src 'self'" in src
    referrer = 'name="referrer"' in src and "strict-origin-when-cross-origin" in src
    files = {name: io.open(os.path.join(ROOT, name), encoding="utf-8").read()
             for name in ("robots.txt", "sitemap.xml") if os.path.exists(os.path.join(ROOT, name))}
    missing = [name for name in ("favicon.ico", "robots.txt", "sitemap.xml")
               if not os.path.exists(os.path.join(ROOT, name))]
    sitemap_ok = "sitemap.xml" in files and "https://cet6-studio-xjhyffqaiil.qoder.zone/" in files["sitemap.xml"]
    robots_ok = "robots.txt" in files and "Sitemap:" in files["robots.txt"]
    record("公开元数据（canonical / CSP / referrer / favicon / robots / sitemap）",
           canonical and csp and referrer and sitemap_ok and robots_ok and not missing,
           "canonical=%s csp=%s referrer=%s 缺=%s" % (canonical, csp, referrer, missing))

    banned = ("不背单词", "词根联想记忆法", "乱序版", "bbdc", "用户个人导出", "你的批改档案", "用户讲义", "用户提供的《英语写作》")
    hits = []
    for folder in ("js", "data"):
        for name in sorted(os.listdir(os.path.join(ROOT, folder))):
            if not name.endswith(".js"):
                continue
            text = io.open(os.path.join(ROOT, folder, name), encoding="utf-8").read()
            for word in banned:
                if word in text:
                    hits.append(folder + "/" + name + ":" + word)
    record("公开代码不再出现词书品牌与导出来源", not hits, "命中=%s" % hits[:4])


def check_cache():
    """回访成本闸：首屏 3.8 MB 静态资源不能每次都等网络。

    只查源码结构，不查运行时——本地跑的是 http，Service Worker 装不上，
    真正的「二次加载走缓存」要到线上 https 才验（见 docs 发布账本）。
    """
    def read(rel):
        p = os.path.join(ROOT, rel)
        return io.open(p, encoding="utf-8").read() if os.path.exists(p) else ""

    ver = re.search(r'CET6_VERSION\s*=\s*"(\d+)"', read("js/version.js"))
    record("cache: 版本号在 js/version.js 单点定义", bool(ver), ver.group(1) if ver else "没读到")
    html = read("index.html")
    record("cache: index.html 装载 version.js", 'src="js/version.js"' in html, "")
    sw = read("sw.js")
    derived = ('importScripts("js/version.js")' in sw and '"cet6-v" + self.CET6_VERSION' in sw)
    hardcoded = re.search(r'const CACHE\s*=\s*"cet6-v\d', sw)
    record("cache: 缓存名由版本号派生（不写死）", derived and not hardcoded,
           "写死在 sw.js" if hardcoded else ("没引 version.js" if not derived else ""))
    record("cache: 静态资源先给缓存再后台刷新",
           "event.waitUntil(refresh)" in sw and "cache.match(req)" in sw and "if (hit) return hit" in sw, "")
    nav = re.search(r'navigate[\s\S]{0,400}?fetch\(req\)\.then\(\(res\)[\s\S]{0,200}?\.catch', sw)
    record("cache: 页面本体 network-first、失败才回缓存", bool(nav),
           "没找到导航分支" if not nav else "")
    record("cache: 字节区间请求不进缓存（精听 seek 直连）", 'req.headers.has("range")' in sw, "")
    record("cache: 同步接口不进缓存", 'indexOf("/functions")' in sw, "")
    record("cache: 断网时不用 index.html 顶替脚本", "ignoreSearch" in sw, "")
    dist = read(os.path.join("dist", "sw.js"))
    if dist:
        record("cache: dist/sw.js 与源一致（改动后要重新打包）", dist == sw,
               "dist 还是旧缓存名" if dist and dist != sw else "")


def check_session():
    """场次化闸：考试日只能是用户的一个设置，不能是散在文案里的常量。"""
    def read(rel):
        p = os.path.join(ROOT, rel)
        return io.open(p, encoding="utf-8").read() if os.path.exists(p) else ""

    stale = []
    for folder in ("js", "data"):
        for name in sorted(os.listdir(os.path.join(ROOT, folder))):
            if not name.endswith(".js"):
                continue
            text = read(folder + "/" + name)
            if "App.EXAM_DATE" in text or "App.EXAM_LABEL" in text:
                stale.append(folder + "/" + name + " 仍引用 App.EXAM_*")
    record("session: 没有残留的 App.EXAM_DATE / EXAM_LABEL 引用", not stale, "; ".join(stale[:3]))

    md = []
    for rel in (["index.html"] + ["js/" + n for n in sorted(os.listdir(os.path.join(ROOT, "js"))) if n.endswith(".js")]
                + ["data/" + n for n in sorted(os.listdir(os.path.join(ROOT, "data"))) if n.endswith(".js")]):
        text = read(rel)
        body = "\n".join(l for l in text.splitlines() if "12·12" in l and not l.strip().startswith(("*", "//", "/*")))
        if "12·12" in body:
            md.append(rel)
    record("session: 写死的 12·12 文案已清零", not md, "命中 " + ", ".join(md[:4]))

    store = read("js/store.js")
    need = ["App.SESSIONS", "App.examDate = function", "App.examMD", "App.examLabel", "App.weekRange",
            'examDate: ""']
    record("session: 场次层在 store.js 单点定义", all(k in store for k in need),
           "缺 " + ", ".join(k for k in need if k not in store))
    html = read("index.html")
    record("session: index.html 静态骨架不写考试日", "12·12" not in html and "2026-12-12" not in html, "")
    app = read("js/app.js")
    record("session: 设置页有场次选择器", 'data-action="set-exam-date"' in app and 'id="examDateInput"' in app, "")
    facts = read("js/exam-facts.js")
    record("session: 考试信息页显示目标场次而非旧场次", "目标场次" in facts and "App.examLabel()" in facts, "")
    route = read("data/essay-corpus.js") + read("data/essay-streamline.js")
    record("session: 6 周路线标题不带固定场次", "到 12·12" not in route, "")
    print_src = read("printables/templates/essay.html") + read("printables/essay.html") + read("scripts/export_print_data.js")
    record("session: 纸质册子的路线周次用相对说法", "考前第" in print_src and "到 12·12" not in print_src, "")


def check_rights():
    """版权与来源闸：页面上的声明必须和仓库里真实放了什么一致。

    这一批的起因是站内写着「不收录任何真题原文」，而 data/paper-sets 里放着
    39 套回忆版题面——声明与内容相反比不放更糟。所以这里同时钉两头：
    假声明不许回来，真实标注不许被删。
    """
    def read(rel):
        p = os.path.join(ROOT, rel)
        return io.open(p, encoding="utf-8").read() if os.path.exists(p) else ""

    lies = ("站点不存原文", "不存也不发", "不收录任何真题原文", "取自试卷本身", "语料来自试卷本身")
    hits = []
    for folder in ("js", "data"):
        for name in sorted(os.listdir(os.path.join(ROOT, folder))):
            if not name.endswith(".js"):
                continue
            rel = folder + "/" + name
            text = read(rel) if not os.path.isdir(os.path.join(ROOT, rel)) else ""
            for sub in ("",):
                for phrase in lies:
                    if phrase in text:
                        hits.append(rel + " 仍写着「" + phrase + "」")
    for rel in ("index.html", "scripts/build_paper_sets.py", "scripts/build_real_papers.py",
                "scripts/export_print_data.js", "printables/templates/essay.html"):
        text = read(rel)
        for phrase in lies:
            if phrase in text:
                hits.append(rel + " 仍写着「" + phrase + "」")
    record("rights: 与内容冲突的旧声明已清干净", not hits, "; ".join(hits[:3]))

    led = read("data/source-ledger.js")
    record("rights: 来源账本如实写了回忆版口径",
           "考生回忆版" in led and "公益不等于没有版权" in led and "非官方授权" in led, "")
    cov = re.findall(r'\{\s*scope:', led)
    record("rights: 收录范围表至少覆盖六类内容", len(cov) >= 6, str(len(cov)) + " 类")
    record("rights: 写明刻意没放的东西", "刻意没放" in led and "听力原文" in led, "")
    record("rights: 权利人处理口径成文", led.count('"核实归属后下架') >= 1 and "takedown:" in led, "")
    record("rights: 反馈入口在账本里单点配置为 GitHub Issue", "contact:" in led and "issues/new" in led, "")

    record("rights: 每页页脚带版权行", "App.siteFoot" in read("js/store.js") and "App.siteFoot()" in read("js/app.js"), "")
    src = read("js/exam-facts.js")
    record("rights: 来源页渲染收录范围与反馈指引", "fx-cov-grid" in src and "fx-takedown" in src and "设置页" in src, "")
    setg = read("js/app.js")
    record("rights: 设置页有可用的 GitHub Issue 反馈入口",
           'data-action="rights-open"' in setg and "issues/new" in setg, "")

    sets = sorted(glob.glob(os.path.join(ROOT, "data", "paper-sets", "*.js")))
    bad = [os.path.basename(f) for f in sets
           if "origin" in io.open(f, encoding="utf-8").read()
           and "回忆版" not in io.open(f, encoding="utf-8").read()]
    record("rights: 每套卷的 origin 标明回忆版（%d 套）" % len(sets), bool(sets) and not bad, "缺 " + ", ".join(bad[:3]))
    rd = read("js/reading-drill.js") + read("js/paper-sets.js")
    record("rights: 做题页说清语料是谁写的", "非官方发布稿" in rd and "不提供任何下载" in rd, "")


def check_site_foot(drv, base):
    """页脚版权行必须每页都在，且窄屏不新增横向溢出。

    放在路由冒烟之后单独跑：那一轮已经在查溢出，但它不针对页脚——
    页脚是新加的元素，长句在 320px 上最容易顶出容器。
    """
    missing, overflow = [], []
    for width in (1366, 320):
        set_viewport(drv, width, 900)
        for route in ROUTES:
            drv.get(base + route)
            time.sleep(0.4)
            res = drv.execute_script("""
              const f = document.querySelector('.site-foot');
              if (!f) return { ok: false };
              const de = document.documentElement;
              const b = f.getBoundingClientRect();
              return { ok: true, over: b.right > de.clientWidth + 2 || f.scrollWidth > de.scrollWidth + 2,
                       text: (f.textContent || '').replace(/\\s+/g, ' ').trim().length };
            """)
            tag = "%s@%d" % (route, width)
            if not res or not res.get("ok"):
                missing.append(tag)
            elif res.get("over"):
                overflow.append(tag)
            elif width == 1366 and route == ROUTES[0] and res.get("text", 0) < 40:
                missing.append(tag + "(内容太短)")
    record("页脚版权行：全路由都在（%d 路由 × 2 宽）" % len(ROUTES), not missing, "; ".join(missing[:4]))
    record("页脚版权行：窄屏不顶出容器", not overflow, "; ".join(overflow[:4]))


def check_share():
    """分享就绪闸：引导只弹一次，播报不得带出任何身份或凭证。"""
    def read(rel):
        q = os.path.join(ROOT, rel)
        return io.open(q, encoding="utf-8").read() if os.path.exists(q) else ""

    ob = read("js/onboard.js")
    html = read("index.html")
    record("share: 引导模块在且被装载", "App.onboard" in ob and 'src="js/onboard.js"' in html, "")
    record("share: 引导三步齐全且每步都能跳",
           ob.count("ob-step") >= 3 and "guide-done" in ob and "guide-next" in ob, "")
    record("share: 只弹一次的标记落在设置层", "seenGuide" in read("js/store.js") and "seenGuide" in ob, "")
    record("share: 播报从当日统计派生", "statsFor" in ob and "examMD" in ob and "App.SITE_URL" in ob, "")
    record("share: 播报代码不引用联系方式与同步码",
           "contact" not in ob and "getSync" in ob and "syncCode" not in ob, "")
    record("share: 今日页有播报入口", 'data-action="share-report"' in read("js/app.js"), "")


def check_type_floor():
    """字号下限口径：任何 CSS 里 font-size 的计算值都不许低于 11px。
    运行时那道的探针只覆盖当前渲染出来的页面，这条静态扫描管住没被走到的分支。"""
    bad = []
    for name in sorted(os.listdir(os.path.join(ROOT, "css"))):
        if not name.endswith(".css"):
            continue
        text = io.open(os.path.join(ROOT, "css", name), encoding="utf-8").read()
        for m in re.finditer(r"([^{}]+)\{([^}]*)\}", text):
            sel = m.group(1).strip().split("\n")[-1].strip()
            for fm in re.finditer(r"font-size:\s*([0-9.]+)(px|em|rem)", m.group(2)):
                val, unit = float(fm.group(1)), fm.group(2)
                px = val if unit == "px" else val * 16
                if px < 11:
                    line = text[:m.start()].count("\n") + 1
                    bad.append("%s:%d %s %s%s" % (name, line, sel[:28], fm.group(1), unit))
    record("字号下限静态扫描（CSS 声明）", not bad, "低于 11px=%s" % bad[:3] if bad else "无")


def check_data():
    code, out = run([sys.executable, "scripts/overlay_tool.py", "check"])
    tail = [l for l in out.splitlines() if l.strip()]
    record("精讲叠加层校验", code == 0, tail[-1] if tail else "")
    code2, out2 = run([sys.executable, "scripts/build_word_relations.py", "--check"])
    tail2 = [l for l in out2.splitlines() if l.strip()]
    record("词义关系层校验", code2 == 0, tail2[-1] if tail2 else "")
    code3, out3 = run(["node", "scripts/build_word_audio_manifest.js", "--check"])
    tail3 = [l for l in out3.splitlines() if l.strip()]
    record("本地音频清单校验", code3 == 0, tail3[-1] if tail3 else "")
    code4, out4 = run([sys.executable, "scripts/build_cet_level.py", "--check"])
    tail4 = [l for l in out4.splitlines() if l.strip()]
    record("四级六级归属校验", code4 == 0, tail4[-1] if tail4 else "")
    code5, out5 = run([sys.executable, "scripts/build_cet_frequency.py", "--check"])
    tail5 = [l for l in out5.splitlines() if l.strip()]
    record("六级真题频度层校验", code5 == 0, tail5[-1] if tail5 else "")
    code5b, out5b = run([sys.executable, "scripts/check_cet_frequency_sources.py"])
    tail5b = [l for l in out5b.splitlines() if l.strip()]
    record("真题频度交叉核验", code5b == 0, (tail5b[-1] if tail5b else "") + " | " + " / ".join(tail5b[:3])[:150])
    code5c, out5c = run([sys.executable, "scripts/overlay_tool.py", "coverage"])
    tail5c = [l for l in out5c.splitlines() if l.strip()]
    record("真题常考词精讲全覆盖", code5c == 0, tail5c[-1] if tail5c else "")
    code5d, out5d = run([sys.executable, "scripts/build_word_ipa.py", "--check"])
    tail5d = [l for l in out5d.splitlines() if l.strip()]
    record("音标层校验（ipa-dict）", code5d == 0, tail5d[-1] if tail5d else "")
    code5e, out5e = run(["node", "scripts/build_word_sentences.js", "--check"])
    tail5e = [l for l in out5e.splitlines() if l.strip()]
    record("词汇工坊索引校验（词→站内原句引用与生成一致）", code5e == 0, tail5e[-1] if tail5e else "")


def check_function():
    code, out = run(["node", "scripts/verify_function.mjs"])
    tail = [l for l in out.splitlines() if l.strip()]
    record("同步函数消毒单测", code == 0, " | ".join(tail[-3:]) if tail else "")
    code2, out2 = run([sys.executable, "scripts/audit_provenance.py"])
    tail2 = [l for l in out2.splitlines() if l.strip()]
    record("外部材料来源审计", code2 == 0, " | ".join(tail2[-2:]) if tail2 else "")


def browser():
    from selenium import webdriver
    from selenium.webdriver.edge.options import Options

    opts = Options()
    # 必须显式给出浏览器路径：Selenium Manager 探测不到时会复用缓存里的驱动，
    # 曾出现 driver 151.0.4129.107 配 browser 151.0.4129.86，
    # 表现为驱动起得来、建会话时原生崩溃（本机实际踩到，全量回归卡在 51 项）。
    for cand in (r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
                 r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"):
        if os.path.exists(cand):
            opts.binary_location = cand
            break
    opts.add_argument("--headless=new")
    opts.add_argument("--disable-gpu")
    opts.add_argument("--no-first-run")
    opts.add_argument("--remote-allow-origins=*")
    opts.set_capability("goog:loggingPrefs", {"browser": "ALL"})
    return webdriver.Edge(options=opts)


def set_viewport(drv, width, height):
    """headless Edge 的 set_window_size 有 ~504px 下限，窄屏必须走 CDP 模拟。"""
    try:
        drv.execute_cdp_cmd("Emulation.setDeviceMetricsOverride", {
            "width": width, "height": height, "deviceScaleFactor": 1, "mobile": width < 700})
        return True
    except Exception:
        drv.set_window_size(width, height)
        return False


def check_mobile_tabbar(drv, base):
    """窄屏底部导航：七格等宽、触控够高、整条浮在平台水印上方。

    背景：390 宽下旧样式用 padding-right:164px 给 Qoder 站点水印让位，
    六格每人只剩 36px（v74 实测），图标与两字标签挤成一团。
    refine.css §17 改成浮起圆角条。这里锁住「每格 ≥52px、触控高 ≥44、
    底边离屏幕 ≥48px（水印约 32 高 + 底距 14）」这三个数。

    v103 起底栏是 7 格（加了阅读）。7 格在 320px 上不可能每格 52px，
    所以阈值分两档：≥390 宽要 52px，更窄的机器守 44px 这条 WCAG/iOS 下限；
    对应把圆角条的侧距和内衬收紧，而不是把格子缩到 40px 去凑数。
    """
    narrow, clear, jumps = [], [], []
    for width in (412, 390, 320):
        set_viewport(drv, width, 844)
        drv.get(base + "#/today")
        time.sleep(0.6)
        d = drv.execute_script("""
          const bar = document.querySelector('.tabbar');
          const items = [...bar.querySelectorAll('a')];
          const b = bar.getBoundingClientRect();
          const badge = document.querySelector('#qoder-sites-watermark');
          const bb = badge ? badge.getBoundingClientRect() : null;
          return {
            n: items.length,
            w: Math.min(...items.map(a => a.getBoundingClientRect().width)),
            h: Math.min(...items.map(a => a.getBoundingClientRect().height)),
            fs: Math.min(...[...bar.querySelectorAll('a')].map(a => parseFloat(getComputedStyle(a).fontSize))),
            icon: Math.min(...[...bar.querySelectorAll('a svg')].map(s => s.getBoundingClientRect().width)),
            inset: Math.round(innerHeight - b.bottom),
            radius: parseFloat(getComputedStyle(bar).borderTopLeftRadius),
            badgeGap: bb ? Math.round(bb.top - b.bottom) : null,
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
          };
        """)
        need = 52 if width >= 390 else 44
        if not (d["n"] == 7 and d["w"] >= need and d["h"] >= 44 and d["fs"] >= 11
                and d["icon"] >= 20 and d["overflow"] <= 1):
            narrow.append("%d@%s" % (width, d))
        if not (d["inset"] >= 48 and d["radius"] >= 12 and (d["badgeGap"] is None or d["badgeGap"] >= 0)):
            clear.append("%d@%s" % (width, d))
        jumps.append("%d:%s×%s" % (width, round(d["w"], 1), d["h"]))
    try:
        drv.execute_cdp_cmd("Emulation.clearDeviceMetricsOverride", {})
    except Exception:
        pass
    record("窄屏底部导航：七格等宽（≥390 宽 52px / 更窄 44px）· 触控高 ≥44 · 字号 ≥11", not narrow,
           "不达标=%s" % (narrow[:2],) if narrow else " | ".join(jumps))
    record("底部导航浮在水印上方（底距 ≥48 · 圆角 ≥12）", not clear,
           "不达标=%s" % (clear[:2],) if clear else " | ".join(jumps))


def check_routes(drv, base):
    overflow, empty, errors, clipped, tiny, rails = [], [], [], [], [], []
    cdp = True
    for width in WIDTHS:
        cdp = set_viewport(drv, width, 900 if width >= 768 else 844) and cdp
        real = drv.execute_script("return window.innerWidth")
        if abs(real - width) > 2:
            cdp = False
        for route in ROUTES:
            drv.get(base + route)
            time.sleep(0.55)
            data = drv.execute_script("""
              const de = document.documentElement;
              const app = document.getElementById('app');
              const bad = []; const cut = []; const tiny = []; const rail = [];
              // 压力注入：headless 没有系统声音，下拉里只有短选项，
              // 真实环境里声音名很长（"Microsoft Ava Online (Natural) - English (United States)"），
              // 不注入就永远测不到这类横向溢出。
              document.querySelectorAll("select").forEach(function (s) {
                const o = document.createElement("option");
                o.value = "__stress";
                o.textContent = "Microsoft Ava Online (Natural) - English (United States) · en-US";
                s.appendChild(o); s.value = "__stress";
              });
              document.querySelectorAll('#app *').forEach(el => {
                const b = el.getBoundingClientRect();
                if (b.width > de.scrollWidth + 2 && b.width > 40) bad.push(String(el.className || el.tagName).slice(0, 30));
                const cs = getComputedStyle(el);
                if (cs.overflowX === 'hidden' && cs.textOverflow !== 'ellipsis' && !el.webkitLineClamp
                    && el.scrollWidth > el.clientWidth + 3 && el.textContent.trim() && cs.whiteSpace !== 'nowrap')
                  cut.push(String(el.className || el.tagName).slice(0, 26));
                /* 字号下限：全站口径是 11px。这里量的是**计算值**，
                   所以 .7em 套在 12px 里（=8.4px）这种间接违规也跑不掉。 */
                if (!el.children.length && el.textContent.trim() && b.height > 0
                    && parseFloat(cs.fontSize) < 11)
                  tiny.push(String(el.className || el.tagName).slice(0, 26) + '@' + cs.fontSize);
                /* 窄屏把筛选条改成横向滚动 = 右边那几颗 chip 用户摸不到（真题频度 chip 加进来后
                   就踩过一次）。只管「一排可点的控件」：表格外层的横向滚动是常规做法，不算违规；
                   字母导轨 27 颗是常规滑动；板块 tabs 是导航条（refine 层给了一行横滑 + 两端渐隐，
                   当前项挂载后自动居中），也不是筛选 chip，二者列为例外。 */
                if ((cs.overflowX === 'auto' || cs.overflowX === 'scroll') && el.scrollWidth > el.clientWidth + 3
                    && String(el.className).indexOf('full-letter-row') < 0
                    && String(el.className).indexOf('word-tabs') < 0) {
                  const ctrls = el.querySelectorAll(":scope > .chip, :scope > .btn, :scope > button, :scope > a");
                  const box = el.getBoundingClientRect();
                  const hidden = Array.from(ctrls).some((c) => c.getBoundingClientRect().right > box.right + 2);
                  if (ctrls.length >= 3 && hidden)
                    rail.push(String(el.className || el.tagName).slice(0, 26) + ':' + el.scrollWidth + '>' + el.clientWidth);
                }
              });
              return { scroll: de.scrollWidth, client: de.clientWidth, wide: bad.slice(0, 2), cut: cut.slice(0, 2),
                       tiny: tiny.slice(0, 3), rail: rail.slice(0, 3),
                       text: (app ? app.textContent : '').trim().length };
            """)
            if data["text"] < 40:
                empty.append("%s@%s" % (route, width))
            if data["scroll"] > data["client"] + 1:
                overflow.append("%s@%s %s" % (route, width, data["wide"]))
            if data["cut"]:
                clipped.append("%s@%s %s" % (route, width, data["cut"]))
            if data.get("tiny"):
                tiny.append("%s@%s %s" % (route, width, data["tiny"]))
            if data.get("rail"):
                rails.append("%s@%s %s" % (route, width, data["rail"]))
            for line in drv.get_log("browser"):
                msg = line.get("message", "")
                if any(k in msg for k in IGNORE_LOG):
                    continue
                if "console.error" in msg or "Uncaught" in msg or "Error:" in msg:
                    errors.append("%s@%s %s" % (route, width, msg[:110]))
    try:
        drv.execute_cdp_cmd("Emulation.clearDeviceMetricsOverride", {})
    except Exception:
        pass
    record("路由冒烟（%d 次加载·下拉注入长声音名·真机视口%s）" % (len(ROUTES) * len(WIDTHS), "CDP" if cdp else "窗口"),
           not (empty or overflow or errors or clipped) and cdp,
           "empty=%s overflow=%s clipped=%s errors=%s" % (empty[:2], overflow[:2], clipped[:2], errors[:2]))
    record("字号下限（计算值 ≥11px）", not tiny,
           "低于下限=%s" % (tiny[:3],) if tiny else "%d 次加载全部达标" % (len(ROUTES) * len(WIDTHS)))
    record("窄屏筛选条不藏 chip（横向滚动只允许字母导轨与板块 tabs）", not rails,
           "摸不到=%s" % (rails[:3],) if rails else "%d 次加载全部可直接点到" % (len(ROUTES) * len(WIDTHS)))


def check_links(drv, base):
    """死链审计：把每个路由里渲染出来的站内链接全收一遍，逐个访问。
    出现 404 空牌（.empty-mark）或页面几乎没内容就算断——改名、删段落这类
    只会在这里暴露，平时没人手点得到。"""
    set_viewport(drv, 1366, 900)
    targets = set()
    for route in ROUTES:
        drv.get(base + route)
        time.sleep(0.4)
        for href in drv.execute_script("""
          return Array.prototype.map.call(document.querySelectorAll('#app a[href^="#/"]'),
            function (a) { return a.getAttribute('href'); });
        """):
            if href and len(href) > 1:
                targets.add(href.split("?")[0])
    dead, blank = [], []
    for href in sorted(targets):
        drv.get(base + href)
        time.sleep(0.32)
        state = drv.execute_script("""
          var mark = document.querySelector('.empty-mark');
          var app = document.getElementById('app');
          return { notfound: !!(mark && mark.textContent.trim() === '404'),
                   chars: app ? app.textContent.trim().length : 0 };
        """)
        if state["notfound"]:
            dead.append(href)
        elif state["chars"] < 40:
            blank.append(href)
    record("死链审计（%d 个站内链接）" % len(targets),
           not dead and not blank,
           "404=%s 空页=%s" % (dead[:4], blank[:4]) if (dead or blank) else "全部解析到真页面")


def check_features(drv, base):
    drv.set_window_size(1366, 900)
    drv.get(base + "#/today")
    time.sleep(1.2)
    js = io.open(os.path.join(ROOT, "scripts", "verify_assertions.js"), encoding="utf-8").read()
    rows = drv.execute_script(js)
    failed = 0
    for name, ok, detail in rows:
        if not ok:
            failed += 1
        record("功能 " + name, ok, detail)
    record("功能断言合计", failed == 0, "%d 项，失败 %d" % (len(rows), failed))


def check_paper_inject_isolation(drv, base):
    """作文/翻译「换一道真题」只换题面：不得顶掉阅读语料，也不得改 paperSource。
    断言套是同步执行的，异步注入只能在这里用真实浏览器等它落定。"""
    drv.get(base + "#/reading/drill")
    time.sleep(0.8)
    drv.execute_script("""
      window.__paperIso = null;
      (function () {
        const PS = App.paperSets;
        const st = App.store.state.settings || {};
        const c0 = window.CET6_READING_CLOZE, q0 = window.CET6_READING_QUIZ;
        const src0 = st.paperSource || "original", cur0 = PS.current();
        const settle = (kind) => PS.useRandomFor(kind).then(function (id) {
          const st2 = App.store.state.settings || {};
          return {
            id: id,
            keepC: window.CET6_READING_CLOZE === c0 && window.CET6_READING_QUIZ === q0,
            keepSrc: (st2.paperSource || "original") === src0 && PS.current() === cur0,
            injected: PS.injected()[kind]
          };
        });
        settle("essay").then(function (a) {
          PS.undoInject("essay");
          return settle("trans").then(function (b) { PS.undoInject("trans"); return [a, b]; });
        }).then(function (rows) {
          window.__paperIso = {
            essay: rows[0], trans: rows[1],
            ok: rows.every(function (r) {
              return r.keepC && r.keepSrc && String(r.injected || "").indexOf("real-") === 0;
            })
          };
        }).catch(function (e) { window.__paperIso = { err: String(e && e.message || e) }; });
      })();
    """)
    r = None
    for _ in range(30):
        r = drv.execute_script("return window.__paperIso;")
        if r:
            break
        time.sleep(0.2)
    record("作文/翻译换真题只换题面：阅读语料与 paperSource 原样",
           bool(r) and not r.get("err") and r.get("ok"),
           json.dumps(r, ensure_ascii=False)[:240] if r else "异步注入超时")


def check_heading_order(drv, base):
    """全路由标题层级不得跳级（h1→h3/h4 这类）。
    卡片组名、标签一律用 p 承载；各节内部标题统一 h2。"""
    js = """
      const page = document.querySelector('.page');
      if (!page) return { ok: false, why: 'no-page' };
      const hs = Array.from(page.querySelectorAll('h1,h2,h3,h4,h5,h6'));
      const bad = [];
      let prev = 0;
      hs.forEach(function (h, i) {
        const lv = Number(h.tagName[1]);
        const text = (h.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 18);
        if (i === 0 && lv !== 1) bad.push('首标题 ' + h.tagName + ':' + text);
        if (prev && lv > prev + 1) bad.push(prev + '→' + lv + ':' + text);
        prev = lv;
      });
      return { ok: bad.length === 0, why: bad.join('；') };
    """
    essay_ids = ["models", "figures", "review", "patterns", "letters", "teacher-types",
                 "roadmap", "frameworks", "pee", "library-tech", "matrix", "topics",
                 "handwriting", "scoring", "plan", "advanced", "first-sentence",
                 "sentence-upgrade", "annotated", "proverbs", "structure"]
    routes = list(ROUTES) + ["#/essay/" + i for i in essay_ids]
    bad = []
    for route in routes:
        drv.get(base + route)
        time.sleep(0.5)
        info = drv.execute_script(js)
        if not info or not info.get("ok"):
            bad.append(route + " → " + ((info or {}).get("why", "no-page")))
    record("heading: 全路由标题层级不跳级", not bad, "；".join(bad)[:400])


def check_paper_mobile(drv, base):
    """390px 真机：真题选词、翻译真题段、写作真题页三处都不能横向溢出。"""
    set_viewport(drv, 390, 844)
    drv.get(base + "#/reading/drill")
    time.sleep(0.8)
    js = """
      const done = arguments[arguments.length - 1];
      (async () => {
        const out = {};
        try {
          const PS = App.paperSets;
          const id = PS.pickRandom(true);
          await PS.load(id);
          App.actions["rd-start"]({ dataset: { mode: "cloze" } });
          await new Promise((r) => setTimeout(r, 350));
          out.set = id;
          out.cloze = {
            sw: document.documentElement.scrollWidth,
            selects: document.querySelectorAll(".rd-passage-body .rd-select").length,
            raw: /__\\(?\\d+\\)?__/.test((document.querySelector(".rd-passage-body") || {}).textContent || "")
          };
          PS.restore();
          await PS.useRandomFor("trans");
          const tp = PS.injected().trans;
          location.hash = "#/translation/passage/" + encodeURIComponent(tp);
          App.render();
          await new Promise((r) => setTimeout(r, 350));
          out.trans = {
            sw: document.documentElement.scrollWidth,
            en: ((document.querySelector(".trans-compare-en") || {}).textContent || "").trim().length
          };
          PS.undoInject("trans");
          await PS.useRandomFor("essay");
          const ep = PS.injected().essay;
          location.hash = "#/essay/write/" + encodeURIComponent(ep);
          App.render();
          await new Promise((r) => setTimeout(r, 350));
          out.essay = { sw: document.documentElement.scrollWidth, pad: !!document.getElementById("writingPad") };
          PS.undoInject("essay");
        } catch (e) { out.err = String(e && e.message || e); }
        done(out);
      })();
    """
    try:
        r = drv.execute_async_script(js) or {}
        ok = (not r.get("err")
              and all((r.get(k) or {}).get("sw", 9999) <= 391 for k in ("cloze", "trans", "essay"))
              and (r.get("cloze") or {}).get("selects") == 10
              and not (r.get("cloze") or {}).get("raw")
              and (r.get("trans") or {}).get("en", 0) > 120
              and (r.get("essay") or {}).get("pad"))
        record("真题三入口 390px：无横向溢出、选词有下拉、译文与写作板都在", ok,
               json.dumps(r, ensure_ascii=False)[:240])
    finally:
        try:
            drv.execute_cdp_cmd("Emulation.clearDeviceMetricsOverride", {})
        except Exception:
            pass


def check_translation_mobile(drv, base):
    """390px 真机视口：翻译三类素材库的页首/页尾翻页必须可见、可点、不溢出。"""
    set_viewport(drv, 390, 844)
    cases = [
        ("#/translation/expressions", "App.expState = {q:'',topic:'all',coreOnly:false,hideCn:false,page:1};"),
        ("#/translation/terms", "App.termsState = {q:'',cat:'all',coreOnly:false,hideCn:false,page:1};"),
        ("#/translation/classics", "App.classicsState = {q:'',topic:'all',hideCn:false,page:1};"),
    ]
    bad = []
    for route, state in cases:
        drv.get(base + route)
        time.sleep(0.5)
        drv.execute_script(state + "location.hash=%r; App.render();" % route)
        time.sleep(0.25)
        d = drv.execute_script("""
          return (function(){
            const pagers = Array.from(document.querySelectorAll('.library-pager'));
            const buttons = Array.from(document.querySelectorAll('.library-pager button'));
            const rect = e => { const r=e.getBoundingClientRect(); return {l:r.left,r:r.right,w:r.width,h:r.height}; };
            return {
              pagers: pagers.map(x => ({label:x.getAttribute('aria-label')||'', rect:rect(x), text:x.textContent.replace(/\\s+/g,' ').trim()})),
              buttons: buttons.map(x => ({text:x.textContent.trim(), disabled:x.disabled, display:getComputedStyle(x).display,
                visibility:getComputedStyle(x).visibility, rect:rect(x)})),
              vw: innerWidth, sw: document.documentElement.scrollWidth
            };
          })()
        """)
        ok = (len(d["pagers"]) == 2 and any("页首" in p["label"] for p in d["pagers"])
              and any("页尾" in p["label"] for p in d["pagers"])
              and all(p["rect"]["l"] >= -1 and p["rect"]["r"] <= d["vw"] + 1 for p in d["pagers"])
              and all(b["display"] != "none" and b["visibility"] != "hidden"
                      and b["rect"]["w"] >= 43.5 and b["rect"]["h"] >= 43.5
                      and b["rect"]["l"] >= -1 and b["rect"]["r"] <= d["vw"] + 1 for b in d["buttons"])
              and d["sw"] <= d["vw"] + 1)
        if not ok:
            bad.append(route + " " + json.dumps(d, ensure_ascii=False))
    try:
        drv.execute_cdp_cmd("Emulation.clearDeviceMetricsOverride", {})
    except Exception:
        pass
    record("翻译三类素材库 390px：双端分页可见、44px 触控、页面无横向溢出",
           not bad, " | ".join(bad[:2]) or "表达 / 术语 / 经典素材三页通过")


def check_word_loop_mobile(drv, base):
    """390px 整表刷词：核心样本入口、44px 触控与页面宽度必须同时成立。"""
    set_viewport(drv, 390, 844)
    drv.get(base + "#/words/loop")
    time.sleep(0.6)
    drv.execute_script("""
      App.store.state.wordLoop = {poolKey:'high-mid', at:{'high-mid':42},
        marks:{'high-mid':{known:[],unknown:[]}}, reps:2, gapMs:1500,
        showCn:false, speakCn:false, loop:true, sleepMin:0};
      App.store.save(); location.hash='#/words/loop'; App.render();
    """)
    time.sleep(0.3)
    d = drv.execute_script("""
      return (function(){
        const rect = e => { const r=e.getBoundingClientRect(); return {l:r.left,r:r.right,w:r.width,h:r.height}; };
        const chips = Array.from(document.querySelectorAll('.wl-chip'));
        const controls = Array.from(document.querySelectorAll('.wl-controls button'));
        const core = document.querySelector('[data-action="wl-pool"][data-pool="core"]');
        const tab = document.querySelector('.word-tabs a[href="#/words/loop"] span');
        return {
          pool: App.wordLoop.state.poolKey,
          total: App.wordLoop.state.words.length,
          first: App.wordLoop.state.words[0],
          coreText: core ? core.textContent.replace(/\\s+/g,' ').trim() : '',
          tab: tab ? tab.textContent.trim() : '',
          chips: chips.map(x => ({text:x.textContent.replace(/\\s+/g,' ').trim(), rect:rect(x)})),
          controls: controls.map(x => ({text:x.textContent.trim(), rect:rect(x)})),
          vw: innerWidth, sw: document.documentElement.scrollWidth
        };
      })()
    """)
    # Chromium 在部分缩放下会把 44px 报成 43.999878px；保留 0.01px 的布局取整容差，
    # 仍能拦住任何真实的触控尺寸回退。
    touch_min = 43.99
    checks = {
        "pool": d["pool"] == "core",
        "total": d["total"] == 2742,
        "first": d["first"] == "author",
        "coreText": "2742" in d["coreText"],
        "tab": d["tab"] == "2742",
        "chips": all(x["rect"]["h"] >= touch_min and x["rect"]["l"] >= -1 and x["rect"]["r"] <= d["vw"] + 1 for x in d["chips"]),
        "controls": all(x["rect"]["h"] >= touch_min and x["rect"]["l"] >= -1 and x["rect"]["r"] <= d["vw"] + 1 for x in d["controls"]),
        "width": d["sw"] <= d["vw"] + 1,
    }
    ok = all(checks.values())
    try:
        drv.execute_cdp_cmd("Emulation.clearDeviceMetricsOverride", {})
    except Exception:
        pass
    detail = ("chipMinH=%.6f controlMinH=%.6f minLeft=%.2f maxRight=%.2f vw=%d sw=%d pool=%s total=%s first=%s core=%r tab=%r chips=%d controls=%d"
              % (min([x["rect"]["h"] for x in d["chips"]] or [0]),
                 min([x["rect"]["h"] for x in d["controls"]] or [0]),
                 min([x["rect"]["l"] for x in d["chips"] + d["controls"]] or [0]),
                 max([x["rect"]["r"] for x in d["chips"] + d["controls"]] or [0]),
                 d["vw"], d["sw"], d["pool"], d["total"], d["first"],
                 d["coreText"], d["tab"], len(d["chips"]), len(d["controls"])))
    if not ok:
        detail += " failed=" + ",".join(k for k, v in checks.items() if not v)
    record("整表刷词 390px：核心 2742 入口可见、触控不小于 44px、页面无横向溢出",
           ok, detail if not ok else "核心样本与全部筛选项通过")


def check_study_ultrawide(drv, base):
    """超大屏每日记忆：舞台放开到 1480 / 1240，右栏拉平词卡，长词整词一行，一屏不滚。

    v82 起把用户 2085×1384 视口下被浪费的右侧空间还给舞台；两栏等高、
    薄资料在右栏居中。这里锁住三件事：字数最多的一档不被拆行、两栏底边对齐、
    整页高度不超过视口（不用往下翻）。
    """
    cases = [
        (2085, 1384, "stereotype", "n./vt.", "成见，刻板印象；对…有成见", 1480),
        (1600, 1000, "involve", "vt.", "涉及；使参与；包含", 1240),
    ]
    bad = []
    for w, h, word, pos, cn, stage in cases:
        set_viewport(drv, w, h)
        drv.get(base + "#/words/full-study")
        time.sleep(0.7)
        row = json.dumps([word, pos, cn, "hot"], ensure_ascii=False)
        drv.execute_script("""
          App.fullStudy = {queue: [%s], index: 0, revealed: true, browse: null,
            results: {}, start: Date.now(), source: "core-daily", label: "自检"};
          App.render();
          document.body.classList.add("study-motion-reduced");
          return true;
        """ % row)
        time.sleep(0.35)
        d = drv.execute_script("""
          return (function(){
            const q = s => document.querySelector(s);
            const r = e => e ? e.getBoundingClientRect() : null;
            const page = r(q('.full-study-page')), card = r(q('.full-study-card')),
                  det = r(q('.fs-detail')), act = r(q('.full-study-actions'));
            const word = q('.full-study-word');
            const cs = word ? getComputedStyle(word) : null;
            const cardEl = q('.full-study-card');
            return {
              stage: page ? Math.round(page.width) : 0,
              vh: innerHeight, scrollH: document.documentElement.scrollHeight,
              card: card && {t: Math.round(card.top), b: Math.round(card.bottom), r: Math.round(card.right),
                             h: Math.round(card.height), sw: cardEl.scrollWidth, cw: cardEl.clientWidth},
              det: det && {t: Math.round(det.top), b: Math.round(det.bottom), l: Math.round(det.left), h: Math.round(det.height)},
              act: act && {t: Math.round(act.top)},
              word: word && {lines: Math.round(word.getBoundingClientRect().height / parseFloat(cs.lineHeight)),
                             sw: word.scrollWidth, cw: word.clientWidth, fs: cs.fontSize}
            };
          })()
        """)
        ok = (abs(d["stage"] - stage) <= 10 and d["card"] and d["det"]
              and abs(d["card"]["h"] - d["det"]["h"]) <= 2
              and abs(d["card"]["t"] - d["det"]["t"]) <= 1
              and d["det"]["l"] >= d["card"]["r"] - 1
              and d["act"]["t"] >= d["card"]["b"] - 1
              and d["word"]["lines"] == 1 and d["word"]["sw"] <= d["word"]["cw"] + 1
              and d["card"]["sw"] <= d["card"]["cw"] + 1
              and d["scrollH"] <= d["vh"] + 1)
        if not ok:
            bad.append("%d: %s" % (w, json.dumps(d, ensure_ascii=False)))
    try:
        drv.execute_cdp_cmd("Emulation.clearDeviceMetricsOverride", {})
    except Exception:
        pass
    record("每日记忆超大屏：舞台放开、右栏与词卡等高、长词整词一行、一屏不滚",
           not bad, " | ".join(bad[:2]) or "2085/1600 两档通过")


PDFS = ["downloads/cet6-vocabulary.pdf", "downloads/cet6-essay.pdf", "downloads/cet6-translation.pdf", "downloads/cet6-high-words.pdf", "downloads/cet6-exam-core.pdf", "downloads/cet6-handbook.pdf", "downloads/cet6-myshelf.pdf", "downloads/cet6-boost.pdf"]

# 站内下载册 ↔ 交付目录册：必须逐字节一致，防止只重出交付件、站内仍发旧版
PRINT_PAIRS = {
    "cet6-handbook.pdf": "CET6-分板块复习手册.pdf",
    "cet6-vocabulary.pdf": "CET6-单词随身册.pdf",
    "cet6-essay.pdf": "CET6-作文随身册.pdf",
    "cet6-translation.pdf": "CET6-翻译随身册.pdf",
    "cet6-high-words.pdf": "CET6-通用高频随身册.pdf",
    "cet6-exam-core.pdf": "CET6-真题常考随身册.pdf",
    "cet6-myshelf.pdf": "CET6-生词本词典.pdf",
    "cet6-boost.pdf": "CET6-作文翻译专项.pdf",
}


def check_print_consistency():
    """离线册与站内文案的数字必须同源：篇数/题数从数据渲染、页码对得上真 PDF、
    手册推荐句不能和它自己的禁用清单打架、手册不能留下近乎空白的孤页。"""
    from pypdf import PdfReader
    def read(rel):
        with open(os.path.join(ROOT, rel), encoding="utf-8") as fh:
            return fh.read()
    data = json.loads(read("printables/data.json"))
    essay_html = read("printables/essay.html")
    hb_html = read("printables/handbook.html")
    guide = read("js/guide.js")

    n_models = len(data["essay"]["models"])
    n_corr = len(data["essay"]["corrections"])
    m = re.search(r"<h2>(\d+) 篇批注范文</h2>", essay_html)
    record("作文册范文篇数与数据一致", bool(m) and int(m.group(1)) == n_models,
           "册 %s / 数据 %d" % (m.group(1) if m else "缺", n_models))
    m = re.search(r"<h2>(\d+) 题个人改错</h2>", essay_html)
    record("作文册改错题数与数据一致", bool(m) and int(m.group(1)) == n_corr,
           "册 %s / 数据 %d" % (m.group(1) if m else "缺", n_corr))

    # 指南里每本册子标的页数 vs 真 PDF 页数
    bad = []
    for href, pages in re.findall(r'href="downloads/(cet6-[\w-]+\.pdf)"[^>]*>\s*<span[^>]*>[^<]*</span>\s*<strong>[^<]*</strong>\s*<span>[^<]*?(\d+) 页</span>', guide):
        path = os.path.join(ROOT, "downloads", href)
        if not os.path.exists(path):
            bad.append(href + " 缺文件")
            continue
        real = len(PdfReader(path).pages)
        if real != int(pages):
            bad.append("%s 标 %s 实 %d" % (href, pages, real))
    record("指南册子页码与 PDF 实际页数一致", not bad, "; ".join(bad[:4]))

    # 指南翻译数量走运行时数据绑定；这里核对绑定没被写死，真实渲染值由功能断言第 58 节验收。
    want_tc = (len(data["translation"]["terms"]), len(data["translation"]["expressions"]))
    bound_tc = "${t.terms} 术语、${t.expressions} 表达带例句" in guide
    record("指南翻译素材数与数据一致",
           bound_tc,
           "指南动态绑定 %s / 数据 %s" % ("就位" if bound_tc else "缺失", want_tc))

    # 站内 downloads 与交付目录逐字节一致（旧封面/旧内容不许再发出去）
    drift = []
    for dl, pr in PRINT_PAIRS.items():
        a = os.path.join(ROOT, "downloads", dl)
        b = os.path.join(ROOT, "deliverables", "print", pr)
        if not os.path.exists(a) or not os.path.exists(b):
            drift.append(dl + " 缺文件")
            continue
        with open(a, "rb") as fa, open(b, "rb") as fb:
            if fa.read() != fb.read():
                drift.append(dl + " 与交付件不一致")
    record("downloads 八册与交付目录逐字节一致", not drift, "; ".join(drift[:4]) or "8/8 一致")

    # 生词本词典卡标的词数 vs 词条数据
    m = re.search(r'href="downloads/cet6-myshelf\.pdf".*?<span>[^<]*?(\d+) 词', guide, re.S)
    n_ms = len(json.loads(read("printables/myshelf/data.json")))
    record("生词本词典卡词数与词条数据一致", bool(m) and int(m.group(1)) == n_ms,
           "卡 %s / 数据 %d" % (m.group(1) if m else "缺", n_ms))

    # 句型全集里禁用句必须带「禁用」标记，且不能混成推荐句
    banned = [b["re"].lower() for b in data["essaySelfCheck"]["banned"]]
    pat_sec = re.search(r"<h3>[^<]*个句型全集[^<]*</h3>(.*?)<h3>[^<]*个完整句", hb_html, re.S)
    pat_sec = pat_sec.group(1) if pat_sec else ""
    chunks = pat_sec.split('<div class="hb-entry')[1:]
    marked, leak = 0, []
    for ch in chunks:
        hit = any(b in ch.lower() for b in banned)
        if hit:
            if "hb-banned" in ch[:40] and "禁用" in ch:
                marked += 1
            else:
                leak.append(re.sub(r"<[^>]+>", "", ch)[:50])
    want_banned = sum(1 for p in data["essay"]["patterns"] if any(b in str(p.get("en", "")).lower() for b in banned))
    record("手册禁用句型都带标记且不混作推荐",
           bool(chunks) and marked == want_banned and not leak,
           "%d 句全集，应标 %d 实标 %d，漏标 %s" % (len(chunks), want_banned, marked, leak[:2] or "无"))

    # 手册不留孤页：除封面外每页正文行数都要够一页的量
    thin = []
    doc = PdfReader(os.path.join(ROOT, "downloads", "cet6-handbook.pdf"))
    for i, page in enumerate(doc.pages, 1):
        lines = [l for l in (page.extract_text() or "").splitlines() if l.strip()]
        if i > 1 and len(lines) < 10:
            thin.append("p%d=%d行" % (i, len(lines)))
    record("手册无近乎空白的孤页", not thin, "%d 页，孤页 %s" % (len(doc.pages), thin or "无"))

    # 素材全集必须真排进去了：按 h3 标题切段，数渲染出的条目，和数据层逐项对
    def between(start, end):
        m = re.search(r"<h3>[^<]*?" + re.escape(start) + r"[^<]*?</h3>(.*?)(?=<h3>[^<]*?"
                      + re.escape(end) + r")", hb_html, re.S)
        return m.group(1) if m else ""

    term_n = len(data["translation"]["terms"])
    expr_n = len(data["translation"]["expressions"])
    expect = [
        ("52 个句型全集", "个句型全集", "个完整句（整句可直接改写）", r'class="hb-entry', len(data["essay"]["patterns"])),
        ("24 个完整句", "个完整句（整句可直接改写）", "个连接词（按功能取", r'class="hb-entry', len(data["essay"]["phrases"])),
        ("84 个连接词", "个连接词（按功能取", "句名言与谚语", r'class="term-card"', sum(len(g.get("items", [])) for g in data["essay"]["connectors"])),
        ("33 句名言", "句名言与谚语", "个可改写的人物例子", r'class="hb-entry', len(data["essay"]["quotes"])),
        ("20 个人物", "个可改写的人物例子", "个主题包：论点", r'class="hb-entry', len(data["essay"]["figures"])),
        ("8 个主题包", "个主题包：论点", "类题型：判断", r'class="hb-group"', len(data["essay"]["libraryThemes"])),
        ("7 类题型", "类题型：判断", "四个框架与 PEE", r'class="hb-group"', len(data["essay"]["taskTypes"])),
        ("%d 个术语" % term_n, "%d 个专有名词（按五主题）" % term_n, "条高频表达（带例句）", r'class="term-card"', term_n),
        ("%d 条表达" % expr_n, "条高频表达（带例句）", "句经典（带注释）", r'class="hb-entry', expr_n),
        ("18 句经典", "句经典（带注释）", "个高频易错", r'class="hb-entry', len(data["translation"]["classics"])),
    ]
    bad = []
    for label, start, end, marker, want in expect:
        seg = between(start, end)
        got = seg.count(marker)
        if got != want:
            bad.append("%s 渲染 %d / 数据 %d" % (label, got, want))
    record("手册素材全集逐项齐全（句型/短语/连接词/名言/人物/主题/题型/术语/表达/经典）",
           not bad and bool(hb_html.count('class="hb-entry')), "; ".join(bad[:4]))


def check_pdfs(base):
    origin = base.rsplit("/index.html", 1)[0]
    bad = []
    for path in PDFS:
        if not os.path.exists(os.path.join(ROOT, path)):
            bad.append(path + " 未生成")
            continue
        try:
            with urllib.request.urlopen(origin + "/" + path, timeout=20) as res:
                head = res.read(5)
                if res.status != 200 or head != b"%PDF-":
                    bad.append("%s -> %s %s" % (path, res.status, head))
        except Exception as exc:  # noqa
            bad.append("%s -> %s" % (path, exc))
    record("打印 PDF 可下载（%d 本）" % len(PDFS), not bad, "; ".join(bad[:3]))


def check_reading_corpus():
    """阅读语料门禁：选词 10 空/15 选、匹配一段两用、仔细逐题证据在原文里，且全原创不搬真题。"""
    code, out = run([sys.executable, "scripts/check_reading_corpus.py"])
    last = next((l for l in out.splitlines() if l.startswith("PASS") or l.startswith("FAIL")), "")
    fails = [l for l in out.splitlines() if l.startswith("FAIL")]
    record("阅读语料门禁（30 题 / 证据片段逐条可在原文命中 / 5 个多余词 / 一段两用 / 原创声明）",
           code == 0 and last.startswith("PASS"), (fails[0][:180] if fails else last))


def check_listening():
    code, out = run([sys.executable, "scripts/check_listening_corpus.py"])
    tail = [l for l in out.splitlines() if l.strip()]
    record("听力语料符合大纲（7 篇 25 题、词数区间、逐题答案定位）", code == 0,
           " | ".join(tail[-2:]) if tail else "")
    code2, out2 = run([sys.executable, "scripts/build_listening_audio.py", "--check"])
    tail2 = [l for l in out2.splitlines() if l.strip()]
    record("听力音频清单核对（文件在、句数对齐、时间表单调、语速 140–160）", code2 == 0,
           " | ".join(tail2[-2:]) if tail2 else "")


def check_audio(base):
    """整篇音频必须真能被取到且是 MP3——只查清单不够，发布漏目录就 404。"""
    origin = base.rsplit("/index.html", 1)[0]
    manifest = os.path.join(ROOT, "data", "listening-audio.js")
    if not os.path.exists(manifest):
        record("听力音频可取回", False, "data/listening-audio.js 不存在")
        return
    import json as _json
    import re as _re
    body = io.open(manifest, encoding="utf-8").read()
    m = _re.search(r"window\.CET6_LISTENING_AUDIO = (\{.*\});\s*$", body, _re.S)
    bad = []
    files = [r["file"] for r in _json.loads(m.group(1))["passages"]] if m else []
    for path in files:
        try:
            req = urllib.request.Request(origin + "/" + path, method="GET")
            with urllib.request.urlopen(req, timeout=30) as res:
                head = res.read(3)
                if res.status != 200 or head[:3] not in (b"ID3", b"\xff\xf3", b"\xff\xfb"):
                    bad.append("%s -> %s %s" % (path, res.status, head))
        except Exception as exc:  # noqa
            bad.append("%s -> %s" % (path, exc))
    record("听力音频可取回（%d 篇）" % len(files), not bad, "; ".join(bad[:3]))
    check_word_accents(origin)


def check_word_accents(origin):
    """40 个精讲词的本地真人发音必须英、美两套都在：只有一套时，
    用户在词卡上点另一种口音会静默回落到在线接口，离线就哑掉。"""
    body = io.open(os.path.join(ROOT, "data", "words.js"), encoding="utf-8").read()
    ids = re.findall(r'\n\s{4}id:\s*"([^"]+)",', body)
    if not ids:
        record("精讲词英美两套本地发音", False, "读不到词 id")
        return
    missing = []
    for wid in ids:
        for accent in ("uk", "us"):
            fp = os.path.join(ROOT, "audio", "%s-%s.mp3" % (wid, accent))
            if not os.path.exists(fp) or os.path.getsize(fp) < 1024:
                missing.append("%s-%s.mp3" % (wid, accent))
    record("精讲词英美两套本地发音（%d 词 × 2）" % len(ids), not missing,
           "缺失=%s" % missing[:4] if missing else "%d 个文件都在" % (len(ids) * 2))


SEEK_JS = """
var done = arguments[arguments.length - 1];
var recs = (window.CET6_LISTENING_AUDIO || {}).passages || [];
var out = []; var i = 0;
function next() {
  if (i >= recs.length) { return done(JSON.stringify(out)); }
  var rec = recs[i++];
  var a = new Audio(rec.file);
  a.preload = 'auto';
  var guard = setTimeout(function () { out.push({ id: rec.id, error: 'timeout' }); next(); }, 25000);
  a.addEventListener('loadedmetadata', function () {
    var last = rec.clips[rec.clips.length - 1];
    a.currentTime = last.start;
    a.addEventListener('seeked', function once() {
      a.removeEventListener('seeked', once);
      clearTimeout(guard);
      out.push({ id: rec.id, real: a.duration, manifest: rec.seconds,
                 target: last.start, at: a.currentTime, clips: rec.clips.length });
      next();
    });
  });
  a.addEventListener('error', function () { clearTimeout(guard); out.push({ id: rec.id, error: 'decode' }); next(); });
  a.load();
}
next();
"""


def check_seek(drv, base):
    """精听靠 seek 到句区间，所以必须真在浏览器里解码一次并验证定位。"""
    drv.get(base)
    time.sleep(1.6)
    try:
        drv.set_script_timeout(150)
        rows = json.loads(drv.execute_async_script(SEEK_JS))
    except Exception as exc:  # noqa
        record("听力音频解码与句级 seek", False, "脚本没跑完：" + str(exc)[:90])
        return
    bad = []
    for r in rows:
        if r.get("error"):
            bad.append("%s %s" % (r["id"], r["error"]))
            continue
        if abs(r["real"] - r["manifest"]) > 1.0:
            bad.append("%s 实测 %.1fs 与清单 %.1fs 不符" % (r["id"], r["real"], r["manifest"]))
        if abs(r["at"] - r["target"]) > 0.15:
            bad.append("%s seek 到 %.1fs 实际停在 %.1fs（服务器不支持字节区间？）"
                       % (r["id"], r["target"], r["at"]))
    record("听力音频解码与句级 seek（%d 篇）" % len(rows), bool(rows) and not bad, "; ".join(bad[:3]))


DOCX_JS = """
var done = arguments[arguments.length - 1];
var A0 = arguments[0], A1 = arguments[1];
function u8(arr) { return new Uint8Array(arr); }
(async function () {
  var out = { steps: [] };
  async function readText(bytes, tag) {
    var text = await App.docxText(u8(bytes));
    out.steps.push(tag + ":" + text.replace(/\\r/g, "").split("\\n")
      .map(function (l) { return l.trim(); }).filter(Boolean).join("|"));
    return text;
  }
  try {
    var text = await readText(A0, "deflate");
    if (!out.steps[0].split(":").slice(1).join(":").includes("abandonment")) out.text = "missing";
    App.importCustomText(text, "生词.docx");
    var cw = App.store.state.customWords || [];
    function gloss(w) {
      var hit = cw.filter(function (x) { return String(x.word).toLowerCase() === w; }).pop();
      return hit ? String(((hit.senses || [])[0] || {}).cn || "") : null;
    }
    out.abandonment = gloss("abandonment");
    out.zest = gloss("zest");
    out.zzzquux = gloss("zzzquux");
    out.imported = ["abandonment", "zest", "zzzquux"].filter(function (w) { return gloss(w) !== null; }).length;
    var stored = await readText(A1, "stored");
    out.storedOk = stored.indexOf("abandonment") >= 0;
  } catch (e) { out.err = String(e && e.message || e); }
  try { await App.docxText(new Uint8Array([1, 2, 3, 4, 5])); out.garbage = "accepted"; }
  catch (e2) { out.garbage = "rejected"; }
  (App.store.state.customWords || []).filter(function (x) {
    return ["abandonment", "zest", "zzzquux"].indexOf(String(x.word).toLowerCase()) >= 0;
  }).forEach(function (x) { App.store.removeCustomWord(x.id); });
  App.store.save();
  App.rebuildWords();
  done(out);
})();
"""


def check_docx_import(drv, base):
    """导入 Word：真 zip → word/document.xml → 文本 → 自动补释义 / 待补，损坏文件拒绝。"""
    import zipfile

    xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'
        '<w:p><w:r><w:t>abandonment</w:t></w:r></w:p>'
        '<w:p><w:r><w:t>zest</w:t></w:r></w:p>'
        '<w:p><w:r><w:t>zzzquux</w:t></w:r></w:p>'
        '</w:body></w:document>'
    )

    def pack(method):
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", method) as z:
            z.writestr("word/document.xml", xml)
        return list(buf.getvalue())

    try:
        deflated, stored = pack(zipfile.ZIP_DEFLATED), pack(zipfile.ZIP_STORED)
        drv.get(base + "#/words/custom")
        time.sleep(1.5)
        drv.set_script_timeout(30)
        out = drv.execute_async_script(DOCX_JS, deflated, stored)
    except Exception as exc:  # noqa
        record("导入 Word（.docx 真文件解压 + 自动补释义）", False, "脚本没跑完：" + str(exc)[:120])
        return
    bad = []
    if out.get("err"):
        bad.append("读文件出错：" + out["err"])
    if out.get("text") == "missing":
        bad.append("段落没解出来")
    if out.get("imported") != 3:
        bad.append("只导进 %s 个" % out.get("imported"))
    if not out.get("abandonment"):
        bad.append("abandonment 没自动补释义")
    if out.get("zzzquux") != "":
        bad.append("zzzquux 应留空待补，实为「%s」" % out.get("zzzquux"))
    if not out.get("storedOk"):
        bad.append("不压缩的 docx 读不出来")
    if out.get("garbage") != "rejected":
        bad.append("坏字节没被拒绝")
    detail = (out.get("steps") or ["没解出文本"])[0][:60] + " · 导入 %s 个 · 自动补「%s」· 待补 %s · 坏文件 %s" % (
        out.get("imported"), out.get("abandonment"),
        "zzzquux" if out.get("zzzquux") == "" else "「%s」" % out.get("zzzquux"),
        out.get("garbage"))
    if bad:
        detail += " · " + "; ".join(bad)
    record("导入 Word（.docx 真文件解压 + 自动补释义）", not bad, detail)


def check_myshelf():
    """生词本词典：词条集合、字段完整、例句含本词、排序口径、编号对齐、PDF 无孤页。"""
    code, out = run([sys.executable, "scripts/check_myshelf_booklet.py"])
    tail = [l for l in out.splitlines() if l.strip()]
    detail = " | ".join(tail[-3:]) if tail else ""
    record("生词本词典门禁（词条完整 / 例句含本词 / 排序 / 编号 / PDF 孤页）", code == 0, detail)


def check_word_usage():
    """用法层：高频+中频 2634 词全覆盖、结构完整、无重复；构建即校验。"""
    code, out = run(["node", "scripts/build_word_usage.js"])
    first = next((l for l in out.splitlines() if "期望" in l), "")
    ok = code == 0 and "缺 0 词" in first
    record("用法层数据门禁（高频+中频 2634 词全覆盖 / 每条搭配与考点 / 无重复）", ok, first or out.splitlines()[-1][:160])


def check_usage_essay():
    """用法工坊：8 组 × 13 条意图表达 + 90 组高级替换；字段完整、无重复、例句用上替换词。"""
    code, out = run([sys.executable, "scripts/check_usage_essay.py"])
    first = next((l for l in out.splitlines() if "意图表达" in l), "")
    ok = code == 0 and "PASS" in out and "104 条" in first
    record("用法工坊数据门禁（104 条意图 + 90 组替换 / 字段完整 / 无重复）", ok, first or out.strip()[-160:])


def check_word_upgrades():
    """全量升级表：高频 + 中频 2634 词，每个词有替换或明确标无需升级；分片与生成文件一致。"""
    code, out = run(["node", "scripts/build_word_upgrades.js", "--check"])
    last = next((l for l in out.splitlines() if "PASS" in l), "")
    m = re.search(r"覆盖 (\d+) = 升级 (\d+) \+ 无需升级 (\d+)", last)
    ok = code == 0 and "PASS" in out and bool(m) and int(m.group(1)) == 2634 and int(m.group(2)) + int(m.group(3)) == 2634
    record("全量升级表数据门禁（高/中频 2634 全覆盖 / 有升级+无需升级=2634 / 分片一致）", ok, last or out.strip()[-160:])


def check_words_core():
    """核心词书：站内整理 2742 词，顺序唯一、释义无页脚残留、与全词对齐一致。"""
    code, out = run([sys.executable, "scripts/build_words_core.py", "--check"])
    last = next((l for l in out.splitlines() if "PASS" in l), "")
    m = re.search(r"(\d+) 词（全词内 (\d+) / 缺失 (\d+)）", last)
    ok = code == 0 and bool(m) and int(m.group(1)) == 2742 and int(m.group(2)) + int(m.group(3)) == 2742
    record("核心词书数据门禁（2742 词 / 顺序唯一 / 释义清洗 / 与全词对齐）", ok, last or out.strip()[-160:])


def check_phrase_notes():
    """短语库：6 组 152 条，每条有 2–3 个搭配/句框与中文易错提醒，例句真的用上短语。"""
    code, out = run([sys.executable, "scripts/check_phrase_notes.py"])
    first = next((l for l in out.splitlines() if "短语" in l and "功能组" in l), "")
    ok = code == 0 and "PASS" in out and "152 条" in first
    record("短语库数据门禁（6 组 152 条 / 搭配与易错 / 例句用上短语）", ok, first or out.strip()[-160:])


def check_gloss_extra():
    """词表外释义补充层：四级词表 + 生词本词典，必收词全覆盖，文件与生成一致。"""
    code, out = run(["node", "scripts/build_word_gloss_extra.js", "--check"])
    first = next((l for l in out.splitlines() if "补充释义" in l), "")
    ok = code == 0 and "缺 0 词" in first and "内容与生成一致" in first
    record("词表外释义补充层门禁（四级词表 + 生词本词典 / 必收词全覆盖）", ok, first or out.strip()[-160:])


def check_translation_content():
    """翻译新增层：数量、字段、去重、合并结果、段落长度与句级批注。"""
    code, out = run(["node", "scripts/check_translation_content.js"])
    last = next((l for l in out.splitlines() if l.startswith("PASS") or l.startswith("FAIL")), "")
    record("翻译内容门禁（245 术语 / 178 表达 / 26 经典句 / 17 段落 / 新增字段与去重）",
           code == 0 and last.startswith("PASS"), last or out.strip()[-200:])


def main():
    external = os.environ.get("VERIFY_URL")
    httpd = None
    if external:
        base = external
    else:
        httpd, base = start_server()
    print("target", base, flush=True)
    check_syntax()
    check_markup()
    check_public_meta()
    check_cache()
    check_session()
    check_rights()
    check_share()
    check_type_floor()
    check_word_usage()
    check_usage_essay()
    check_word_upgrades()
    check_words_core()
    check_phrase_notes()
    check_gloss_extra()
    check_translation_content()
    check_reading_corpus()
    check_listening()
    check_print_consistency()
    check_myshelf()
    check_data()
    check_function()
    drv = browser()
    try:
        check_pdfs(base)
        check_audio(base)
        check_seek(drv, base)
        check_routes(drv, base)
        check_site_foot(drv, base)
        check_mobile_tabbar(drv, base)
        check_links(drv, base)
        check_features(drv, base)
        check_heading_order(drv, base)
        check_paper_inject_isolation(drv, base)
        check_paper_mobile(drv, base)
        check_translation_mobile(drv, base)
        check_word_loop_mobile(drv, base)
        check_study_ultrawide(drv, base)
        check_docx_import(drv, base)
    finally:
        drv.quit()
        if httpd:
            httpd.shutdown()
    failed = [n for n, ok, _ in results if not ok]
    print("\n=== 合计 %d 项，失败 %d ===" % (len(results), len(failed)))
    for name in failed:
        print("  FAIL", name)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.exit(main())
