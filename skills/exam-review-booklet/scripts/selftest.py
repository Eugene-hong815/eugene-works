#!/usr/bin/env python3
"""exam-review-booklet 工具自检：模板、切换、扫描、覆盖、黑白。"""
from __future__ import annotations

import sys
import tempfile
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPT_DIR))

import accept  # noqa: E402
import answer_lint  # noqa: E402
import blueprint  # noqa: E402
import build_pdf  # noqa: E402
import examctl  # noqa: E402
import make_flashcards  # noqa: E402
import check_coverage  # noqa: E402
import extract_text  # noqa: E402
import scan_text  # noqa: E402
import slide_audit  # noqa: E402
import atomize  # noqa: E402
import blockify  # noqa: E402
import crossmap  # noqa: E402
import inventory  # noqa: E402
import project_audit  # noqa: E402
import legacy_parity  # noqa: E402
import number_audit  # noqa: E402
import pipeline  # noqa: E402
import ppt_convert  # noqa: E402
import pptx_utils  # noqa: E402
import render_slides  # noqa: E402
import source_guard  # noqa: E402
import trace_coverage  # noqa: E402
import verify_pdf  # noqa: E402


def test_templates() -> None:
    for key in ("recite", "closed", "open", "open-loose", "scope", "examples", "exam",
                "brief", "exercises", "exercises-blank", "predict", "predict-blank",
                "sprint", "errors", "cards"):
        assert key in build_pdf.TEMPLATES, key
        assert (build_pdf.TEMPLATE_DIR / build_pdf.TEMPLATES[key]).exists(), key
    for sty in ("review-common.sty", "review-qa.sty"):
        assert (build_pdf.TEMPLATE_DIR / sty).exists(), sty
    assert build_pdf.DEFAULT_PAGE_LIMITS["exam"] == 6
    assert build_pdf.DEFAULT_PAGE_LIMITS["recite"] == 18
    assert build_pdf.DEFAULT_PAGE_LIMITS["brief"] == 14
    assert build_pdf.MODE_BY_TEMPLATE["exercises-blank"] == "exercises-blank"
    assert "\\rvanswersfalse" in (build_pdf.TEMPLATE_DIR / "review-exercises-blank.tex").read_text(encoding="utf-8")
    assert "\\rvanswersfalse" in (build_pdf.TEMPLATE_DIR / "review-predict-blank.tex").read_text(encoding="utf-8")
    assert "\\bchapter" in (build_pdf.TEMPLATE_DIR / "review-brief.tex").read_text(encoding="utf-8")
    assert "addcontentsline" in (build_pdf.TEMPLATE_DIR / "review-brief.tex").read_text(encoding="utf-8")
    assert "\\sprinthead" in (build_pdf.TEMPLATE_DIR / "review-sprint.tex").read_text(encoding="utf-8")
    assert "\\erritem" in (build_pdf.TEMPLATE_DIR / "review-errors.tex").read_text(encoding="utf-8")
    assert "\\card" in (build_pdf.TEMPLATE_DIR / "review-cards.tex").read_text(encoding="utf-8")
    common = (build_pdf.TEMPLATE_DIR / "review-common.sty").read_text(encoding="utf-8")
    assert "pdflang" in common and "pdfsubject" in common and "\\rvcover" in common
    assert build_pdf.MODE_BY_TEMPLATE["cards"] == "flashcards"
    assert build_pdf.DEFAULT_PAGE_LIMITS["sprint"] == 4
    for script in ("blueprint.py", "answer_lint.py", "make_flashcards.py", "examctl.py"):
        assert (build_pdf.SCRIPT_DIR / script).exists(), script
    profile_text = (build_pdf.SKILL_DIR / "assets" / "profile.yaml").read_text(encoding="utf-8")
    assert "slide_audit:" in profile_text and "atom_max_chars:" in profile_text


def test_scaffold_switch() -> None:
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        (root / "source").mkdir()
        (root / "source" / "content.tex").write_text("正文", encoding="utf-8")
        src, notes = build_pdf.ensure_scaffold(root, "recite", False)
        main = src / "main.tex"
        assert "\\input{content}" in main.read_text(encoding="utf-8")
        assert any("已复制模板" in n for n in notes), notes
        build_pdf.patch_course(main, "测试课程", "背诵速记版")
        src, notes = build_pdf.ensure_scaffold(root, "exam", False)
        text = main.read_text(encoding="utf-8")
        assert "\\examhead" in text and "\\fighere" in text and "1.30" in text, text[:300]
        assert any("已切换为 exam" in n for n in notes), notes
        custom = text + "\n% custom-main-change\n"
        main.write_text(custom, encoding="utf-8")
        src, notes = build_pdf.ensure_scaffold(root, "recite", False)
        assert main.read_text(encoding="utf-8") == custom
        assert any("加 --force-template" in n for n in notes), notes
        # sty 同步按内容比较，不依赖 mtime：目标 sty 更新但内容旧时也要覆盖
        import os
        import time
        sty = src / "review-common.sty"
        sty.write_text("% stale style\n", encoding="utf-8")
        future = time.time() + 3600
        os.utime(sty, (future, future))
        _, notes2 = build_pdf.ensure_scaffold(root, "recite", False)
        assert sty.read_bytes() == (build_pdf.TEMPLATE_DIR / "review-common.sty").read_bytes()
        assert any("已更新 review-common.sty" in n for n in notes2), notes2


def test_scan() -> None:
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        (root / "good.tex").write_text(
            "\\documentclass{article}\\begin{document}\n"
            "常设机构（Permanent Establishment，PE）是固定营业场所。\n"
            "来源：课件第 22 页。AI 自造答案：按公式复算。\n"
            "\\end{document}\n", encoding="utf-8")
        r = scan_text.scan(root, scan_text.DEFAULT_BANNED)
        assert r["pass"], r
        (root / "bad.tex").write_text(
            "\\documentclass{article}\\begin{document}\n"
            "注意：这里——有禁用词与\"直引号\"。索引 p. 3。\n"
            "\\end{document}\n", encoding="utf-8")
        r2 = scan_text.scan(root, scan_text.DEFAULT_BANNED)
        assert not r2["pass"]
        assert len(r2["banned_words"]) >= 1 and len(r2["long_dash"]) >= 1
        assert len(r2["straight_quotes"]) >= 1 and len(r2["hardcoded_page_refs"]) >= 1

    # 被 \input 的分块文件没有 \begin{document}，也必须被扫描
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        (root / "part.tex").write_text("注意：分块文件中的禁用词也要抓。\n", encoding="utf-8")
        r3 = scan_text.scan(root, scan_text.DEFAULT_BANNED)
        assert not r3["pass"] and r3["banned_words"], r3


def test_exam_mode() -> None:
    banned = scan_text.DEFAULT_BANNED
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        good = (
            "\\section{名词解释}\n"
            "\\term{1}{机会成本} 把资源用于某种用途时放弃的最高收益。\n"
            "题干中的“政策思路与拓展”属于正常设问，不是提示框标签。\n"
            "\\fighere[0.7]{figures/a.pdf}{图注}{fig:a}\n"
        )
        (root / "content.tex").write_text(good, encoding="utf-8")
        r = scan_text.scan(root, banned, mode="exam")
        assert r["pass"], r
        assert r["exam_figure_count"] == 1 and r["exam_box_count"] == 0
        bad = good + (
            "来源：PPT 第 1 页。AI 自造答案。\n"
            "思路：先写公式再代入。\n"
            "\\begin{defblock}必背内容\\end{defblock}\n"
            "\\fighere[0.7]{figures/b.pdf}{图注}{fig:b}\n"
        )
        (root / "content.tex").write_text(bad, encoding="utf-8")
        r2 = scan_text.scan(root, banned, mode="exam")
        assert not r2["pass"], r2
        types = {x["type"] for x in r2["exam_leaks"]}
        assert "figure_count" in types and "box_count" in types and "source_or_material" in types, types
        assert "ai_label" in types and "study_aid" in types, types
        r3 = scan_text.scan(root, banned, mode="auto")
        assert r3["pass"], r3  # 非 exam 模式不启用考场版禁忌

    # 行内 main.tex：正文中的图表要计入；导言区宏定义的 \includegraphics 不计入
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        (root / "main.tex").write_text(
            "\\documentclass{article}\n"
            "\\newcommand{\\fighere}[1]{\\includegraphics{#1}}\n"
            "\\begin{document}\n"
            "\\fighere{figures/a.pdf}\n"
            "\\end{document}\n", encoding="utf-8")
        assert scan_text.count_exam_figures_and_boxes(root) == (1, 0)
        (root / "main.tex").write_text(
            "\\documentclass{article}\n"
            "\\newcommand{\\fighere}[1]{\\includegraphics{#1}}\n"
            "\\begin{document}\n"
            "\\begin{tcolorbox}框\\end{tcolorbox}\n"
            "\\end{document}\n", encoding="utf-8")
        assert scan_text.count_exam_figures_and_boxes(root) == (0, 1)


def test_dual_versions() -> None:
    assert verify_pdf.blank_text_leaks("1. 题干。\n答案：B") == ["答案："]
    assert verify_pdf.blank_text_leaks("答案与解析 易错：主谓混乱 回查第2章") == ["回查", "易错：", "答案与解析"]
    assert verify_pdf.blank_text_leaks("1. 题干 A ... B ... C ... D ...") == []
    assert verify_pdf.blank_text_leaks("先遮住答案自测，再对照解析找错因") == ["对照解析", "遮住答案"]
    assert verify_pdf.blank_text_leaks("答案解析：略；查看答案") == ["查看答案", "答案解析"]
    assert check_coverage.latex_plain(r"\textbf{答案：}B") == "答案：B"
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        src = root / "source"; src.mkdir()
        (src / "content.tex").write_text("第一题 增值税零税率\n参考答案 B\n第二题 留抵退税\n留抵税额退还\n", encoding="utf-8")
        tsv = root / "questions.tsv"
        tsv.write_text(
            "id\ttype\tstem_key\tanswer_key\tstatus\n"
            "1\t单选\t增值税零税率\t参考答案 B\tdone\n"
            "2\t名词解释\t留抵退税\t留抵税额退还\tdone\n", encoding="utf-8")
        full = check_coverage.check(tsv, src, fmt="qa")
        assert full["mode"] == "qa" and full["pass"], full
        assert full["total"] == 2
        blank_res = check_coverage.check(tsv, src, fmt="qa", blank=True)
        assert blank_res["pass"], blank_res
        # 答案版少了一条 answer_key -> 失败
        tsv2 = root / "questions2.tsv"
        tsv2.write_text(
            "id\ttype\tstem_key\tanswer_key\tstatus\n"
            "1\t单选\t增值税零税率\t完全不存在的答案\tdone\n", encoding="utf-8")
        assert not check_coverage.check(tsv2, src, fmt="qa")["pass"]
        assert check_coverage.check(tsv2, src, fmt="qa", blank=True)["pass"]
        # 无答案版仍漏题面 -> 失败
        tsv3 = root / "questions3.tsv"
        tsv3.write_text(
            "id\ttype\tstem_key\tanswer_key\tstatus\n"
            "9\t单选\t没有讲过的知识点\t任意\tdone\n", encoding="utf-8")
        assert not check_coverage.check(tsv3, src, fmt="qa", blank=True)["pass"]
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        (root / "source").mkdir()
        (root / "source" / "content.tex").write_text("正文", encoding="utf-8")
        src, notes = build_pdf.ensure_scaffold(root, "exercises-blank", False)
        assert (src / "review-qa.sty").exists(), notes
        main = (src / "main.tex").read_text(encoding="utf-8")
        assert "review-exercises-blank" not in main and "\\rvanswersfalse" in main, notes


def test_coverage() -> None:
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        (root / "content.tex").write_text(
            "常设机构；间接抵免；分国限额\n% 资本弱化：注释中的词不算正文覆盖\n", encoding="utf-8")
        cl = root / "scope.tsv"
        cl.write_text("常设机构\t常设机构|PE\n间接抵免\t间接抵免\n资本弱化\t资本弱化|债资比\n", encoding="utf-8")
        res = check_coverage.check(cl, root)
        assert res["mode"] == "scope"
        assert res["covered"] == 2 and res["missing"] == ["资本弱化"]

        # 考场题目账本：stem_key 命中 + 全 done + 分值可加总才算通过
        eq = root / "exam_questions.tsv"
        (root / "content.tex").write_text("机会成本；罗伯津斯基定理", encoding="utf-8")
        eq.write_text(
            "id\ttype\tpoints\tstem_key\tanswer_loc\tstatus\n"
            "E1\t名词解释\t5\t机会成本\tP1\tdone\n"
            "E2\t简答\t10\t罗伯津斯基定理|Rybczynski\tP1-2\tdone\n",
            encoding="utf-8")
        r = check_coverage.check(eq, root)
        assert r["mode"] == "exam" and r["pass"], r
        assert r["covered"] == 2 and r["points_total"] == 15, r
        assert check_coverage.check(eq, root, expected_points=15, expected_count=2)["pass"]
        bad_sum = check_coverage.check(eq, root, expected_points=100, expected_count=3)
        assert not bad_sum["pass"] and any("总分" in x for x in bad_sum["problems"]), bad_sum
        assert any("题目数" in x for x in bad_sum["problems"]), bad_sum
        eq_preamble = root / "exam_preamble.tsv"
        eq_preamble.write_text(
            "id\ttype\tpoints\tstem_key\tanswer_loc\tstatus\n"
            "E9\t简答\t5\t关税\tP2\tdone\n", encoding="utf-8")
        (root / "main.tex").write_text(
            "\\documentclass{article}\n"
            "\\newcommand{\\foo}{关税}\n"
            "\\begin{document}\n"
            "\\input{content}\n"
            "\\end{document}\n", encoding="utf-8")
        assert not check_coverage.check(eq_preamble, root)["pass"]  # 导言区不参与覆盖
        assert check_coverage.check(eq, root)["pass"]
        eq.write_text(
            "id\ttype\tpoints\tstem_key\tanswer_loc\tstatus\n"
            "E1\t名词解释\t5\t机会成本\tP1\tdone\n"
            "E2\t简答\t10\t列昂惕夫悖论\t\tpending\n"
            "E3\t计算\tx\t关税\tP2\tdone\n",
            encoding="utf-8")
        bad = check_coverage.check(eq, root)
        assert not bad["pass"] and "E2" in bad["missing"]
        assert any("status=pending" in x for x in bad["problems"])
        assert any("points 不是数字" in x for x in bad["problems"])
        assert any("answer_loc 为空" in x for x in bad["problems"])
        eq.write_text(
            "id\ttype\tpoints\tstem_key\tanswer_loc\tstatus\n"
            "E1\t名词解释\t0\t机会成本\tP1\tdone\n"
            "E2\t简答\t10\t罗伯津斯基定理\tP1\tdone\n", encoding="utf-8")
        zero = check_coverage.check(eq, root)
        assert not zero["pass"] and any("必须 > 0" in x for x in zero["problems"]), zero


