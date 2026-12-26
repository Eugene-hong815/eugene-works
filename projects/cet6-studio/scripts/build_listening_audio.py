"""生成六级听力音频：逐句合成 → 实测时长 → 拼整篇 → 输出句级时间表。

声音用微软 Edge 在线神经语音（本机已装 edge-tts，不需要密钥）。语速不靠猜：
先对每个声音做一次标定，再按目标 wpm 反推 rate；生成后逐篇实测，
不在 140–160 wpm（大纲区间）就直接失败退出。

用法：
  python scripts/build_listening_audio.py            # 生成全部
  python scripts/build_listening_audio.py --only c1  # 只重做一篇
  python scripts/build_listening_audio.py --check    # 只校验已有产物（回归用，不联网）
"""
import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORK = os.path.join(tempfile.gettempdir(), "cet6-listening-work")
OUT_AUDIO = os.path.join(ROOT, "audio", "listening")
OUT_DATA = os.path.join(ROOT, "data", "listening-audio.js")

TARGET_WPM = 146.0            # 标定目标（按实测留余量，见下方逐篇校正）
WPM_BAND = (140.0, 160.0)     # 大纲区间，实测超界即失败
GAP_SENTENCE = 0.40           # 句间静音
GAP_SPEAKER = 0.70            # 换说话人
SAMPLE_RATE = 24000
BITRATE = "48k"

# 说话人 → 声音。M/W 用一男一女，N 用旁白；改这里即可整批换声。
VOICES = {
    "M": "en-US-AndrewMultilingualNeural",
    "W": "en-US-AvaMultilingualNeural",
    "N": "en-US-AvaMultilingualNeural",
}

CALIB_TEXT = ("The committee decided to postpone the launch until the data "
              "were verified by two independent groups.")


def run(cmd):
    p = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if p.returncode != 0:
        raise SystemExit("命令失败：%s\n%s" % (" ".join(cmd[:6]), (p.stderr or p.stdout)[-600:]))
    return p.stdout


def ffprobe_dur(path):
    out = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", path])
    return float(json.loads(out)["format"]["duration"])


def load_corpus():
    js = ("global.window={};require(process.argv[1]);"
          "process.stdout.write(JSON.stringify(window.CET6_LISTENING_EXAM));")
    out = subprocess.run(["node", "-e", js, os.path.join(ROOT, "data", "listening-exam.js")],
                         capture_output=True, text=True, encoding="utf-8", cwd=ROOT)
    if out.returncode != 0:
        raise SystemExit("语料求值失败：\n" + (out.stderr or out.stdout)[-600:])
    return json.loads(out.stdout)["passages"]


def words(text):
    return len([t for t in re.split(r"\s+", text.strip()) if t])


def synth(text, voice, rate, dst):
    """用 edge-tts 合成一段。rate 形如 '-18%'。"""
    import asyncio
    import edge_tts

    async def go():
        await edge_tts.Communicate(text, voice, rate=rate).save(dst)

    asyncio.run(go())


def rate_str(speed):
    """1.0 → '+0%'，0.92 → '-8%'。"""
    pct = int(round((speed - 1.0) * 100))
    return ("+%d%%" if pct >= 0 else "%d%%") % pct


def cached_clip(text, voice, speed):
    """同一句 + 同一声音 + 同一语速不重复合成。"""
    key = hashlib.md5(("%s|%s|%s" % (text, voice, rate_str(speed))).encode("utf-8")).hexdigest()[:16]
    path = os.path.join(WORK, "clips", key + ".mp3")
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        tmp = path + ".part"
        synth(text, voice, rate_str(speed), tmp)
        os.replace(tmp, path)
    return path


def silence(sec):
    key = "sil-%d" % int(sec * 100)
    path = os.path.join(WORK, key + ".mp3")
    if not os.path.exists(path):
        os.makedirs(WORK, exist_ok=True)
        run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "lavfi",
             "-i", "anullsrc=r=%d:cl=mono" % SAMPLE_RATE, "-t", str(sec),
             "-c:a", "libmp3lame", "-b:a", BITRATE, path])
    return path


def calibrate(voice):
    """先按 0% 合成一句标定文本，量出实际 wpm，再反推需要的语速倍数。"""
    path = os.path.join(WORK, "calib-" + re.sub(r"\W", "", voice) + ".mp3")
    if not os.path.exists(path):
        os.makedirs(WORK, exist_ok=True)
        synth(CALIB_TEXT, voice, "+0%", path)
    dur = ffprobe_dur(path)
    base = words(CALIB_TEXT) / dur * 60.0
    speed = max(0.6, min(1.2, TARGET_WPM / base))
    return speed, round(base, 1)


