"""校验听力语料是否符合六级大纲设定，并检查每题的答案定位。

规则来自《全国大学英语四、六级考试大纲》听力部分：
  长对话 2 篇，每篇 280–320 词，每篇 4 题
  听力篇章 2 篇，每篇 240–260 词，共 7 题
  讲座/讲话 3 篇，共约 1200 词，共 10 题
每题必须给出答案所在句 at，以及该句必须包含的片段 key——脚本据此核对定位，
不靠人工数行号。用法：python scripts/check_listening_corpus.py
"""
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

BANDS = {
    "conv": (280, 320),
    "passage": (240, 260),
    "talk": (350, 450),
}
EXPECT = {
    "conv": {"passages": 2, "questions": 8},
    "passage": {"passages": 2, "questions": 7},
    "talk": {"passages": 3, "questions": 10},
}
TOTAL_WORDS_TALK = (1050, 1350)


def load():
    """用 node 把数据文件求值成 JSON，避免在这里重写一遍 JS 解析。"""
    js = ("global.window={};require(process.argv[1]);"
          "process.stdout.write(JSON.stringify(window.CET6_LISTENING_EXAM));")
    out = subprocess.run(["node", "-e", js, os.path.join(ROOT, "data", "listening-exam.js")],
                         capture_output=True, text=True, encoding="utf-8", cwd=ROOT)
    if out.returncode != 0:
        raise SystemExit("数据文件求值失败：\n" + (out.stderr or out.stdout)[-800:])
    return json.loads(out.stdout)


def words(text):
    return len([t for t in text.replace("\n", " ").split(" ") if t])


def main():
    data = load()
    passages = data["passages"]
    problems = []
    seen = set()

    for p in passages:
        pid = p["id"]
        if pid in seen:
            problems.append("%s 篇号重复" % pid)
        seen.add(pid)
        sec = p["section"]
        if sec not in BANDS:
            problems.append("%s 未知 section=%s" % (pid, sec))
            continue
        total = sum(words(l["en"]) for l in p["lines"])
        lo, hi = BANDS[sec]
        if not lo <= total <= hi:
            problems.append("%s(%s) 词数 %d 不在 %d–%d" % (pid, sec, total, lo, hi))
        if not p["lines"]:
            problems.append("%s 没有句子" % pid)
        for i, l in enumerate(p["lines"]):
            if not l.get("en", "").strip():
                problems.append("%s 第 %d 句缺英文" % (pid, i))
            if not l.get("cn", "").strip():
                problems.append("%s 第 %d 句缺中文提示" % (pid, i))
            if l["spk"] not in p["speakers"]:
                problems.append("%s 第 %d 句说话人 %s 未在 speakers 里声明" % (pid, i, l["spk"]))
        for qi, q in enumerate(p["questions"]):
            tag = "%s 第 %d 题" % (pid, qi + 1)
            if len(q["opts"]) != 4:
                problems.append("%s 选项 %d 个，应为 4" % (tag, len(q["opts"])))
            if not (0 <= q["ans"] < len(q["opts"])):
                problems.append("%s 答案下标越界" % tag)
            if not (0 <= q["at"] < len(p["lines"])):
                problems.append("%s 答案句下标 %d 越界" % (tag, q["at"]))
                continue
            line = p["lines"][q["at"]]["en"].lower()
            if q["key"].lower() not in line:
                problems.append("%s 定位不符：第 %d 句里没有 “%s”" % (tag, q["at"] + 1, q["key"]))
            for t in q.get("trap", []):
                if t == q["ans"] or not (0 <= t < len(q["opts"])):
                    problems.append("%s 干扰项下标 %d 无效" % (tag, t))
            if not q.get("why", "").strip():
                problems.append("%s 缺解析" % tag)

    for sec, want in EXPECT.items():
        got_p = sum(1 for p in passages if p["section"] == sec)
        got_q = sum(len(p["questions"]) for p in passages if p["section"] == sec)
        if got_p != want["passages"]:
            problems.append("%s 篇数 %d，应为 %d" % (sec, got_p, want["passages"]))
        if got_q != want["questions"]:
            problems.append("%s 题数 %d，应为 %d" % (sec, got_q, want["questions"]))

    talk_words = sum(sum(words(l["en"]) for l in p["lines"]) for p in passages if p["section"] == "talk")
    if not TOTAL_WORDS_TALK[0] <= talk_words <= TOTAL_WORDS_TALK[1]:
        problems.append("讲座三篇共 %d 词，大纲要求约 1200（容差 %d–%d）" % (
            talk_words, TOTAL_WORDS_TALK[0], TOTAL_WORDS_TALK[1]))

    total_q = sum(len(p["questions"]) for p in passages)
    if total_q != 25:
        problems.append("总题数 %d，应为 25" % total_q)

    print("听力语料：%d 篇 %d 题，讲座共 %d 词" % (len(passages), total_q, talk_words))
    for p in passages:
        n = sum(words(l["en"]) for l in p["lines"])
        print("  %-3s %-8s %3d 词 %2d 句 %d 题" % (p["id"], p["section"], n, len(p["lines"]), len(p["questions"])))
    if problems:
        print("\n不合规 %d 处：" % len(problems))
        for x in problems:
            print("  ✗", x)
        return 1
    print("\n全部符合大纲设定，答案定位逐题核对通过。")
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    raise SystemExit(main())