def test_extract_targets() -> None:
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        (root / "a").mkdir(); (root / "b").mkdir()
        p1 = root / "a" / "report.md"; p1.write_text("甲", encoding="utf-8")
        p2 = root / "a" / "report.txt"; p2.write_text("乙", encoding="utf-8")
        p3 = root / "b" / "report.md"; p3.write_text("丙", encoding="utf-8")
        out = root / "out"
        used: set[Path] = set()
        res = [extract_text.process(p, out, root, used) for p in (p1, p2, p3)]
        outs = [Path(r["output"]) for r in res]
        assert len(set(outs)) == 3 and all(p.exists() for p in outs), outs
        assert (out / "a" / "report.txt").read_text(encoding="utf-8") == "# report.md\n\n甲\n"
        assert (out / "b" / "report.txt").read_text(encoding="utf-8") == "# report.md\n\n丙\n"


def test_build_verify_helpers() -> None:
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        src = root / "source"; src.mkdir()
        main = src / "main.tex"; main.write_text("正文甲", encoding="utf-8")
        f1 = build_pdf.source_fingerprint(src)
        assert f1 == build_pdf.source_fingerprint(src)
        main.write_text("正文乙", encoding="utf-8")
        assert build_pdf.source_fingerprint(src) != f1
        (src / "review-common.sty").write_text('\newcommand{\\x}{""}\n', encoding="utf-8")
        (main).write_text("正文乙\n", encoding="utf-8")
        assert verify_pdf.count_straight_quotes(src) == 0
        (src / "part.tex").write_text('直引号 "x"\n', encoding="utf-8")
        assert verify_pdf.count_straight_quotes(src) == 2

        assert build_pdf.validate_deliver_name("复习册.pdf") == "复习册.pdf"
        for bad in ("", " ", ".", "..", "../x.pdf", "sub/x.pdf", "sub\\x.pdf", "/tmp/x.pdf"):
            try:
                build_pdf.validate_deliver_name(bad)
                raise AssertionError(f"应拒绝交付文件名：{bad!r}")
            except ValueError:
                pass
        clean = {"errors": [], "missing_chars": [], "overfull_over_5pt": [], "undefined_refs": []}
        good, reasons = build_pdf.evaluate_gate(True, clean, {"pass": True, "pages": 1}, 10)
        assert good and not reasons, reasons
        good, reasons = build_pdf.evaluate_gate(True, clean, None, 10, skip_verify=True)
        assert not good and any("--skip-verify" in r for r in reasons), reasons
        good, reasons = build_pdf.evaluate_gate(True, clean, {"pass": False, "pages": 1, "reasons": ["pdf bad"]}, 10)
        assert not good and "pdf bad" in reasons, reasons
        good, reasons = build_pdf.evaluate_gate(True, clean, {"pass": True, "pages": 11}, 10)
        assert not good and any("页数" in r for r in reasons), reasons


def test_slide_audit() -> None:
    from pptx import Presentation
    from pptx.dml.color import RGBColor
    from pptx.util import Inches
    from PIL import Image

    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        src = root / "课件"
        src.mkdir()
        img = root / "sample.png"
        Image.new("RGB", (40, 30), (200, 30, 30)).save(img)
        prs = Presentation()
        s1 = prs.slides.add_slide(prs.slide_layouts[0])
        s1.shapes.title.text = "课程导论"
        s1.placeholders[1].text = "副标题"
        tb = s1.shapes.add_textbox(Inches(1), Inches(3), Inches(6), Inches(1))
        run = tb.text_frame.paragraphs[0].add_run()
        run.text = "重点：定义 a=b+c"
        run.font.bold = True
        run.font.color.rgb = RGBColor(0xC0, 0, 0)
        s1.notes_slide.notes_text_frame.text = "备注：必背公式"
        s2 = prs.slides.add_slide(prs.slide_layouts[6])
        s2.shapes.add_textbox(Inches(1), Inches(1), Inches(4), Inches(1)).text_frame.text = "公式表"
        table = s2.shapes.add_table(2, 2, Inches(1), Inches(2), Inches(5), Inches(2)).table
        table.cell(0, 0).text = "变量"
        table.cell(0, 1).text = "含义"
        table.cell(1, 0).text = "P"
        table.cell(1, 1).text = "价格"
        s2.shapes.add_picture(str(img), Inches(6), Inches(2), width=Inches(1))
        s3 = prs.slides.add_slide(prs.slide_layouts[6])
        group = s3.shapes.add_group_shape()
        group.shapes.add_textbox(Inches(1), Inches(1), Inches(5), Inches(1)).text_frame.text = "组内关键点"
        s4 = prs.slides.add_slide(prs.slide_layouts[6])
        s4.shapes.add_textbox(Inches(1), Inches(1), Inches(4), Inches(1)).text_frame.text = "隐藏页内容"
        s4._element.set("show", "0")
        s5 = prs.slides.add_slide(prs.slide_layouts[8])
        s5.placeholders[1].insert_picture(str(img))
        deck = src / "lecture.pptx"
        prs.save(deck)

        out = root / "audit"
        res = slide_audit.audit(src, out, assets=True)
        assert res["counts"]["decks"] == 1 and res["counts"]["slides"] == 5, res
        assert res["counts"]["hidden"] == 1 and res["counts"]["tables"] == 1, res
        assert res["counts"]["images"] == 2 and res["counts"]["charts"] == 0, res
        assert res["counts"]["notes_slides"] == 1 and res["counts"]["red_slides"] == 1, res
        assert res["counts"]["bold_slides"] == 1 and res["counts"]["assets"] >= 2, res
        rows = (out / "slides.tsv").read_text(encoding="utf-8").splitlines()
        assert rows[1].startswith("lecture.pptx\t1\t0\t课程导论"), rows[1]
        assert "组内关键点" in rows[3] and "\t1\t" in rows[3], rows[3]
        assert "\t1\t" in rows[4] and "hidden" in rows[4], rows[4]
        assert "image_only" in rows[5] and "_img" in rows[5], rows[5]
        for asset in (out / "ppt_assets").glob("*"):
            assert asset.stat().st_size > 0
        table_asset = next((out / "ppt_assets").glob("*_tbl*.tsv"))
        assert "变量" in table_asset.read_text(encoding="utf-8")
        text, info = extract_text.extract_pptx(deck)
        assert "组内关键点" in text and "备注：必背公式" in text, text[:300]
        assert "[slide 4]（隐藏页）" in text and info["pages"] == 5
        from types import SimpleNamespace
        xml = (b'<dgm:dataModel xmlns:dgm="http://schemas.openxmlformats.org/drawingml/2006/diagram" '
               b'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:t>\xe6\x88\x98\xe7\x95\xa5\xe5\x9c\xb0\xe5\x9b\xbe</a:t></dgm:dataModel>')
        rel = SimpleNamespace(reltype="http://schemas.openxmlformats.org/officeDocument/2006/relationships/diagramData",
                              target_part=SimpleNamespace(blob=xml))
        fake = SimpleNamespace(part=SimpleNamespace(rels={"rId1": rel}))
        assert pptx_utils.smartart_texts(fake) == ["战略地图"]
        try:
            slide_audit.audit(src, src / "inside")
            raise AssertionError("输出目录位于输入目录内时应拒绝")
        except ValueError:
            pass
        legacy = root / "legacy"; legacy.mkdir()
        (legacy / "old.ppt").write_bytes(b"legacy")
        try:
            slide_audit.audit(legacy, root / "legacy_out")
            raise AssertionError("仅 .ppt 时应报转换提示")
        except ValueError as exc:
            assert "旧版 .ppt" in str(exc), exc


def test_atomize() -> None:
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        raw = root / "raw"
        raw.mkdir()
        (raw / "lecture.txt").write_text(
            "# lecture.txt\n\n"
            "[slide 1]\n"
            "机会成本是指放弃的最高收益。\n"
            "重点：利润公式 π = TR - TC\n"
            "项目 | 数值\n"
            "例1 求利润？\n"
            "这是第一句比较长的说明文字。这是第二句比较长的说明文字。\n"
            "谢谢聆听\n"
            "[slide 2]\n"
            "机会成本是指放弃的最高收益。\n"
            "[slide 3]\n"
            "500\n"
            "机会成本\n"
            "机会成本\n",
            encoding="utf-8",
        )
        audit_tsv = root / "slides.tsv"
        audit_tsv.write_text(
            "source\tslide\tsignals\tlayout_guess\tflags\n"
            "lecture.pptx\t1\tred=1;bold=2\tconcept\tnotes\n",
            encoding="utf-8",
        )
        out = root / "atoms.tsv"
        res = atomize.atomize(raw, out, slides_tsv=audit_tsv, max_chars=25)
        rows = res["rows"]
        kinds = {r["kind"] for r in rows}
        assert {"term", "formula", "table_row", "question", "boilerplate"} <= kinds, kinds
        first = next(r for r in rows if r["text"].startswith("机会成本"))
        assert first["kind"] == "term" and "red=1" in first["slide_signals"], first
        dup = next(r for r in rows if r["locator"].startswith("slide 2"))
        assert dup["dup_of"] == first["atom_id"] and dup["decision"] == "merge_candidate", dup
        assert any(r["kind"] == "boilerplate" and r["decision"] == "drop_candidate" for r in rows)
        assert any("split_long" in r["note"] for r in rows)
        header = out.read_text(encoding="utf-8").splitlines()[0].split("\t")
        assert header == atomize.ATOM_COLS, header
        summary = res["summary"]
        assert summary["atoms"] == len(rows) and summary["signal_joined"] >= 1, summary
        raw2 = root / "raw2"
        raw2.mkdir()
        (raw2 / "doc.txt").write_text(
            "# doc.txt\n\n[标题 1] 第一章 总论\n[para 1] 常设机构是指固定营业场所。\n",
            encoding="utf-8",
        )
        res2 = atomize.atomize(raw2, root / "atoms2.tsv")
        heading = next(r for r in res2["rows"] if "总论" in r["text"])
        assert heading["kind"] == "heading" and heading["locator"] == "标题 1", heading
        (raw2 / "hidden.txt").write_text(
            "# hidden.txt\n[slide 3]（隐藏页）\n隐藏页正文。\n", encoding="utf-8")
        res3 = atomize.atomize(raw2, root / "atoms3.tsv")
        hidden = next(r for r in res3["rows"] if "隐藏页正文" in r["text"])
        assert "hidden_slide" in hidden["note"], hidden


def test_atomize_pdf_and_join() -> None:
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        raw = root / "raw"; raw.mkdir()
        (raw / "lecture__pdf.txt").write_text(
            "# lecture.pdf\n[page 1]\n机会成本是指放弃的最高收益。\n"
            "[page 2] （无文本层，需 OCR）\n扫描页文字。\n", encoding="utf-8")
        (raw / "lecture__pptx.txt").write_text(
            "# lecture.pptx\n[slide 1]\n机会成本是指放弃的最高收益。\n", encoding="utf-8")
        tsv = root / "slides.tsv"
        tsv.write_text(
            "source\tslide\tsignals\tlayout_guess\tflags\n"
            "lecture.pdf\t1\ttext=20;img=1\tconcept\t\n"
            "lecture.pptx\t1\tred=3;bold=1\tconcept\tnotes\n", encoding="utf-8")
        out = root / "atoms.tsv"
        res = atomize.atomize(raw, out, slides_tsv=tsv, dedupe=False)
        rows = res["rows"]
        pdf_atom = next(r for r in rows if r["locator"].startswith("page 1"))
        ppt_atom = next(r for r in rows if r["locator"].startswith("slide 1"))
        scan_atom = next(r for r in rows if "扫描页文字" in r["text"])
        assert "text=20" in pdf_atom["slide_signals"], pdf_atom
        assert "red=3" in ppt_atom["slide_signals"], ppt_atom
        assert scan_atom["locator"].startswith("page 2"), scan_atom
        assert "no_text_layer_page" in scan_atom["note"], scan_atom
        assert res["summary"]["signal_ambiguous_rows"] == 0, res["summary"]


