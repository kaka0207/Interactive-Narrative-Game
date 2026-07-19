from __future__ import annotations

import html
import json
import os
import re
import subprocess
import sys
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from xml.etree import ElementTree as ET


PART_NAMES = {
    "一": ("part-1", "第一部"),
    "二": ("part-2", "第二部"),
    "三": ("part-3", "第三部"),
    "四": ("part-4", "第四部"),
    "五": ("part-5", "第五部"),
}


def locate_epub() -> Path:
    configured = os.environ.get("EPUB_PATH")
    if configured and Path(configured).exists():
        return Path(configured)
    for folder in (Path("E:/迅雷下载"), Path("content/source")):
        candidates = sorted(folder.glob("*.epub")) if folder.exists() else []
        if candidates:
            return candidates[0]
    raise FileNotFoundError("未找到 EPUB。请设置 EPUB_PATH，或把 EPUB 放进 content/source。")


def clean_xhtml(raw: str) -> str:
    raw = re.sub(r"<(script|style|head)[^>]*>.*?</\1>", " ", raw, flags=re.I | re.S)
    raw = re.sub(r"<br\s*/?>", "\n", raw, flags=re.I)
    raw = re.sub(r"</(p|div|section|article|h1|h2|h3|h4|li|blockquote)>", "\n", raw, flags=re.I)
    raw = re.sub(r"<[^>]+>", " ", raw)
    text = html.unescape(raw).replace("\u3000", " ")
    lines = [re.sub(r"\s+", " ", line).strip() for line in text.splitlines()]
    return "\n".join(line for line in lines if line)


def parse_spine(zf: zipfile.ZipFile) -> list[tuple[str, str, str]]:
    root = ET.fromstring(zf.read("EPUB/package.opf"))
    ns = {"opf": "http://www.idpf.org/2007/opf"}
    manifest = {item.attrib["id"]: item.attrib["href"] for item in root.findall("opf:manifest/opf:item", ns)}
    spine = [item.attrib["idref"] for item in root.findall("opf:spine/opf:itemref", ns)]
    parts: list[tuple[str, str, str]] = []
    for index, item_id in enumerate(spine):
        match = re.fullmatch(r"chapter(\d+)", item_id, flags=re.I)
        if not match or index + 1 >= len(spine):
            continue
        chapter_href = "EPUB/" + manifest[item_id]
        body_id = spine[index + 1]
        body_href = "EPUB/" + manifest[body_id]
        heading = clean_xhtml(zf.read(chapter_href).decode("utf-8", "ignore"))
        part_match = re.search(r"第([一二三四五])部", heading)
        if part_match and part_match.group(1) in PART_NAMES:
            part_id, part_title = PART_NAMES[part_match.group(1)]
            parts.append((part_id, part_title, body_href))
    if parts:
        return parts
    fallback = ["Section0005.xhtml", "Section0001.xhtml", "Section0002.xhtml", "Section0003.xhtml", "Section0004.xhtml"]
    return [(f"part-{i}", f"第{i}部", f"EPUB/xhtml/{name}") for i, name in enumerate(fallback, 1)]


def split_chunks(text: str, size: int = 900, overlap: int = 160) -> list[str]:
    chunks: list[str] = []
    start = 0
    while start < len(text):
        target_end = min(len(text), start + size)
        end = target_end
        if target_end < len(text):
            boundary = max(text.rfind(mark, start + 560, target_end) for mark in "。！？；\n")
            if boundary > start + 560:
                end = boundary + 1
        chunk = text[start:end].strip()
        if len(chunk) >= 80:
            chunks.append(chunk)
        if end >= len(text):
            break
        start = max(start + 1, end - overlap)
    return chunks


def main() -> None:
    epub_path = locate_epub()
    output_dir = Path("content/rag")
    output_dir.mkdir(parents=True, exist_ok=True)
    chunks: list[dict[str, object]] = []
    manifest_parts: list[dict[str, object]] = []

    with zipfile.ZipFile(epub_path) as zf:
        for part_id, part_title, href in parse_spine(zf):
            text = clean_xhtml(zf.read(href).decode("utf-8", "ignore"))
            part_chunks = split_chunks(text)
            manifest_parts.append({"id": part_id, "title": part_title, "source": href, "characters": len(text), "chunks": len(part_chunks)})
            for index, chunk in enumerate(part_chunks):
                chunks.append({"id": f"{part_id}-{index:03d}", "partId": part_id, "partTitle": part_title, "source": href, "chunkIndex": index, "text": chunk})

    (output_dir / "chunks.json").write_text(json.dumps(chunks, ensure_ascii=False, indent=2), encoding="utf-8")
    (output_dir / "manifest.json").write_text(json.dumps({"sourceFile": epub_path.name, "builtAt": datetime.now(timezone.utc).isoformat(), "parts": manifest_parts, "totalChunks": len(chunks)}, ensure_ascii=False, indent=2), encoding="utf-8")
    planner = Path("scripts/build-daily-plans.py")
    if planner.exists():
        subprocess.run([sys.executable, str(planner)], check=True)
    print(f"RAG index built: {len(chunks)} chunks from {len(manifest_parts)} parts")


if __name__ == "__main__":
    main()
