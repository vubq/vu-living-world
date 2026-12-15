"""Build the local Vietnamese design handbook. Requires markdown-it-py."""
from html import escape
from pathlib import Path
import re

from markdown_it import MarkdownIt

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "VuLivingWorld.html"
CHAPTERS = [ROOT / "README.md", *sorted((ROOT / "docs").glob("*.md")),
            ROOT / "VuLivingWorld_GDD.md"]
IDS = {p: ("trang-dau" if i == 0 else "bach-khoa" if p == CHAPTERS[-1]
           else "chuong-" + p.stem.split("-")[0]) for i, p in enumerate(CHAPTERS)}
MD = MarkdownIt("commonmark", {"html": False}).enable("table")


def chapter(path):
    source = path.read_text(encoding="utf-8")
    key = IDS[path]
    if key == "bach-khoa":
        source = source.replace("# VuLivingWorld\n## Bách khoa", "# Bách khoa", 1)
    if key == "trang-dau":
        # Contributor navigation is separate from the offline game handbook.
        source = re.sub(r"<!-- development:start -->.*?<!-- development:end -->\n\n",
                        "", source, flags=re.DOTALL)
        source = source.replace("[Đọc toàn bộ trong một tệp HTML ngoại tuyến](VuLivingWorld.html) · ", "")
        source = source.replace("[Bản PDF khổ A4](VuLivingWorld.pdf) · ", "")
    tokens = MD.parse(source)
    links, title = [], None
    for i, tok in enumerate(tokens):
        if tok.type == "heading_open":
            name = tokens[i + 1].content
            if tok.tag == "h1":
                if title is not None:
                    raise ValueError(f"Multiple titles in {path}")
                title = escape(name)
            else:
                section = f"{key}-m{len(links)+1}"
                tok.attrSet("id", section)
                links.append(f'<a href="#{section}">{escape(name)}</a>')
        for child in tok.children or []:
            if child.type != "link_open":
                continue
            link = child.attrGet("href")
            target = (path.parent / link).resolve()
            if target not in IDS:
                raise ValueError(f"Unknown destination {link} in {path}")
            child.attrSet("href", "#" + IDS[target])
    if title is None:
        raise ValueError(f"Missing title in {path}")
    body = MD.renderer.render(tokens, MD.options, {})
    body = body.replace("<table>", '<div class="scroll"><table>').replace("</table>", "</table></div>")
    name = {"trang-dau": "Tổng quan và luật chơi", "bach-khoa": "Bách khoa · 25 chương"}.get(key, title)
    group = "THẾ GIỚI" if key == "bach-khoa" else "TỔNG QUAN" if key == "trang-dau" else "THIẾT KẾ"
    nav = (f'<div class="entry"><a class="major" href="#{key}">{name}</a>'
           f'<button aria-expanded="false" aria-label="Các mục trong {name}">+</button>'
           f'<div class="sub" hidden>{"".join(links)}</div></div>')
    return nav, f'<article id="{key}"><div class="label">{group}</div>{body}</article>'


def build():
    if len(set(IDS.values())) != len(CHAPTERS):
        raise ValueError("Duplicate chapter number")
    nav, bodies = zip(*(chapter(path) for path in CHAPTERS))
    template = Path(__file__).with_name("handbook.template").read_text(encoding="utf-8")
    page = template.replace("<!--NAV-->", "\n".join(nav)).replace("<!--BOOK-->", "\n".join(bodies))
    anchors = re.findall(r' id="([^"]+)"', page)
    targets = set(re.findall(r'href="#([^"]+)"', page))
    if len(anchors) != len(set(anchors)) or targets - set(anchors):
        raise ValueError(f"Duplicate or missing anchors: {targets - set(anchors)}")
    if page.count("<article ") != len(CHAPTERS):
        raise ValueError("Missing article")
    OUTPUT.write_text(page, encoding="utf-8")
    print(f"{OUTPUT.name}: {len(CHAPTERS)} texts, {len(anchors)} anchors, {len(targets)} linked targets")


if __name__ == "__main__":
    build()