def test_extract_cli_guards() -> None:
    import contextlib
    import io
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        src = root / "materials"; src.mkdir()
        (src / "a.md").write_text("正文", encoding="utf-8")
        saved = sys.argv[:]
        try:
            for out in (src, root, src / "raw"):
                sys.argv = ["extract_text.py", "--input", str(src), "--out", str(out)]
                with contextlib.redirect_stdout(io.StringIO()):
                    assert extract_text.main() == 2
            sys.argv = ["extract_text.py", "--input", str(src), "--out", str(src / "raw"), "--ext", ".pdf"]
            with contextlib.redirect_stdout(io.StringIO()):
                assert extract_text.main() == 2
            sys.argv = ["extract_text.py", "--input", str(src), "--out", str(root / "raw"), "--ext", ".md"]
            with contextlib.redirect_stdout(io.StringIO()):
                assert extract_text.main() == 0
            assert (root / "raw" / "a.txt").exists()
        finally:
            sys.argv = saved


def test_blockify_render_prefer() -> None:
    import json
    import contextlib
    import io
    from pptx import Presentation
    from pptx.util import Inches
    fitz = verify_pdf._load_fitz()
    if fitz is None:
        return

    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        # 1) blockify: 分段/合并/丢弃/审计空页
        atoms_tsv = root / "atoms.tsv"
        header = atomize.ATOM_COLS
        rows = [
            ["a1", "lecture.txt", "slide 1 / block 01", "term", "战略管理的定义", "7", "layout=concept;flags=notes", "", "pending", ""],
            ["a2", "lecture.txt", "slide 1 / block 02", "text", "指对企业战略的管理。", "10", "layout=concept;flags=notes", "", "pending", ""],
            ["a3", "lecture.txt", "slide 1 / block 03", "term", "机会成本是指放弃的最高收益。", "14", "layout=concept;flags=notes", "", "pending", ""],
            ["a4", "lecture.txt", "slide 1 / block 04", "text", "资源用于某用途时放弃的最高收益。", "16", "layout=concept;flags=notes", "", "pending", ""],
            ["a5", "lecture.txt", "slide 1 / block 05", "term", "机会成本是指放弃的最高收益。", "14", "layout=concept;flags=notes", "a3", "merge_candidate", ""],
            ["a6", "lecture.txt", "slide 1 / block 06", "boilerplate", "谢谢聆听", "4", "layout=concept;flags=notes", "", "drop_candidate", "boilerplate"],
            ["a7", "lecture.txt", "slide 2 / block 01", "question", "例1 计算利润？", "8", "layout=case;flags=", "", "pending", ""],
            ["a8", "lecture.txt", "slide 2 / block 02", "text", "解答：先求收入再减成本。", "13", "layout=case;flags=", "", "pending", ""],
            ["a9", "lecture.txt", "slide 2 / block 03", "formula", "π=TR-TC", "8", "layout=case;flags=", "", "pending", ""],
        ]
        atoms_tsv.write_text("\n".join(["\t".join(header)] + ["\t".join(r) for r in rows]) + "\n", encoding="utf-8")
        slides_tsv = root / "slides.tsv"
        slides_tsv.write_text(
            "source\tslide\ttitle\tsignals\tlayout_guess\tflags\n"
            "lecture.pptx\t1\t战略管理\tred=2\tconcept\tnotes\n"
            "lecture.pptx\t2\t例题\t\tcase\t\n"
            "lecture.pptx\t3\t扫描页\ttext=0\timage_only\tno_text;image_only\n",
            encoding="utf-8")
        out = root / "blocks_out"
        res = blockify.blockify(atoms_tsv, out, slides_tsv=slides_tsv)
        s = res["summary"]
        assert s["slides"] == 3 and s["blocks"] == 5, s
        assert s["dropped_atoms"] == 1 and s["audit_only_slides"] == 1, s
        blocks = res["blocks"]
        b1 = next(b for b in blocks if b["slide"] == 1 and b["block_order"] == 1)
        assert b1["parent_id"].endswith("-s001") and b1["role_hint"] == "definition", b1
        assert "战略管理的定义" in b1["text"] and "机会成本" not in b1["text"], b1
        merge_block = next(b for b in blocks if b["slide"] == 1 and b["review_bucket"] == "merge_check")
        assert merge_block["needs_review"] == 1 and "merge_candidate=1" in merge_block["review_reason"], merge_block
        case_block = next(b for b in blocks if b["slide"] == 2 and b["role_hint"] == "case")
        assert case_block["review_bucket"] == "apply" and "例1" in case_block["title"], case_block
        empty_slide = next(r for r in res["slides"] if r["slide"] == 3)
        assert empty_slide["atom_count"] == 0 and "no_text" in empty_slide["review_reason"], empty_slide
        assert (out / "blocks.tsv").exists() and (out / "slide_blocks.tsv").exists()
        try:
            blockify.blockify(atoms_tsv, atoms_tsv.parent)
            raise AssertionError("输出目录等于 atoms 所在目录时应拒绝")
        except ValueError:
            pass

        # 2) 同 stem 主格式：extract_text 与 slide_audit 默认只留 PPTX
        src = root / "materials"; src.mkdir()
        doc = fitz.open()
        page = doc.new_page(width=300, height=200)
        page.insert_text((30, 80), "pdf page", fontsize=12)
        doc.save(src / "lecture.pdf"); doc.close()
        prs = Presentation()
        slide = prs.slides.add_slide(prs.slide_layouts[6])
        slide.shapes.add_textbox(Inches(1), Inches(1), Inches(4), Inches(1)).text_frame.text = "pptx page"
        prs.save(src / "lecture.pptx")
        raw_out = root / "raw_prefer"
        saved = sys.argv[:]
        try:
            sys.argv = ["extract_text.py", "--input", str(src), "--out", str(raw_out)]
            with contextlib.redirect_stdout(io.StringIO()):
                assert extract_text.main() == 0
            manifest = json.loads((raw_out / "manifest.json").read_text(encoding="utf-8"))
            assert sum(1 for m in manifest if m["status"] == "ok") == 1, manifest
            assert any(m["status"] == "skipped" and "prefer" in m.get("note", "") for m in manifest), manifest
            assert "pptx page" in (raw_out / "lecture.txt").read_text(encoding="utf-8")
            sys.argv = ["extract_text.py", "--input", str(src), "--out", str(root / "raw_both"), "--prefer", "both"]
            with contextlib.redirect_stdout(io.StringIO()):
                assert extract_text.main() == 0
            both_manifest = json.loads((root / "raw_both" / "manifest.json").read_text(encoding="utf-8"))
            outs = {Path(m["output"]).name: m for m in both_manifest if m["status"] == "ok"}
            assert len(outs) == 2 and {"lecture.txt", "lecture__pptx.txt"} <= set(outs), outs
            assert "pdf page" in (root / "raw_both" / "lecture.txt").read_text(encoding="utf-8")
            assert "pptx page" in (root / "raw_both" / "lecture__pptx.txt").read_text(encoding="utf-8")
        finally:
            sys.argv = saved
        audit_out = root / "audit_prefer"
        res_a = slide_audit.audit(src, audit_out, assets=False)
        assert res_a["counts"]["decks"] == 1 and any("prefer" in w for w in res_a["warnings"]), res_a
        res_b = slide_audit.audit(src, root / "audit_both", assets=False, prefer="both")
        assert res_b["counts"]["decks"] == 2, res_b

        # 3) render_slides：PDF 按审计 flags 选页 + --all + 输出目录保护
        pdf = root / "deck.pdf"
        doc = fitz.open()
        for i in range(2):
            p = doc.new_page(width=300, height=200)
            p.insert_text((30, 80), f"page {i + 1}", fontsize=12)
        doc.save(pdf); doc.close()
        render_tsv = root / "render_slides.tsv"
        render_tsv.write_text(
            "source\tslide\tflags\tlayout_guess\n"
            "deck.pdf\t1\tformula_risk\tformula\n"
            "deck.pdf\t2\t\tconcept\n", encoding="utf-8")
        audit_rows = [{"source": "lecture.pptx", "slide": "1", "flags": "formula_risk"}]
        assert render_slides._match_audit(audit_rows, root / "lecture.pdf", root) == []
        assert len(render_slides._match_audit(audit_rows, root / "lecture.pptx", root)) == 1
        r_out = root / "renders_out"
        r = render_slides.render(pdf, r_out, audit_tsv=render_tsv, dpi=40)
        assert r["counts"]["selected"] == 1 and r["counts"]["rendered"] == 1, r
        manifest_lines = (r_out / "render_manifest.tsv").read_text(encoding="utf-8").splitlines()
        assert len(manifest_lines) == 2 and "formula_risk" in manifest_lines[1], manifest_lines
        assert (r_out / manifest_lines[1].split("\t")[6]).exists()
        r_all = render_slides.render(pdf, root / "renders_all", audit_tsv=render_tsv, dpi=40, all_pages=True)
        assert r_all["counts"]["rendered"] == 2, r_all
        try:
            render_slides.render(pdf, root)
            raise AssertionError("输出目录等于 PDF 所在目录时应拒绝")
        except ValueError:
            pass


def test_trace_coverage() -> None:
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        blocks = root / "blocks.tsv"
        blocks.write_text(
            "block_id\tsource\tslide\tlocator\ttitle\trole_hint\treview_bucket\tchars\ttext\n"
            "b1\t课件.pptx\t1\tslide 1 / block 01\t战略管理\tdefinition\tcore\t15\t机会成本是指放弃的最高收益。\n"
            "b2\t课件.pptx\t2\tslide 2 / block 01\t边际成本\tdefinition\tcore\t20\t边际成本是增加一单位产量增加的成本。\n"
            "b3\t课件.pptx\t3\tslide 3 / block 01\t案例\tcase\tapply\t10\t本章案例背景介绍。\n",
            encoding="utf-8")
        checklist = root / "scope.tsv"
        checklist.write_text(
            "机会成本\t机会成本|放弃\n边际成本\t边际成本|一单位产量\n沉没成本\t沉没成本\n",
            encoding="utf-8")
        tex = root / "source"; tex.mkdir()
        (tex / "content.tex").write_text(
            "\\section{成本}\n机会成本是指放弃的最高收益。边际成本是增加一单位产量增加的成本。\n",
            encoding="utf-8")
        res = trace_coverage.trace(blocks, checklist, root / "closure", tex_dir=tex)
        assert res["items"] == 3 and res["units"] == 3, res
        assert res["matched_units"] == 2 and res["unmapped_units"] == 1, res
        assert res["by_status"].get("delivered") == 2, res
        assert res["by_status"].get("missing_in_source") == 1 and not res["pass"], res
        closure_lines = (root / "closure" / "closure.tsv").read_text(encoding="utf-8").splitlines()
        assert any("沉没成本" in ln and "missing_in_source" in ln for ln in closure_lines), closure_lines
        assert any("机会成本" in ln and "delivered" in ln and "content.tex:2" in ln for ln in closure_lines), closure_lines
        assert "delivered_locs" in closure_lines[0], closure_lines[0]
        assert "b3" in (root / "closure" / "unmapped_units.tsv").read_text(encoding="utf-8")
        try:
            trace_coverage.trace(blocks, checklist, root)
            raise AssertionError("输出目录等于输入目录时应拒绝")
        except ValueError:
            pass


def test_pipeline_and_gold() -> None:
    import json
    from pptx import Presentation
    from pptx.util import Inches

    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        assert inventory.guess_role("专题1：制定战略") == "课件"
        assert inventory.guess_role("前言") == "课件"
        materials = root / "materials"; materials.mkdir()
        prs = Presentation()
        slide = prs.slides.add_slide(prs.slide_layouts[6])
        tb = slide.shapes.add_textbox(Inches(1), Inches(1), Inches(7), Inches(2))
        tb.text_frame.text = "机会成本是指放弃的最高收益。\n边际成本是增加一单位产量增加的成本。\n市场份额为 95%。"
        prs.save(materials / "lecture.pptx")
        gold = root / "gold.tsv"
        gold.write_text(
            "source\tslide\tconcept\tphrases\tnote\n"
            "lecture\t1\t机会成本\t机会成本|放弃的最高收益\t自标\n"
            "lecture\t1\t边际成本\t边际成本|一单位产量\t自标\n",
            encoding="utf-8")
        scope = root / "scope.tsv"
        scope.write_text("机会成本\t机会成本|放弃\n边际成本\t边际成本|一单位产量\n沉没成本\t沉没成本\n",
                         encoding="utf-8")
        tex = root / "source"; tex.mkdir()
        (tex / "content.tex").write_text(
            "\\documentclass{article}\n\\begin{document}\n"
            "机会成本是指放弃的最高收益。边际成本是增加一单位产量增加的成本。\n"
            "市场份额为 95\\%。\n"
            "\\end{document}\n", encoding="utf-8")
        out = root / "pipeline_out"
        res = pipeline.run_pipeline(materials, out, no_assets=True, checklist=scope, tex_dir=tex,
                                    gold=gold, numbers=True)
        assert res["failed"] is False, res
        assert res["source_integrity"]["pass"] is True, res["source_integrity"]
        assert res["source_integrity"]["kind"] == "inventory"
        statuses = {s["stage"]: s["status"] for s in res["stages"]}
        assert statuses["inventory"] == "ok" and statuses["extract_text"] == "ok", statuses
        assert statuses["slide_audit"] == "ok" and statuses["atomize"] == "ok", statuses
        assert statuses["blockify"] == "ok" and statuses["crossmap"] == "ok" and statuses["trace_coverage"] == "findings", statuses
        assert statuses["gold_eval"] == "ok" and statuses["number_audit"] == "ok", statuses
        s = res["summaries"]
        assert s["blockify"]["slides"] == 1 and s["blockify"]["blocks"] >= 1, s
        assert s["closure"]["items"] == 3 and s["closure"]["pass"] is False, s
        assert s["gold_eval"]["block_recall"] == 1.0 and s["gold_eval"]["atom_recall"] == 1.0, s
        assert s["number_audit"]["pass"] is True and s["number_audit"]["tokens"] >= 1, s
        assert (out / "pipeline_manifest.json").exists() and (out / "pipeline_report.txt").exists()
        assert (out / "logs" / "extract_text.log").exists() and (out / "logs" / "gold_eval.log").exists()
        assert (out / "logs" / "number_audit.log").exists()
        manifest = json.loads((out / "pipeline_manifest.json").read_text(encoding="utf-8"))
        assert manifest["failed"] is False and len(manifest["stages"]) == 9, manifest
        assert s["crossmap"]["materials"] == 1, s["crossmap"]
        assert manifest["source_integrity"]["pass"] is True, manifest["source_integrity"]
        closure_text = (out / "closure" / "closure.tsv").read_text(encoding="utf-8")
        assert "content.tex:" in closure_text and "delivered_locs" in closure_text.splitlines()[0], closure_text
        res2 = pipeline.run_pipeline(materials, out, no_assets=True)
        assert res2["failed"] is False, res2
        assert "closure" not in res2["summaries"] and "gold_eval" not in res2["summaries"], res2["summaries"]
        assert any("遗留" in w for w in res2["warnings"]), res2["warnings"]
        for bad_out in (materials / "inside", root):
            try:
                pipeline.run_pipeline(materials, bad_out)
                raise AssertionError("输出与输入重叠时应拒绝")
            except ValueError:
                pass