def build_passage(p, rates):
    clips = []
    for i, line in enumerate(p["lines"]):
        voice = VOICES[line["spk"]]
        src = cached_clip(line["en"], voice, rates[voice])
        clips.append({"i": i, "spk": line["spk"], "file": src, "dur": round(ffprobe_dur(src), 3)})

    timeline = []
    t = 0.0
    for idx, c in enumerate(clips):
        timeline.append({"spk": c["spk"], "start": round(t, 3), "dur": c["dur"]})
        t += c["dur"]
        if idx < len(clips) - 1:
            nxt = clips[idx + 1]["spk"]
            t += GAP_SPEAKER if nxt != c["spk"] else GAP_SENTENCE

    # 拼接：句与句之间插静音，最后统一重编码，避免参数不一致导致爆音
    parts = []
    for idx, c in enumerate(clips):
        parts.append(c["file"])
        if idx < len(clips) - 1:
            nxt = clips[idx + 1]["spk"]
            parts.append(silence(GAP_SPEAKER if nxt != c["spk"] else GAP_SENTENCE))
    lst = os.path.join(WORK, "concat-%s.txt" % p["id"])
    with open(lst, "w", encoding="utf-8") as f:
        for x in parts:
            f.write("file '%s'\n" % x.replace("\\", "/"))
    dst = os.path.join(OUT_AUDIO, p["id"] + ".mp3")
    run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "concat", "-safe", "0",
         "-i", lst, "-c:a", "libmp3lame", "-b:a", BITRATE, "-ar", str(SAMPLE_RATE), "-ac", "1", dst])

    total_speech = sum(c["dur"] for c in clips)
    nwords = sum(words(l["en"]) for l in p["lines"])
    wpm = nwords / total_speech * 60.0
    used = sorted({VOICES[l["spk"]] for l in p["lines"]})
    return {
        "id": p["id"],
        "file": "audio/listening/%s.mp3" % p["id"],
        "words": nwords,
        "speechSeconds": round(total_speech, 2),
        "seconds": round(ffprobe_dur(dst), 2),
        "wpm": round(wpm, 1),
        "voices": {s: VOICES[s] for s in p["speakers"]},
        "rate": sorted({rate_str(rates[v]) for v in used}),
        "clips": timeline
    }


def build_with_retry(p, rates, tries=3):
    """标定是声音级的，同一把声音读不同篇章会差 ±10%，所以按实测再校正一轮。"""
    rec = None
    for _ in range(tries):
        rec = build_passage(p, rates)
        if WPM_BAND[0] <= rec["wpm"] <= WPM_BAND[1]:
            return rec
        for v in sorted({VOICES[l["spk"]] for l in p["lines"]}):
            rates[v] = max(0.6, min(1.2, rates[v] * TARGET_WPM / rec["wpm"]))
    return rec


def write_manifest(records):
    body = ("/* 听力音频时间表（由 scripts/build_listening_audio.py 生成，不要手改）\n"
            "   clips[i] 对应 data/listening-exam.js 里同一篇 lines[i] 的起止秒数。\n"
            "   wpm 为语音净语速（不含句间静音），构建时按大纲 140–160 卡过。 */\n"
            "window.CET6_LISTENING_AUDIO = ")
    text = body + json.dumps({"generatedBy": "scripts/build_listening_audio.py",
                              "gapSentence": GAP_SENTENCE, "gapSpeaker": GAP_SPEAKER,
                              "passages": records}, ensure_ascii=False, indent=1) + ";\n"
    with open(OUT_DATA, "w", encoding="utf-8") as f:
        f.write(text)


