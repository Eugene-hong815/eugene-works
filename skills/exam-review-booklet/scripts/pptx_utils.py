#!/usr/bin/env python3
"""PPTX 共享小工具：递归组合形状与 SmartArt diagramData 文本读取。"""
from __future__ import annotations


def iter_shapes(shapes, depth: int = 0):
    for shape in shapes:
        yield shape, depth
        children = getattr(shape, "shapes", None)
        if children is not None:
            yield from iter_shapes(children, depth + 1)


def smartart_texts(slide) -> list[str]:
    """读取 slide 的 diagramData 关系文本；无关系/解析失败返回空列表。"""
    found: list[str] = []
    try:
        from lxml import etree
        ns = {"a": "http://schemas.openxmlformats.org/drawingml/2006/main"}
        rels = getattr(getattr(slide, "part", None), "rels", {}) or {}
        for rel in rels.values():
            try:
                if not str(getattr(rel, "reltype", "")).endswith("/diagramData"):
                    continue
                blob = rel.target_part.blob
                root = etree.fromstring(blob)
                texts = [str(t).strip() for t in root.xpath(".//a:t/text()", namespaces=ns) if str(t).strip()]
                if texts:
                    found.append(" ".join(texts))
            except Exception:
                continue
    except Exception:
        return []
    return found