def test_ppt_convert() -> None:
    from pptx import Presentation
    from pptx.util import Inches
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        materials = root / "materials"; materials.mkdir()
        fake_ppt = materials / "deck.ppt"
        fake_ppt.write_bytes(b"legacy-binary-fixture")
        real_pptx = root / "converted_src.pptx"
        prs = Presentation()
        slide = prs.slides.add_slide(prs.slide_layouts[6])
        tb = slide.shapes.add_textbox(Inches(1), Inches(1), Inches(7), Inches(2))
        tb.text_frame.text = "旧版课件转换后的页面内容。"
        prs.save(real_pptx)

        class Proc:
            returncode = 0
            stdout = ""
            stderr = ""

        orig_find = ppt_convert.find_soffice
        orig_run = ppt_convert.subprocess.run
        orig_prepare = ppt_convert.prepare_legacy
        try:
            def fake_run(cmd, **kwargs):
                outdir = Path(cmd[cmd.index("--outdir") + 1])
                (outdir / "deck.pptx").write_bytes(real_pptx.read_bytes())
                return Proc()

            ppt_convert.find_soffice = lambda: "fake-soffice"
            ppt_convert.subprocess.run = fake_run
            prep = ppt_convert.prepare_legacy([fake_ppt], root / "work", source_root=materials)
            assert len(prep["work"]) == 1 and prep["work"][0].name == "deck.pptx", prep
            assert prep["origin"][prep["work"][0]] == fake_ppt and not prep["errors"], prep
            assert prep["notes"][fake_ppt] and any("旧版 .ppt" in w for w in prep["warnings"]), prep

            pair = root / "pair"; pair.mkdir()
            pair_ppt = pair / "deck.ppt"; pair_ppt.write_bytes(b"legacy-binary-fixture")
            pair_pptx = pair / "deck.pptx"; pair_pptx.write_bytes(real_pptx.read_bytes())

            def boom_run(cmd, **kwargs):
                raise AssertionError("同 stem 已有原生 .pptx 时不应调用 LibreOffice 转换")

            ppt_convert.subprocess.run = boom_run
            for order in ([pair_ppt, pair_pptx], [pair_pptx, pair_ppt]):
                pskip = ppt_convert.prepare_legacy(order, root / "work_skip", source_root=pair)
                assert pskip["work"] == [pair_pptx], pskip
                assert len(pskip["skipped"]) == 1 and pskip["skipped"][0]["status"] == "skipped", pskip
                assert "原生 .pptx" in pskip["skipped"][0]["note"], pskip
                assert pskip["origin"][pair_pptx] == pair_pptx and not pskip["errors"], pskip
                assert any("跳过旧版" in w for w in pskip["warnings"]), pskip

            def fail_run(cmd, **kwargs):
                raise OSError("soffice boom")

            ppt_convert.subprocess.run = fail_run
            bad = ppt_convert.prepare_legacy([fake_ppt], root / "work_bad", source_root=materials)
            assert bad["work"] == [] and bad["errors"] and not bad["notes"], bad

            def fake_prepare(paths, work_dir, source_root=None, timeout=300):
                return {"work": [real_pptx], "origin": {real_pptx: fake_ppt},
                        "notes": {fake_ppt: "旧版 .ppt 已转 .pptx 后处理"},
                        "warnings": ["deck.ppt: 旧版 .ppt 已转 .pptx 后处理"], "errors": []}

            ppt_convert.prepare_legacy = fake_prepare
            res = slide_audit.audit(materials, root / "audit", assets=False, convert_ppt=True)
            assert res["counts"]["decks"] == 1 and res["counts"]["slides"] == 1, res["counts"]
            assert res["decks"][0]["source"] == "deck.ppt", res["decks"]
            assert res["decks"][0].get("converted_from_ppt") is True, res["decks"]
            assert any("旧版 .ppt" in w for w in res["warnings"]), res["warnings"]
            assert pipeline._find_decks(materials, set(), include_legacy=True) == [fake_ppt]
        finally:
            ppt_convert.find_soffice = orig_find
            ppt_convert.subprocess.run = orig_run
            ppt_convert.prepare_legacy = orig_prepare


def test_number_audit() -> None:
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        raw = root / "raw"; raw.mkdir()
        (raw / "src.txt").write_text(
            "市场占有率为 95%；指标数量在 20-25 个之间；营收 1,234 万元；期限 6 个月；1991年7月15日发布。\n",
            encoding="utf-8")
        tex = root / "source"; (tex / "parts").mkdir(parents=True)
        (tex / "content.tex").write_text(
            "\\documentclass{article}\n\\begin{document}\n"
            "\\subsection*{1.1 市场地位}\n"
            "市场占有率 95\\%；指标 20--25 个；营收 1,234 万元；建议 2--3 条；期限 6个月。\n"
            "\\begin{tabular}{|p{0.36\\linewidth}|p{0.34\\linewidth}|}\n"
            "\\end{tabular}\n"
            "\\tikz \\draw[line width=0.5pt, text width=2.6cm] (0,0) -- (1,0);\n"
            "\\begin{tikzpicture}\n"
            "\\draw (0.47, 1.65) -- (2.58, 1.96);\n"
            "\\end{tikzpicture}\n"
            "毛利率 96\\%；1991–07–15 发布。\n"
            "\\end{document}\n", encoding="utf-8")
        (tex / "parts" / "00_cover.tex").write_text(
            "示例大学 · 2026 秋 · 版本：2026-11-21\n", encoding="utf-8")
        allow = root / "allow.tsv"
        allow.write_text("3条\t流程建议数量\tcontent.tex:4\n", encoding="utf-8")
        tpl = root / "allow_template.tsv"
        res = number_audit.audit(tex, [str(raw)], root / "out", allow=[str(allow)],
                                 allow_template=tpl)
        rows = list(__import__("csv").DictReader(
            (root / "out" / "number_audit.tsv").read_text(encoding="utf-8").splitlines(),
            delimiter="\t"))
        by_token = {r["token"]: r for r in rows}
        assert "95%" in by_token and by_token["95%"]["status"] == "source_matched", by_token
        assert "25个" in by_token and by_token["25个"]["status"] == "source_matched", by_token
        assert "1234万元" in by_token and by_token["1234万元"]["status"] == "source_matched", by_token
        assert "6个月" in by_token and by_token["6个月"]["status"] == "source_matched", by_token
        assert "1991" in by_token and by_token["1991"]["status"] == "source_matched", by_token
        assert by_token["3条"]["status"] == "allowlisted" and "流程建议" in by_token["3条"]["source_match"], by_token
        assert by_token["96%"]["status"] == "not_in_source", by_token
        for noise in ("1.1", "0.36", "0.34", "0.5", "2.6", "2026", "0.47", "1.65", "2.58", "1.96"):
            assert noise not in by_token, (noise, by_token)
        assert "-95%" not in by_token and "-25个" not in by_token, by_token
        assert res["meta_files_skipped"] == ["parts/00_cover.tex"], res
        assert res["tikz_lines_skipped"] >= 1, res
        tpl_text = tpl.read_text(encoding="utf-8")
        assert "96%" in tpl_text and "content.tex:11" in tpl_text, tpl_text
        assert number_audit._load_allow([str(tpl)]) == [], "草稿全为注释，直接传入不应放行"
        assert res["needs_review"] == 1 and res["pass"] is False, res
        bad = number_audit.audit(tex, [str(raw)], root / "out_bad", allow=[str(allow)], include_meta=True)
        rows2 = list(__import__("csv").DictReader(
            (root / "out_bad" / "number_audit.tsv").read_text(encoding="utf-8").splitlines(),
            delimiter="\t"))
        by2 = {r["token"]: r for r in rows2}
        assert "2026" in by2 and by2["2026"]["status"] == "not_in_source", by2
        assert bad["meta_files_skipped"] == [], bad
        try:
            number_audit.audit(tex, [str(raw)], tex / "inside")
            raise AssertionError("输出目录在 tex 目录内时应拒绝")
        except ValueError:
            pass
        mats = root / "materials"; mats.mkdir()
        try:
            pipeline.run_pipeline(mats, root / "p_bad", numbers=True)
            raise AssertionError("--numbers 缺少 tex_dir 时应拒绝")
        except ValueError:
            pass


def test_layout_hints() -> None:
    fitz = verify_pdf._load_fitz()
    doc = fitz.open()
    p1 = doc.new_page(width=595, height=842)
    p1.draw_rect(p1.rect, color=None, fill=(1, 1, 0.95))
    p1.insert_text((60, 120), "Only a top line")
    p2 = doc.new_page(width=595, height=842)
    for i in range(35):
        p2.insert_text((60, 80 + i * 20), f"line {i} body content " * 4, fontsize=11)
    doc.new_page(width=595, height=842)  # blank
    hints = {h["page"]: h for h in verify_pdf.page_layout_hints(doc, 0.30)}
    doc.close()
    assert hints.get(1, {}).get("kind") == "bottom_gap", hints
    assert 2 not in hints, hints
    assert hints.get(3, {}).get("kind") == "blank_or_header_footer_only", hints
    empty_doc = fitz.open()
    assert verify_pdf.page_layout_hints(empty_doc, 0) == []
    empty_doc.close()