def check_only():
    if not os.path.exists(OUT_DATA):
        print("还没有生成过音频：先跑 python scripts/build_listening_audio.py")
        return 1
    src = open(OUT_DATA, encoding="utf-8").read()
    payload = json.loads(re.search(r"window\.CET6_LISTENING_AUDIO = (\{.*\});\s*$", src, re.S).group(1))
    corpus = {p["id"]: p for p in load_corpus()}
    bad = []
    for rec in payload["passages"]:
        pid = rec["id"]
        path = os.path.join(ROOT, rec["file"].replace("/", os.sep))
        if not os.path.exists(path):
            bad.append("%s 音频文件缺失" % pid)
            continue
        if pid not in corpus:
            bad.append("%s 在语料里已不存在" % pid)
            continue
        if len(rec["clips"]) != len(corpus[pid]["lines"]):
            bad.append("%s 句数 %d 与语料 %d 不一致" % (pid, len(rec["clips"]), len(corpus[pid]["lines"])))
        if not WPM_BAND[0] <= rec["wpm"] <= WPM_BAND[1]:
            bad.append("%s 语速 %.1f wpm 不在 %d–%d" % (pid, rec["wpm"], WPM_BAND[0], WPM_BAND[1]))
        # 时间表必须单调且不超过文件实际时长
        end = rec["clips"][-1]["start"] + rec["clips"][-1]["dur"] if rec["clips"] else 0
        real = ffprobe_dur(path)
        if end > real + 0.6:
            bad.append("%s 最后一句结束在 %.2fs，文件只有 %.2fs" % (pid, end, real))
        for i in range(1, len(rec["clips"])):
            if rec["clips"][i]["start"] < rec["clips"][i - 1]["start"]:
                bad.append("%s 时间表非单调" % pid)
                break
        if abs(real - rec["seconds"]) > 1.0:
            bad.append("%s 记录时长 %.1fs 与实际 %.1fs 差太多" % (pid, rec["seconds"], real))
    for pid in corpus:
        if pid not in {r["id"] for r in payload["passages"]}:
            bad.append("%s 还没有音频（跑一次构建）" % pid)
    print("音频清单：%d 篇，语速 %.0f–%.0f wpm，总时长 %.0f 分钟" % (
        len(payload["passages"]),
        min(r["wpm"] for r in payload["passages"]),
        max(r["wpm"] for r in payload["passages"]),
        sum(r["seconds"] for r in payload["passages"]) / 60))
    if bad:
        for x in bad:
            print("  ✗", x)
        return 1
    print("全部通过：文件存在、句数对齐、时间表单调、语速在大纲区间。")
    return 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--force", action="store_true", help="忽略已缓存的句子重新合成")
    args = ap.parse_args()

    if args.check:
        return check_only()

    if args.force and os.path.isdir(WORK):
        shutil.rmtree(WORK, ignore_errors=True)
    os.makedirs(WORK, exist_ok=True)
    os.makedirs(OUT_AUDIO, exist_ok=True)

    passages = load_corpus()
    if args.only:
        passages = [p for p in passages if p["id"] == args.only]
        if not passages:
            raise SystemExit("没有这篇：%s" % args.only)

    rates = {}
    for v in sorted({VOICES[s] for p in passages for s in p["speakers"]}):
        if v not in rates:
            speed, base = calibrate(v)
            rates[v] = speed
            print("标定 %-32s 0%% 时 %.0f wpm → 起始语速 %s" % (v, base, rate_str(speed)))

    old = {}
    if os.path.exists(OUT_DATA) and args.only:
        src = open(OUT_DATA, encoding="utf-8").read()
        m = re.search(r"window\.CET6_LISTENING_AUDIO = (\{.*\});\s*$", src, re.S)
        if m:
            for r in json.loads(m.group(1))["passages"]:
                old[r["id"]] = r

    records = []
    for p in passages:
        rec = build_with_retry(p, rates)
        records.append(rec)
        flag = "OK " if WPM_BAND[0] <= rec["wpm"] <= WPM_BAND[1] else "!! "
        print("%s%-3s %4d 词  语音 %3.0fs  整篇 %3.0fs  %3.0f wpm  rate %s" % (
            flag, p["id"], rec["words"], rec["speechSeconds"], rec["seconds"], rec["wpm"],
            ",".join(rec["rate"])))

    if args.only:
        merged = [r for pid, r in old.items() if pid not in {x["id"] for x in records}]
        records = sorted(merged + records, key=lambda r: r["id"])

    write_manifest(records)
    over = [r for r in records if not WPM_BAND[0] <= r["wpm"] <= WPM_BAND[1]]
    if over:
        print("\n语速超界，未通过：")
        for r in over:
            print("  %s %.1f wpm" % (r["id"], r["wpm"]))
        return 1
    size = sum(os.path.getsize(os.path.join(OUT_AUDIO, r["id"] + ".mp3")) for r in records)
    print("\n写出 %d 篇，音频合计 %.1f MB，清单 %s" % (len(records), size / 1048576.0, "data/listening-audio.js"))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    raise SystemExit(main())