def test_accept() -> None:
    import json
    fitz = verify_pdf._load_fitz()

    with tempfile.TemporaryDirectory() as td:
        root = Path(td)

        def make_project(name: str, template: str = "recite",
                         content: str = "机会成本是指放弃的最高收益。市场份额 95\\%。") -> Path:
            proj = root / name
            src = proj / "source"; src.mkdir(parents=True)
            (src / "content.tex").write_text(
                "\\documentclass{article}\n\\begin{document}\n" + content + "\n\\end{document}\n",
                encoding="utf-8")
            pdf = proj / "复习册.pdf"
            doc = fitz.open()
            page = doc.new_page(width=595, height=842)
            font = fitz.Font("helv")
            page.insert_font(fontname="F0", fontbuffer=font.buffer)
            for i in range(28):
                page.insert_text((60, 80 + i * 20), "Review booklet sample text " * 2,
                                 fontsize=11, fontname="F0")
            doc.set_metadata({"title": "测试复习册", "subject": "期末复习资料",
                              "keywords": "期末复习,测试", "creator": "selftest"})
            doc.xref_set_key(doc.pdf_catalog(), "Lang", "(zh-CN)")
            doc.save(pdf)
            doc.close()
            delivery = {
                "course": "测试课程", "mode": build_pdf.MODE_BY_TEMPLATE.get(template, "recite"),
                "template": template, "pages": 1, "deliverable": pdf.name,
                "sha256": build_pdf.sha256(pdf),
                "source_fingerprint": build_pdf.source_fingerprint(src),
                "source_files_modified": False,
                "machine_checks": {"compile": "pass", "compile_errors": 0, "missing_chars": 0,
                                   "overfull_over_5pt": 0, "undefined_refs": 0, "pdf": True},
                "visual_review": "spot-checked", "stranger_test": "not-run",
                "fresh_eyes": "not-run", "derived": [], "notes": [],
            }
            (proj / "delivery.json").write_text(json.dumps(delivery, ensure_ascii=False, indent=2),
                                                encoding="utf-8")
            (proj / "verify_report.txt").write_text("=== Review Booklet Verify Report ===\nOVERALL PASS\n",
                                                    encoding="utf-8")
            return proj

        proj = make_project("recite")
        res = accept.accept(proj, number_allow_template=root / "draft.tsv")
        assert res["pass"] is True, res
        assert res["source_fingerprint"] == build_pdf.source_fingerprint(proj / "source")
        assert res["checks"]["coverage"]["status"] == "skipped", res["checks"]
        assert res["checks"]["number_audit"]["status"] == "skipped"
        assert (proj / "acceptance" / "acceptance.json").exists()
        assert "OVERALL PASS" in res["report_text"]

        raw = root / "raw"; raw.mkdir()
        (raw / "notes.txt").write_text("市场份额为 95%。\n", encoding="utf-8")
        res = accept.accept(proj, raw=[raw], out_dir=root / "acc_raw")
        assert res["pass"] is True and res["checks"]["number_audit"]["status"] == "pass", res
        assert (root / "acc_raw" / "number_audit" / "number_audit.tsv").exists()

        # 数字不回源 -> number_audit fail
        content_path = proj / "source" / "content.tex"
        orig_content = content_path.read_text(encoding="utf-8")
        content_path.write_text(orig_content.replace("95\\%", "95\\% 与 77\\%"), encoding="utf-8")
        dpath = proj / "delivery.json"
        delivery = json.loads(dpath.read_text(encoding="utf-8"))
        delivery["source_fingerprint"] = build_pdf.source_fingerprint(proj / "source")
        dpath.write_text(json.dumps(delivery, ensure_ascii=False), encoding="utf-8")
        res = accept.accept(proj, raw=[raw], out_dir=root / "acc_numfail")
        assert res["pass"] is False and res["checks"]["number_audit"]["status"] == "fail", res
        assert res["checks"]["scan_text"]["status"] == "pass"

        # 正文扫描失败
        content_path.write_text(orig_content.replace("机会成本", "注意机会成本"), encoding="utf-8")
        delivery["source_fingerprint"] = build_pdf.source_fingerprint(proj / "source")
        dpath.write_text(json.dumps(delivery, ensure_ascii=False), encoding="utf-8")
        res = accept.accept(proj, out_dir=root / "acc_scanfail")
        assert res["pass"] is False and res["checks"]["scan_text"]["status"] == "fail", res
        content_path.write_text(orig_content, encoding="utf-8")
        delivery["source_fingerprint"] = build_pdf.source_fingerprint(proj / "source")
        dpath.write_text(json.dumps(delivery, ensure_ascii=False), encoding="utf-8")

        # 源稿指纹变化 / sha 不一致 / 目视未做
        content_path.write_text(orig_content + "\n% stale change\n", encoding="utf-8")
        res = accept.accept(proj, out_dir=root / "acc_stale")
        assert res["pass"] is False and res["checks"]["delivery"]["detail"]["source_fingerprint_match"] is False
        content_path.write_text(orig_content, encoding="utf-8")
        delivery["sha256"] = "0" * 64
        dpath.write_text(json.dumps(delivery, ensure_ascii=False), encoding="utf-8")
        res = accept.accept(proj, out_dir=root / "acc_sha")
        assert res["pass"] is False and res["checks"]["delivery"]["detail"]["sha256_match"] is False
        delivery["sha256"] = build_pdf.sha256(proj / "复习册.pdf")
        delivery["visual_review"] = "not-run"
        dpath.write_text(json.dumps(delivery, ensure_ascii=False), encoding="utf-8")
        res = accept.accept(proj, require_human=True, out_dir=root / "acc_human")
        assert res["pass"] is False and any("visual_review" in p for p in res["checks"]["delivery"]["problems"])
        res = accept.accept(proj, out_dir=root / "acc_human2")
        assert res["pass"] is True and any("visual_review=not-run" in w for w in res["warnings"])

        # 考场模式：自动识账本 + 预期总分/题数
        exam = make_project("exam", template="exam", content="机会成本是指放弃的最高收益。")
        (exam / "exam_questions.tsv").write_text(
            "id\ttype\tpoints\tstem_key\tanswer_loc\tstatus\n"
            "1\t名词解释\t10\t机会成本\tcontent.tex:3\tdone\n", encoding="utf-8")
        res = accept.accept(exam, expected_points=10, expected_count=1, out_dir=root / "acc_exam")
        assert res["pass"] is True and res["checks"]["coverage"]["status"] == "pass", res
        res = accept.accept(exam, expected_points=100, expected_count=1, out_dir=root / "acc_exam_bad")
        assert res["pass"] is False and res["checks"]["coverage"]["status"] == "fail", res
        res = accept.accept(exam, checklist=root / "missing.tsv", out_dir=root / "acc_missing")
        assert res["pass"] is False and res["checks"]["coverage"]["status"] == "fail", res

        # 缺少 delivery.json 与输出目录保护
        (proj / "delivery.json").unlink()
        res = accept.accept(proj, out_dir=root / "acc_nodelivery")
        assert res["pass"] is False and res["checks"]["delivery"]["status"] == "fail"
        try:
            accept.accept(proj, out_dir=proj / "source" / "acc")
            raise AssertionError("验收输出不应允许写入 source/")
        except ValueError:
            pass


def test_legacy_parity() -> None:
    import shutil
    from pptx import Presentation
    from pptx.util import Inches
    fitz = verify_pdf._load_fitz()
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        texts = ["Opportunity cost is the highest foregone benefit.",
                 "Marginal cost is the change in total cost."]
        prs = Presentation()
        for txt in texts:
            slide = prs.slides.add_slide(prs.slide_layouts[6])
            tb = slide.shapes.add_textbox(Inches(1), Inches(1), Inches(7), Inches(2))
            tb.text_frame.text = txt
        pptx = root / "deck.pptx"
        prs.save(pptx)

        def make_pdf(path: Path, page_texts: list[str]) -> None:
            doc = fitz.open()
            for txt in page_texts:
                page = doc.new_page(width=595, height=842)
                if txt:
                    page.insert_text((60, 100), txt, fontsize=12)
            doc.save(path)
            doc.close()

        pdf = root / "deck.pdf"
        make_pdf(pdf, texts)
        rep = legacy_parity.compare_files(pptx, pdf)
        assert rep["status"] == "match", rep
        assert rep["pages_pptx"] == 2 and rep["pages_pdf"] == 2 and rep["mean_similarity"] > 0.9, rep

        one = root / "one.pdf"
        make_pdf(one, texts[:1])
        rep = legacy_parity.compare_files(pptx, one)
        assert rep["status"] == "mismatch" and rep["page_count_match"] is False, rep

        diff = root / "diff.pdf"
        make_pdf(diff, ["zzz qqq", "xxx yyy"])
        rep = legacy_parity.compare_files(pptx, diff)
        assert rep["status"] == "review", rep

        blank = root / "blank.pdf"
        make_pdf(blank, ["", ""])
        rep = legacy_parity.compare_files(pptx, blank)
        assert rep["status"] == "text_unavailable", rep

        backup_dir = root / "PDF"; backup_dir.mkdir()
        backup = backup_dir / "deck.pdf"
        shutil.copy2(pdf, backup)
        ppt = root / "deck.ppt"
        found = legacy_parity.find_backup_pdf(ppt, [ppt, backup])
        assert found == backup, found
        manifest = [{"source": str(ppt), "status": "ok", "converted_pptx": str(pptx)}]
        reports = extract_text.attach_backup_parity(manifest, {ppt: backup})
        assert len(reports) == 1 and reports[0]["status"] == "match", reports
        assert manifest[0]["backup_parity"]["status"] == "match", manifest
        assert manifest[0]["backup_pdf"] == str(backup)


def test_source_guard() -> None:
    import contextlib
    import io
    import json
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        mats = root / "materials"; mats.mkdir()
        sub = mats / "sub"; sub.mkdir()
        (mats / "a.txt").write_text("alpha\n", encoding="utf-8")
        (sub / "b.md").write_text("beta\n", encoding="utf-8")
        inv = root / "inventory" / "materials.json"; inv.parent.mkdir()
        orig = sys.argv
        try:
            sys.argv = ["inventory.py", "--root", str(mats), "--out", str(inv)]
            with contextlib.redirect_stdout(io.StringIO()):
                rc = inventory.main()
        finally:
            sys.argv = orig
        assert rc == 0 and inv.exists()
        data = json.loads(inv.read_text(encoding="utf-8"))
        assert all(len(str(r.get("sha256", ""))) == 64 for r in data["files"]), data["files"]
        rep = source_guard.verify_inventory(inv)
        assert rep["pass"] and rep["checked"] == 2, rep

        (mats / "a.txt").write_text("changed\n", encoding="utf-8")
        rep = source_guard.verify_inventory(inv)
        assert not rep["pass"] and rep["modified"] == ["a.txt"], rep
        (mats / "a.txt").write_text("alpha\n", encoding="utf-8")

        (sub / "b.md").unlink()
        rep = source_guard.verify_inventory(inv)
        assert not rep["pass"] and rep["missing"] == ["sub/b.md"], rep
        (sub / "b.md").write_text("beta\n", encoding="utf-8")

        (mats / "c.txt").write_text("gamma\n", encoding="utf-8")
        rep = source_guard.verify_inventory(inv)
        assert not rep["pass"] and rep["new_files"] == ["c.txt"], rep
        rep2 = source_guard.verify_inventory(inv, check_new=False)
        assert rep2["pass"], rep2
        (mats / "c.txt").unlink()

        old = root / "old.json"
        stale = json.loads(inv.read_text(encoding="utf-8"))
        for rec in stale["files"]:
            rec.pop("sha256", None)
        old.write_text(json.dumps(stale, ensure_ascii=False), encoding="utf-8")
        rep = source_guard.verify_inventory(old)
        assert not rep["pass"] and rep["missing_sha256_count"] == 2, rep

        try:
            sys.argv = ["source_guard.py", "--inventory", str(inv)]
            with contextlib.redirect_stdout(io.StringIO()):
                assert source_guard.main() == 0
                (mats / "a.txt").write_text("changed\n", encoding="utf-8")
                assert source_guard.main() == 1
        finally:
            sys.argv = orig

        single = root / "single.txt"
        single.write_text("机会成本是放弃的最高收益。\n", encoding="utf-8")
        with contextlib.redirect_stdout(io.StringIO()):
            pres = pipeline.run_pipeline(single, root / "p_single")
        assert pres["source_integrity"]["pass"] is True, pres["source_integrity"]
        assert pres["source_integrity"]["kind"] == "single_file", pres["source_integrity"]


def test_accept_pipeline() -> None:
    import contextlib
    import io
    import json
    fitz = verify_pdf._load_fitz()
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        mats = root / "materials"; mats.mkdir()
        note = mats / "notes.txt"
        note.write_text("市场份额为 95%。\n", encoding="utf-8")
        pout = root / "pipeline_out"
        with contextlib.redirect_stdout(io.StringIO()):
            pipe = pipeline.run_pipeline(mats, pout, no_assets=True)
        assert pipe["failed"] is False, pipe
        assert pipe["source_integrity"]["pass"] is True, pipe["source_integrity"]

        proj = root / "booklet"; src = proj / "source"; src.mkdir(parents=True)
        (src / "content.tex").write_text(
            "\\documentclass{article}\n\\begin{document}\n市场份额 95\\%。\n\\end{document}\n",
            encoding="utf-8")
        pdf = proj / "复习册.pdf"
        doc = fitz.open(); page = doc.new_page(width=595, height=842)
        font = fitz.Font("helv"); page.insert_font(fontname="F0", fontbuffer=font.buffer)
        for i in range(28):
            page.insert_text((60, 80 + i * 20), "Review booklet sample text " * 2,
                             fontsize=11, fontname="F0")
        doc.set_metadata({"title": "测试复习册", "subject": "期末复习资料",
                          "keywords": "期末复习,测试", "creator": "selftest"})
        doc.xref_set_key(doc.pdf_catalog(), "Lang", "(zh-CN)")
        doc.save(pdf); doc.close()
        delivery = {
            "course": "测试课程", "mode": "recite", "template": "recite", "pages": 1,
            "deliverable": pdf.name, "sha256": build_pdf.sha256(pdf),
            "source_fingerprint": build_pdf.source_fingerprint(src),
            "source_files_modified": False,
            "machine_checks": {"compile": "pass", "compile_errors": 0, "missing_chars": 0,
                               "overfull_over_5pt": 0, "undefined_refs": 0, "pdf": True},
            "visual_review": "spot-checked", "stranger_test": "not-run",
            "fresh_eyes": "not-run", "derived": [], "notes": [],
        }
        (proj / "delivery.json").write_text(json.dumps(delivery, ensure_ascii=False), encoding="utf-8")
        (proj / "verify_report.txt").write_text("=== Review Booklet Verify Report ===\nOVERALL PASS\n",
                                                encoding="utf-8")

        res = accept.accept(proj, pipeline_dir=pout, out_dir=root / "acc_pipe")
        assert res["pass"] is True, res
        assert res["checks"]["pipeline"]["status"] == "pass", res["checks"]["pipeline"]
        assert res["checks"]["source_integrity"]["status"] == "pass", res["checks"]["source_integrity"]
        assert res["checks"]["number_audit"]["status"] == "pass"
        assert res["checks"]["number_audit"]["raw_source"] == "auto:pipeline/raw", res["checks"]["number_audit"]
        assert (root / "acc_pipe" / "source_integrity.txt").exists()

        res = accept.accept(proj, pipeline_dir=pout, no_numbers=True, out_dir=root / "acc_no_num")
        assert res["pass"] is True and res["checks"]["number_audit"]["status"] == "skipped", res["checks"]

        # 流水线后改动原始材料：manifest 仍记录 pass，但验收重算应失败
        note.write_text("市场份额为 95%。\n新增一行。\n", encoding="utf-8")
        res = accept.accept(proj, pipeline_dir=pout, out_dir=root / "acc_pipe_tamper")
        assert res["pass"] is False, res
        assert res["checks"]["pipeline"]["status"] == "pass"
        assert res["checks"]["source_integrity"]["status"] == "fail", res["checks"]["source_integrity"]
        assert any("源材料被修改" in p for p in res["checks"]["source_integrity"].get("problems", []))

        res = accept.accept(proj, pipeline_dir=root / "nope", out_dir=root / "acc_pipe_missing")
        assert res["pass"] is False and res["checks"]["pipeline"]["status"] == "fail", res["checks"]
        assert res["checks"]["source_integrity"]["status"] == "fail"


def test_blueprint() -> None:
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        bp = root / "blueprint.tsv"
        bp.write_text(
            "id\tchapter\ttopic\ttier\tevidence\texam_signal\tkey_terms\tmisconception\toutputs\tsource_loc\n"
            "1\t1\t税收职能\tmust\tExplicit\t老师串讲要求\t税收职能|组织收入\t职能混淆\tsprint,recite\tPPT 1\n"
            "2\t1\t免征额\tunderstand\tObserved\t作业出现\t免征额|起征点\t起征点与免征额混用\tsprint,exercises\tPPT 2\n"
            "3\t2\t税率结构\tbasic\tInferred\t材料未覆盖\t比例税率|累进税率\t税率形式混淆\tbrief\tPPT 3\n",
            encoding="utf-8")
        v = blueprint.validate(bp)
        assert v["pass"] and v["rows"] == 3, v
        md = blueprint.outline_md(bp, course="税收学")
        assert "税收学" in md and "第 1 章" in md and "免征额" in md
        src = root / "source"; src.mkdir()
        (src / "content.tex").write_text("税收职能与组织收入；免征额与起征点；比例税率。", encoding="utf-8")
        ok = blueprint.check_text(bp, src, mode="sprint")
        assert ok["pass"] and ok["covered"] == 2 and ok["total"] == 2, ok
        (src / "content.tex").write_text("税收职能；比例税率。", encoding="utf-8")
        miss = blueprint.check_text(bp, src, mode="sprint")
        assert not miss["pass"] and miss["missing"] == ["2"], miss
        bad = root / "bad.tsv"
        bad.write_text(
            "id\tchapter\ttopic\ttier\tevidence\texam_signal\tkey_terms\tmisc\toutputs\tsource\n"
            "1\t1\t题\tmust\tExplicit\t必考\tk\tm\tunknown\ts\n", encoding="utf-8")
        vb = blueprint.validate(bad)
        assert not vb["pass"] and any("必考" in p for p in vb["problems"]) and any("outputs" in p for p in vb["problems"]), vb
        empty = root / "empty.tsv"
        empty.write_text("\t".join(blueprint.HEADER) + "\n", encoding="utf-8")
        assert not blueprint.validate(empty)["pass"]
        shared = root / "shared.tsv"
        shared.write_text(
            "id\tchapter\ttopic\ttier\tevidence\texam_signal\tkey_terms\tmisc\toutputs\tsource\n"
            "1\t1\t甲\tmust\tExplicit\t串讲\t共有词|甲专\tm\tsprint\tPPT1\n"
            "2\t1\t乙\tunderstand\tObserved\t作业\t共有词|乙专\tm\tbrief\tPPT2\n",
            encoding="utf-8")
        vs = blueprint.validate(shared)
        assert vs["pass"] and any("关键词被多条共用" in w for w in vs["warnings"]), vs
        # 过短关键词、重复关键词、Explicit 缺来源定位都给警告
        warn_bp = root / "warn.tsv"
        warn_bp.write_text(
            "id\tchapter\ttopic\ttier\tevidence\texam_signal\tkey_terms\tmisc\toutputs\tsource_loc\n"
            "1\t1\t甲\tmust\tExplicit\t串讲\t税|税|税率\tm\tsprint\t\n", encoding="utf-8")
        vw = blueprint.validate(warn_bp)
        assert vw["pass"], vw
        joined = " ".join(vw["warnings"])
        assert "过短词" in joined and "重复项" in joined and "source_loc 为空" in joined, vw


def test_answer_lint() -> None:
    good = (
        "\\section{一、单项选择题}\n"
        "\\qitem{1}{税收职能 \\qmeta{第 1 章 · AI 自编预测题}}\n"
        "税收基本职能是（\\quad）\nA 稳定物价 B 组织收入 C 调节汇率 D 公平分配\n"
        "\\ans[0]{\\textbf{答案：}B\\quad 解析：组织收入是最基本职能。}\n"
        "\\qitem{2}{税收原则 \\qmeta{第 1 章 · AI 自编预测题}}\n"
        "简述税收效率原则。\n"
        "\\ans[3]{\\textbf{参考答案：}（一）生产：不扭曲资源配置。（二）收入：征收成本最小。}\n"
    )
    r = answer_lint.lint_text(good, "predict")
    assert r["pass"] and r["questions"] == 2, r
    assert r["items"][0]["kind"] in ("choice", "choice_multi"), r["items"]
    assert r["items"][1]["kind"] == "short_answer", r["items"]
    no_label = good.replace(" · AI 自编预测题", "")
    r2 = answer_lint.lint_text(no_label, "predict")
    assert not r2["pass"] and any("AI 自编预测题" in e["message"] for e in r2["errors"]), r2
    bad_points = good.replace("（二）收入：征收成本最小。",
                              "（二）收入（三）公平（四）中性（五）简化（六）便利")
    r3 = answer_lint.lint_text(bad_points, "predict")
    assert not r3["pass"] and any("超过上限 5" in e["message"] for e in r3["errors"]), r3
    bad_choice = good.replace("\\textbf{答案：}B", "\\textbf{答案：}无")
    r4 = answer_lint.lint_text(bad_choice, "predict")
    assert not r4["pass"] and any("A–E" in e["message"] for e in r4["errors"]), r4
    no_ans = "\\qitem{1}{题}\n题干内容足够长。"
    assert not answer_lint.lint_text(no_ans, "exercises")["pass"]
    no_explain = good.replace("解析：组织收入是最基本职能。", "")
    r5 = answer_lint.lint_text(no_explain, "predict")
    assert r5["pass"] and any("未附解析" in w["message"] for w in r5["warnings"]), r5


def test_flashcards() -> None:
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        src = root / "cards.tsv"
        src.write_text("id\tfront\tback\ttags\tsource\n"
                       "C01\t什么是常设机构？\t固定营业场所。\t示例课程 常设机构\tPPT 3\n"
                       "C02\t股息预提税率？\t10%。\t示例课程 预提税\tPPT 5\n", encoding="utf-8")
        cards, problems, warnings = make_flashcards.parse_cards(src)
        assert len(cards) == 2 and not problems, (cards, problems)
        summary = make_flashcards.write_outputs(cards, root / "project", "示例课程", "示例课程::期末")
        anki = Path(summary["anki_tsv"]).read_text(encoding="utf-8")
        assert "#separator:Tab" in anki and "#deck:示例课程::期末" in anki and "什么是常设机构？" in anki
        tex = Path(summary["content_tex"]).read_text(encoding="utf-8")
        assert "\\cardshead" in tex and tex.count("\\card{") == 2 and "tcbraster" in tex
        dup = root / "dup.tsv"
        dup.write_text("front\tback\n问题\t答案\n问题\t答案2\n", encoding="utf-8")
        _, pr, _ = make_flashcards.parse_cards(dup)
        assert any("重复" in x for x in pr), pr
        assert make_flashcards.latex_escape("a_b%") == "a\\_b\\%"


def test_examctl() -> None:
    import argparse
    import contextlib
    import io
    import json
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        multi = root / "proj"
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            rc = examctl.cmd_init(argparse.Namespace(
                dir=str(multi), course="测试课程", modes="sprint,recite,exercises,flashcards",
                date="2026-12-26", force=False))
            assert rc == 0
            assert (multi / "project.yaml").exists() and (multi / "blueprint.tsv").exists()
            assert (multi / "sprint" / "source").is_dir() and (multi / "sprint" / "project.yaml").exists()
            assert (multi / "exercises" / "questions.tsv").exists()
            assert (multi / "flashcards" / "cards.tsv").exists()
            rc2 = examctl.cmd_init(argparse.Namespace(
                dir=str(root / "single"), course="测试课程", modes="recite",
                date="2026-12-26", force=False))
            assert rc2 == 0 and (root / "single" / "source").is_dir()
            meta = examctl._yaml_load(multi / "project.yaml")
            assert meta.get("modes") == ["sprint", "recite", "exercises", "flashcards"], meta
            out = io.StringIO()
            with contextlib.redirect_stdout(out):
                assert examctl.cmd_status(argparse.Namespace(dir=str(multi), json=False)) == 0
            assert "blueprint" in out.getvalue() and "flashcards" in out.getvalue()
            out_json = io.StringIO()
            with contextlib.redirect_stdout(out_json):
                assert examctl.cmd_status(argparse.Namespace(dir=str(multi), json=True)) == 0
            payload = json.loads(out_json.getvalue())
            assert payload["course"] == "测试课程" and len(payload["dirs"]) == 4
            assert meta.get("version") == examctl.VERSION, meta
            targets = examctl._collect_build_targets(multi)
            assert len(targets) == 4 and {t["template"] for t in targets} == {
                "sprint", "recite", "exercises", "cards"}, targets
            (multi / "sprint" / "source" / "content.tex").write_text("样张", encoding="utf-8")
            dry = io.StringIO()
            with contextlib.redirect_stdout(dry):
                rc3 = examctl.cmd_build_all(argparse.Namespace(
                    dir=str(multi), course="", dry_run=True))
            assert rc3 == 0 and "dry-run" in dry.getvalue() and "sprint" in dry.getvalue(), dry.getvalue()
            assert examctl.cmd_accept_all(argparse.Namespace(dir=str(multi), require_human=False)) == 2
            (multi / "exercises" / "source" / "content.tex").write_text("同一正文", encoding="utf-8")
            (multi / "exercises" / "questions.tsv").write_text("id\ttype\tstem_key\tanswer_key\tstatus\n1\t单选\t题\t答\tdone\n", encoding="utf-8")
            (multi / "exercises-blank" / "source").mkdir(parents=True)
            with contextlib.redirect_stdout(io.StringIO()):
                rc4 = examctl.cmd_sync_blank(argparse.Namespace(
                    dir=str(multi), pair="exercises", dry_run=False))
            assert rc4 == 0
            assert (multi / "exercises-blank" / "source" / "content.tex").read_text(encoding="utf-8") == "同一正文"
            assert (multi / "exercises-blank" / "questions.tsv").read_text(encoding="utf-8").count("done") == 1

            # 多形态项目补建新形态：保留原有 modes、课程、已有子项目元数据与文件
            (multi / "sprint" / "project.yaml").write_text(
                f"skill: exam-review-booklet\nversion: {examctl.VERSION}\ncourse: 保留课程\n"
                "date: 2026-12-01\nmode: sprint\ntemplate: sprint\n", encoding="utf-8")
            buf2 = io.StringIO()
            with contextlib.redirect_stdout(buf2):
                rc5 = examctl.cmd_init(argparse.Namespace(
                    dir=str(multi), course="", modes="brief", date="", force=False))
            assert rc5 == 0, buf2.getvalue()
            meta2 = examctl._yaml_load(multi / "project.yaml")
            assert meta2.get("modes") == ["sprint", "recite", "exercises", "flashcards", "brief"], meta2
            assert meta2.get("course") == "测试课程"
            assert (multi / "brief" / "source").is_dir()
            kept = examctl._yaml_load(multi / "sprint" / "project.yaml")
            assert kept.get("course") == "保留课程", kept
            # 单形态根拒绝直接改成多形态或切换模板，避免覆盖现有 source
            buf3 = io.StringIO()
            with contextlib.redirect_stdout(buf3):
                rc6 = examctl.cmd_init(argparse.Namespace(
                    dir=str(root / "single"), course="", modes="sprint,recite", date="", force=False))
            assert rc6 == 2 and "单形态项目" in buf3.getvalue(), buf3.getvalue()
            assert (root / "single" / "source").is_dir()


def test_project_audit() -> None:
    import json
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        proj = root / "proj"
        (proj / "sprint" / "source").mkdir(parents=True)
        (proj / "sprint" / "source" / "content.tex").write_text("税收职能；组织收入。", encoding="utf-8")
        (proj / "project.yaml").write_text(
            f"skill: exam-review-booklet\nversion: {examctl.VERSION}\ncourse: 测试课程\n"
            "modes: [sprint, exercises, exercises-blank]\nprimary_mode: sprint\n", encoding="utf-8")
        (proj / "blueprint.tsv").write_text(
            "id\tchapter\ttopic\ttier\tevidence\texam_signal\tkey_terms\tmisconception\toutputs\tsource_loc\n"
            "1\t1\t税收职能\tmust\tExplicit\t串讲\t税收职能|组织收入\t混用\tsprint,exercises\tPPT 1\n"
            "2\t1\t免征额\tunderstand\tObserved\t作业\t免征额|起征点\t起征点与免征额混用\texercises\tPPT 2\n"
            "3\t1\t税率结构\tbasic\tInferred\t材料未覆盖\t比例税率|累进税率\t税率形式混淆\tbrief\tPPT 3\n",
            encoding="utf-8")
        (proj / "exercises" / "source").mkdir(parents=True)
        (proj / "exercises" / "source" / "content.tex").write_text("题：税收职能与免征额？", encoding="utf-8")
        (proj / "exercises" / "questions.tsv").write_text(
            "id\ttype\tstem_key\tanswer_key\tstatus\n1\t单选\t税收职能\t组织收入\tdone\n", encoding="utf-8")
        (proj / "exercises-blank" / "source").mkdir(parents=True)
        (proj / "exercises-blank" / "source" / "content.tex").write_text("题：税收职能与免征额？", encoding="utf-8")
        (proj / "exercises-blank" / "questions.tsv").write_text(
            "id\ttype\tstem_key\tanswer_key\tstatus\n1\t单选\t税收职能\t组织收入\tdone\n", encoding="utf-8")

        def fake_build(mode: str, template: str) -> None:
            d = proj / mode
            pdf = d / f"{mode}.pdf"
            pdf.write_bytes(b"%PDF-1.4 fake " + mode.encode())
            fp = build_pdf.source_fingerprint(d / "source")
            delivery = {
                "course": "测试课程", "template": template, "deliverable": pdf.name,
                "sha256": build_pdf.sha256(pdf), "source_fingerprint": fp, "pages": 1,
                "machine_checks": {"compile": "pass", "compile_errors": 0,
                                   "missing_chars": 0, "overfull_over_5pt": 0,
                                   "undefined_refs": 0, "pdf": True},
                "visual_review": "spot-checked", "stranger_test": "spot-checked",
                "fresh_eyes": "spot-checked", "generated_at": "2026-12-26T10:00:00",
            }
            (d / "delivery.json").write_text(json.dumps(delivery, ensure_ascii=False), encoding="utf-8")
            (d / "acceptance").mkdir()
            acc = {"pass": True, "failed_checks": [], "source_fingerprint": fp,
                   "generated_at": "2026-12-26T10:01:00"}
            (d / "acceptance" / "acceptance.json").write_text(
                json.dumps(acc, ensure_ascii=False), encoding="utf-8")

        fake_build("sprint", "sprint")
        fake_build("exercises", "exercises")
        fake_build("exercises-blank", "exercises-blank")
        res = project_audit.audit(proj)
        assert res["pass"], res["errors"]
        assert res["counts"]["accepted"] == 3, res["counts"]
        assert res["pairs"]["exercises"]["content"] == "sync", res["pairs"]
        assert not res["warnings"], res["warnings"]
        assert any("brief" in h for h in res["hints"]), res["hints"]
        # 修改源稿后未重建 -> 构建过期错误
        (proj / "sprint" / "source" / "content.tex").write_text("税收职能；组织收入；新内容。", encoding="utf-8")
        res2 = project_audit.audit(proj)
        assert not res2["pass"] and any("构建已过期" in e for e in res2["errors"]), res2["errors"]
        assert res2["entries"][0]["state"] == "needs-build", res2["entries"][0]
        # 双版本未同步检测
        (proj / "exercises-blank" / "source" / "content.tex").write_text("题：税收职能与免征额？改版", encoding="utf-8")
        res3 = project_audit.audit(proj)
        assert res3["pairs"]["exercises"]["content"] != "sync", res3["pairs"]
        text = project_audit.format_report(res3)
        assert "双版本配对" in text and "OVERALL FAIL" in text


def test_design_checks() -> None:
    fitz = verify_pdf._load_fitz()
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        good = root / "good.pdf"
        doc = fitz.open()
        page = doc.new_page(width=595, height=842)
        page.insert_text((60, 80), "设计检查样本", fontsize=11)
        doc.set_metadata({"title": "测试册", "subject": "期末复习", "keywords": "复习,测试"})
        doc.xref_set_key(doc.pdf_catalog(), "Lang", "(zh-CN)")
        doc.save(good)
        doc.close()
        doc2 = fitz.open(good)
        res = verify_pdf.design_checks(doc2, good, bookmarks_required=True)
        doc2.close()
        assert res["problems"] == [] and res["metadata"]["lang"] == "zh-CN", res
        assert res["metadata"]["title"] and res["metadata"]["subject"] and res["metadata"]["keywords"], res
        bad = root / "bad.pdf"
        doc = fitz.open()
        doc.new_page(width=595, height=842).insert_text((60, 80), "未设元数据", fontsize=11)
        doc.save(bad)
        doc.close()
        doc3 = fitz.open(bad)
        res2 = verify_pdf.design_checks(doc3, bad, bookmarks_required=True)
        doc3.close()
        assert any("标题" in p for p in res2["problems"]), res2
        # 无答案版泄漏核对也看元数据与书签，不只正文
        doc4 = fitz.open()
        doc4.new_page(width=595, height=842).insert_text((60, 80), "题面", fontsize=11)
        doc4.set_metadata({"title": "习题整理·答案与解析", "subject": "", "keywords": ""})
        assert verify_pdf.blank_doc_leaks(doc4, "题面") == ["答案与解析"]
        doc4.close()


def test_palette() -> None:
    fitz = verify_pdf._load_fitz()
    np = verify_pdf._load_numpy()
    assert np is not None, "需要 numpy 才能跑黑白检测"
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        for name, color, expect in (("bw.pdf", (0, 0, 0), True), ("color.pdf", (0.85, 0.1, 0.1), False)):
            doc = fitz.open()
            page = doc.new_page(width=595, height=842)
            for i in range(30):
                page.insert_text((60, 80 + i * 20), "Review booklet sample text " * 2,
                                 fontsize=12, color=color)
            p = root / name
            doc.save(p)
            doc.close()
            doc2 = fitz.open(p)
            ratios = verify_pdf.colored_page_ratios(doc2, fitz, np)
            doc2.close()
            ok = (max(ratios) <= 0.3)
            assert ok == expect, (name, ratios)



def test_crossmap() -> None:
    import csv

    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        cols = blockify.BLOCK_COLS
        blocks, atoms = [], []

        def add(bid, src, slide, title, text, role="definition", kinds="term:1", akind="term"):
            aid = "a-" + bid
            blocks.append({c: "" for c in cols} | {
                "block_id": bid, "parent_id": bid, "source": src, "slide": str(slide),
                "block_order": "1", "locator": f"slide {slide} / block 01", "title": title,
                "role_hint": role, "review_bucket": "core", "atom_count": "1", "atom_ids": aid,
                "kinds": kinds, "chars": str(len(text)), "text": text})
            atoms.append({"atom_id": aid, "source": src, "locator": f"slide {slide} / block 01",
                          "kind": akind, "text": text, "chars": str(len(text)),
                          "signals": "", "dup_of": "", "decision": "pending", "note": ""})

        add("lec-c1", "战略课件.txt", 1, "第1章 战略管理", "第1章 战略管理", "section", "heading:1", "heading")
        add("lec-1", "战略课件.txt", 2, "1.1 战略定义", "战略是指企业为实现长期目标做出的全局性谋划。")
        add("lec-2", "战略课件.txt", 3, "1.2 战略特征", "战略具有长期性、全局性和竞争性。", "concept", "text:1", "text")
        add("lec-3", "战略课件.txt", 4, "1.3 战略定义补充", "战略是企业层面的全局谋划。")
        add("lec-4", "战略课件.txt", 5, "1.4 市场份额", "2026年市场份额为 20%。", "table", "number:1", "number")
        add("lec-c2", "战略课件.txt", 6, "第2章 战略实施", "第2章 战略实施", "section", "heading:1", "heading")
        add("lec-5", "战略课件.txt", 7, "2.1 实施步骤", "战略实施包括战略分解、资源配置、执行监控。", "concept", "text:1", "text")
        add("lec-6", "战略课件.txt", 8, "2.2 战略控制", "战略控制是指对执行偏差进行监测和纠正。")
        add("exam-c1", "历年真题.txt", 1, "第1章 战略管理", "第1章 战略管理", "section", "heading:1", "heading")
        add("exam-1", "历年真题.txt", 2, "1.1 战略定义", "真题：战略是指企业为实现长期目标做出的全局性谋划。")
        add("exam-2", "历年真题.txt", 3, "案例题：市场份额", "2025年该企业市场份额为 25%。", "case", "question:1", "question")
        add("exam-c2", "历年真题.txt", 4, "第2章 战略实施", "第2章 战略实施", "section", "heading:1", "heading")
        add("exam-3", "历年真题.txt", 5, "2.1 战略实施", "战略实施流程包括战略分解、资源配置、执行监控。")
        add("note-c1", "复习笔记.txt", 1, "第1章 战略管理", "第1章 战略管理", "section", "heading:1", "heading")
        add("note-1", "复习笔记.txt", 2, "1.1 战略定义", "笔记：战略是企业实现长期目标的全局谋划。")
        add("note-2", "复习笔记.txt", 3, "1.2 战略定义补充", "笔记：战略强调全局性与长期性。")
        add("note-3", "复习笔记.txt", 4, "市场份额", "2026年市场份额为 20%。", "table", "number:1", "number")
        add("note-c2", "复习笔记.txt", 5, "第2章 战略实施", "第2章 战略实施", "section", "heading:1", "heading")
        add("note-4", "复习笔记.txt", 6, "2.1 实施步骤", "战略实施分为战略分解、资源配置、监控。")

        def write(name, columns, rows):
            with (root / name).open("w", encoding="utf-8", newline="") as f:
                w = csv.DictWriter(f, fieldnames=columns, delimiter="\t", extrasaction="ignore")
                w.writeheader()
                w.writerows(rows)

        write("blocks.tsv", cols, blocks)
        write("atoms.tsv", atomize.ATOM_COLS, atoms)
        (root / "materials.tsv").write_text(
            "material_id\tsubject\tmatch\ttitle\trole\tpriority\tnote\n"
            "M01\t战略管理\t战略课件\t战略管理课件\t课件\t3\t\n"
            "M02\t战略管理\t历年真题\t历年真题\t真题\t2\t\n"
            "M03\t战略管理\t复习笔记\t复习笔记\t笔记\t5\t\n", encoding="utf-8")
        (root / "blueprint.tsv").write_text(
            "id\tchapter\ttopic\ttier\tevidence\texam_signal\tkey_terms\tmisconception\toutputs\tsource_loc\n"
            "T1\t1\t战略定义\tmust\tExplicit\t材料\t战略定义|战略\t\tall\tM01\n"
            "T2\t2\t战略实施\tunderstand\tExplicit\t材料\t战略实施|战略分解\t\tall\tM01\n"
            "T3\t1\t市场份额\tunderstand\tExplicit\t材料\t市场份额\t\tall\tM01\n", encoding="utf-8")
        out = root / "cross"
        res = crossmap.build(root / "atoms.tsv", root / "blocks.tsv", out,
                             materials_tsv=root / "materials.tsv", blueprint_tsv=root / "blueprint.tsv")
        for name in ("materials_map.tsv", "chapter_blocks.tsv", "atom_places.tsv",
                     "compare_blocks.tsv", "compare_items.tsv", "compare_matrix.tsv",
                     "compare_summary.json", "compare_report.txt"):
            assert (out / name).exists(), name
        assert res["materials"] == 3 and res["subject"] == "战略管理", res
        assert res["structure_blocks"] == 6 and res["content_blocks"] == 13, res
        scopes = res["compare_by_scope"]
        for scope in ("跨资料", "章内板块", "跨章板块", "章内递进", "跨章递进"):
            assert scopes.get(scope, 0) >= 1, (scope, scopes)
        assert res["compare_conflicts"] >= 1 and res["compare_by_axis"].get("横向", 0) >= 1, res
        blocks_out = crossmap._load_tsv(out / "chapter_blocks.tsv")
        lec1 = next(b for b in blocks_out if b["block_id"] == "lec-1")
        assert lec1["chapter"].startswith("第1章") and "1.1" in lec1["section"], lec1
        assert lec1["dimension"] == "definition" and lec1["structure_source"] == "auto", lec1
        assert next(b for b in blocks_out if b["block_id"] == "lec-c1")["block_class"] == "structure"
        items = crossmap._load_tsv(out / "compare_items.tsv")
        cmps = crossmap._load_tsv(out / "compare_blocks.tsv")
        assert {i["compare_id"] for i in items} == {c["compare_id"] for c in cmps}, cmps
        assert any(c["conflict_flag"] == "1" and "%" in c["conflict_detail"] for c in cmps), cmps
        assert all(c["axis"] in ("横向", "纵向") for c in cmps), cmps
        matrix = crossmap._load_tsv(out / "compare_matrix.tsv")
        kinds = {m["matrix_kind"] for m in matrix}
        assert {"topic_x_material", "chapter_x_dimension", "material_x_dimension"} <= kinds, kinds
        places = crossmap._load_tsv(out / "atom_places.tsv")
        assert len(places) == len(atoms) and all(a["material_id"] for a in places), places

        # 无 blueprint：回退到章节×材料矩阵与同名板块/章节候选
        out2 = root / "cross_nobp"
        res2 = crossmap.build(root / "atoms.tsv", root / "blocks.tsv", out2,
                              materials_tsv=root / "materials.tsv")
        kinds2 = {m["matrix_kind"] for m in crossmap._load_tsv(out2 / "compare_matrix.tsv")}
        assert "chapter_x_material" in kinds2, kinds2
        assert res2["topics"] == 0 and res2["compare_total"] >= 1, res2

        # 手工 structure.tsv 覆盖自动结构
        (root / "structure.tsv").write_text(
            "material_id\tstart_slide\tstart_block\tchapter\tsection\n"
            "M01\t1\t1\t自定义章\t自定义节\n", encoding="utf-8")
        out3 = root / "cross_manual"
        crossmap.build(root / "atoms.tsv", root / "blocks.tsv", out3,
                       materials_tsv=root / "materials.tsv", structure_tsv=root / "structure.tsv")
        rows3 = crossmap._load_tsv(out3 / "chapter_blocks.tsv")
        m = next(b for b in rows3 if b["block_id"] == "lec-1")
        assert m["chapter"] == "自定义章" and m["section"] == "自定义节", m
        assert m["structure_source"] == "manual" and m["structure_confidence"] == "high", m

def test_crossmap_edges() -> None:
    import csv
    import hashlib
    import crossmap_core as core

    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        # 1) 自动登记 AUTO-xx 不得覆盖手工已登记的同名 ID
        (root / "m_auto.tsv").write_text(
            "material_id\tsubject\tmatch\ttitle\trole\tpriority\tnote\n"
            "AUTO-05\t示例\t手工\t手工保留资料\t笔记\t5\t手工注释\n", encoding="utf-8")
        srcs = ["手工笔记.txt"] + [f"其他资料{i}.txt" for i in range(1, 8)]
        mats, smap, _ = core.load_materials(root / "m_auto.tsv", srcs, "示例学科")
        assert mats["AUTO-05"]["title"] == "手工保留资料" and not mats["AUTO-05"].get("auto"), mats["AUTO-05"]
        assert mats["AUTO-05"]["note"] == "手工注释", mats["AUTO-05"]
        assert smap["手工笔记.txt"] == "AUTO-05", smap
        assert all(smap[f"其他资料{i}.txt"] != "AUTO-05" for i in range(1, 8)), smap
        assert len(set(smap.values())) == len(set(srcs)) and len(mats) == len(srcs), (smap, len(mats))

        # 2) norm_label 只剥编号前缀，不剥 3D/年份等实义词首
        assert core.norm_label("第3章 战略管理") == core.norm_label("第三章 战略管理") == "战略管理"
        assert core.norm_label("1.1 战略定义") == "战略定义" and core.norm_label("一、战略定义") == "战略定义"
        assert core.norm_label("3D打印技术") == "3d打印技术", core.norm_label("3D打印技术")
        assert core.norm_label("2024年政策") == "2024年政策", core.norm_label("2024年政策")
        assert core.norm_label("PART 1") == "part1" and core.norm_label("") == ""
        cleaned_vt = core.clean("PART 1\x0b\x0b基本概念")
        assert "\x0b" not in cleaned_vt and cleaned_vt == "PART 1 基本概念", repr(cleaned_vt)
        # 同编号页眉不同后缀不另立新章
        hb = [{"block_id": "h0", "source": "p.txt", "slide": 1, "block_order": 1, "title": "PART 1", "text": "PART 1", "role_hint": "section", "kinds": "heading:1"},
              {"block_id": "h1", "source": "p.txt", "slide": 2, "block_order": 1, "title": "PART 1 基本概念", "text": "定义", "role_hint": "definition", "kinds": "term:1"},
              {"block_id": "h2", "source": "p.txt", "slide": 3, "block_order": 1, "title": "PART 1 核心特征", "text": "特征", "role_hint": "concept", "kinds": "text:1"},
              {"block_id": "h3", "source": "p.txt", "slide": 4, "block_order": 1, "title": "PART 2 新部分", "text": "新章", "role_hint": "section", "kinds": "heading:1"}]
        hrows, _ = core.structure_blocks(hb, {}, {}, {"material_id": "H", "title": "示例"})
        assert [r["chapter"] for r in hrows[:3]] == ["PART 1"] * 3 and hrows[3]["chapter"] == "PART 2 新部分", hrows

        # 3) 手工章节切换不串上一章节；首规则前块告警
        (root / "st.tsv").write_text(
            "material_id\tstart_slide\tstart_block\tchapter\tsection\n"
            "M01\t3\t1\t第1章 甲\t1.1 旧节\n"
            "M01\t5\t1\t第2章 乙\t\n", encoding="utf-8")
        rules, _ = core.load_structure(root / "st.tsv", {"M01"})
        raw_b = [
            {"block_id": "pre", "source": "s.txt", "slide": 1, "block_order": 1, "title": "导入", "text": "前言", "role_hint": "concept", "kinds": "text:1"},
            {"block_id": "c1", "source": "s.txt", "slide": 3, "block_order": 1, "title": "旧节", "text": "甲定义", "role_hint": "definition", "kinds": "term:1"},
            {"block_id": "c2", "source": "s.txt", "slide": 5, "block_order": 1, "title": "新章", "text": "乙定义", "role_hint": "definition", "kinds": "term:1"},
        ]
        rows, meta = core.structure_blocks(raw_b, {}, rules, {"material_id": "M01"})
        assert rows[0]["chapter"] == "（未分章）" and meta["source"] == "manual"
        assert rows[2]["chapter"] == "第2章 乙" and rows[2]["section"] == "（章首）", rows[2]
        assert rows[2]["section_order"] == 1 and rows[2]["chapter_order"] == rows[1]["chapter_order"] + 1, rows

        # 4) 端到端：多源拼接不交错、materials_map 三条恒等式、同目录输出且源文件只读、非法输出路径报错
        cols = blockify.BLOCK_COLS
        blocks = [
            {c: "" for c in cols} | {"block_id": "up1", "source": "上册.txt", "slide": "1", "block_order": "1",
                                     "title": "1.1 甲", "role_hint": "definition", "atom_count": "1", "atom_ids": "a-up1", "kinds": "term:1", "text": "甲是指概念甲"},
            {c: "" for c in cols} | {"block_id": "up2", "source": "上册.txt", "slide": "2", "block_order": "1",
                                     "title": "1.2 甲特征", "role_hint": "concept", "atom_count": "1", "atom_ids": "a-up2", "kinds": "text:1", "text": "甲的特征是稳定"},
            {c: "" for c in cols} | {"block_id": "dn1", "source": "下册.txt", "slide": "1", "block_order": "1",
                                     "title": "2.1 乙", "role_hint": "definition", "atom_count": "1", "atom_ids": "a-dn1", "kinds": "term:1", "text": "乙是指概念乙"},
            {c: "" for c in cols} | {"block_id": "dn2", "source": "下册.txt", "slide": "2", "block_order": "1",
                                     "title": "2.2 乙步骤", "role_hint": "concept", "atom_count": "1", "atom_ids": "a-dn2", "kinds": "text:1", "text": "乙的流程步骤"},
        ]
        atoms = [{"atom_id": f"a-{bid}", "source": src, "kind": "text", "text": "原子", "decision": "keep"}
                 for bid, src in (("up1", "上册.txt"), ("up2", "上册.txt"), ("dn1", "下册.txt"), ("dn2", "下册.txt"))]
        atoms.append({"atom_id": "a-free", "source": "上册.txt", "kind": "text", "text": "未入块原子", "decision": "drop"})

        def write(name, fieldnames, data):
            with (root / name).open("w", encoding="utf-8", newline="") as f:
                w = csv.DictWriter(f, fieldnames=fieldnames, delimiter="\t", extrasaction="ignore")
                w.writeheader()
                w.writerows(data)

        write("blocks.tsv", cols, blocks)
        write("atoms.tsv", atomize.ATOM_COLS, atoms)
        (root / "mat.tsv").write_text(
            "material_id\tsubject\tmatch\ttitle\trole\tpriority\tnote\n"
            "M01\t示例学科\t上册|下册\t合并上下册\t课件\t3\t\n", encoding="utf-8")
        (root / "st_manual.tsv").write_text(
            "material_id\tstart_slide\tstart_block\tchapter\tsection\n"
            "M01\t1\t1\t第1章 甲\t\n"
            "M01\t2\t1\t第2章 乙\t\n", encoding="utf-8")
        sha_a = hashlib.sha256((root / "atoms.tsv").read_bytes()).hexdigest()
        sha_b = hashlib.sha256((root / "blocks.tsv").read_bytes()).hexdigest()
        # out 与 atoms/blocks 同目录（root）应允许，且不改动源文件
        res = crossmap.build(root / "atoms.tsv", root / "blocks.tsv", root,
                             materials_tsv=root / "mat.tsv")
        assert hashlib.sha256((root / "atoms.tsv").read_bytes()).hexdigest() == sha_a
        assert hashlib.sha256((root / "blocks.tsv").read_bytes()).hexdigest() == sha_b
        mrows = crossmap._load_tsv(root / "materials_map.tsv")
        assert len(mrows) == 1 and mrows[0]["material_id"] == "M01"
        assert sum(int(m["atoms"]) for m in mrows) == res["atoms"] == 5, mrows
        assert sum(int(m["blocks"]) for m in mrows) == res["blocks"] == 4, mrows
        assert sum(int(m["content_blocks"]) for m in mrows) == res["content_blocks"], mrows

        # 按源文件拼接顺序：上册全部块在前，下册全部块在后
        order = [r["block_id"] for r in crossmap._load_tsv(root / "chapter_blocks.tsv")]
        assert order == ["up1", "up2", "dn1", "dn2"], order
        # 多源 + 手工 structure.tsv：告警提示页码重复风险
        res_m = crossmap.build(root / "atoms.tsv", root / "blocks.tsv", root / "out_manual",
                               materials_tsv=root / "mat.tsv", structure_tsv=root / "st_manual.tsv")
        assert any("合并了 2 个源文件" in w for w in res_m["warnings"]), res_m["warnings"]

        # 非法输出路径：out 等于输入文件路径 / out 是已存在普通文件
        for bad_out in (root / "atoms.tsv", root / "mat.tsv"):
            try:
                crossmap.build(root / "atoms.tsv", root / "blocks.tsv", bad_out)
                raise AssertionError(f"应拒绝输出路径 {bad_out}")
            except ValueError:
                pass

        # 5) 单内容块：不足 2 项不生成对比块，矩阵仍正常产出
        one_b = [blocks[0]]
        one_a = [atoms[0]]
        write("one_blocks.tsv", cols, one_b)
        write("one_atoms.tsv", atomize.ATOM_COLS, one_a)
        res1 = crossmap.build(root / "one_atoms.tsv", root / "one_blocks.tsv", root / "out_one")
        assert res1["compare_total"] == 0 and res1["matrix_rows"] > 0 and res1["content_blocks"] == 1, res1


def test_doc_contract() -> None:
    import re
    import yaml

    skill_dir = SCRIPT_DIR.parent
    cm = crossmap
    expected = {
        "materials_map.tsv": cm.MATERIAL_COLS,
        "chapter_blocks.tsv": cm.BLOCK_COLS,
        "atom_places.tsv": cm.ATOM_COLS,
        "compare_blocks.tsv": cm.COMPARE_COLS,
        "compare_items.tsv": cm.ITEM_COLS,
        "compare_matrix.tsv": cm.MATRIX_COLS,
    }
    ref28 = (skill_dir / "references" / "28_资料原子化与横纵对比.md").read_text(encoding="utf-8")
    seen_tables = set()
    for line in ref28.splitlines():
        if not line.startswith("|"):
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        for fn, cols in expected.items():
            if cells and cells[0] == f"`{fn}`":
                seen_tables.add(fn)
                doc_spec = cells[2].strip("`")
                assert "..." not in doc_spec and "…" not in doc_spec, f"{fn} 文档应列全字段"
                doc_cols = [c.strip() for c in doc_spec.split(",")]
                assert doc_cols == cols, f"{fn} 文档列与代码不一致: doc={doc_cols} code={cols}"
    assert seen_tables == set(expected), f"ref28 输出表缺文件: {set(expected) - seen_tables}"

    # 版本一致性：examctl.VERSION / profile.yaml / SKILL.md frontmatter / README 首行
    import re as _re
    profile_txt = (skill_dir / "assets" / "profile.yaml").read_text(encoding="utf-8")
    m_prof = _re.search(r"^version:\s*([0-9.]+)\s*$", profile_txt, _re.M)
    skill_txt = (skill_dir / "SKILL.md").read_text(encoding="utf-8")
    meta = yaml.safe_load(skill_txt.split("---", 2)[1])
    readme_first = (skill_dir / "README.md").read_text(encoding="utf-8").splitlines()[0]
    m_readme = _re.search(r"v([0-9.]+)", readme_first)
    versions = {examctl.VERSION, m_prof.group(1) if m_prof else None,
                str(meta.get("version")), m_readme.group(1) if m_readme else None}
    assert len(versions) == 1 and None not in versions, f"版本不一致: {versions}"

    # SKILL 规范：name、description 长度 ≤1024、正文 <500 行
    assert meta.get("name") == "exam-review-booklet", meta.get("name")
    assert len(meta.get("description", "")) <= 1024, len(meta.get("description", ""))
    assert len(skill_txt.splitlines()) < 500, len(skill_txt.splitlines())

    # 文档反引号明确路径引用必须存在（排除历史文件名清单 09_变更记录）
    md_files = [p for p in skill_dir.glob("*.md")] + [p for p in (skill_dir / "references").glob("*.md")]
    missing = []
    path_pat = _re.compile(r"`((?:references|scripts|examples|assets)/[A-Za-z0-9_\-./一-鿿]+?\.(?:py|md|tsv|tex|sty|yaml))`")
    bare_pat = _re.compile(r"`(\d{2}_[^`/\s\\]+\.md)`")
    for md in md_files:
        txt = md.read_text(encoding="utf-8")
        for rel in path_pat.findall(txt):
            if "<" in rel or "*" in rel:
                continue
            if not (skill_dir / rel).exists():
                missing.append(f"{md.name}: {rel}")
        if md.name.startswith("09_"):
            continue
        for bare in bare_pat.findall(txt):
            if not (skill_dir / "references" / bare).exists():
                missing.append(f"{md.name}: {bare}")
    assert not missing, f"文档引用不存在: {missing[:10]}"

def main() -> int:
    tests = [test_templates, test_scaffold_switch, test_scan, test_exam_mode,
             test_dual_versions, test_coverage, test_extract_targets, test_build_verify_helpers,
             test_slide_audit, test_atomize, test_atomize_pdf_and_join,
             test_extract_cli_guards, test_blockify_render_prefer,
             test_trace_coverage, test_pipeline_and_gold, test_ppt_convert,
             test_number_audit, test_layout_hints, test_accept, test_accept_pipeline,
             test_legacy_parity, test_source_guard, test_palette,
             test_blueprint, test_answer_lint, test_flashcards, test_examctl,
             test_project_audit, test_crossmap, test_crossmap_edges,
             test_doc_contract, test_design_checks]
    failed = 0
    for fn in tests:
        try:
            fn()
            print(f"PASS {fn.__name__}")
        except Exception as exc:  # noqa: BLE001
            failed += 1
            print(f"FAIL {fn.__name__}: {exc}")
    print("SELFTEST PASS" if failed == 0 else f"SELFTEST FAIL ({failed})")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
