"""Render the adjacent Markdown with Python 3.11 and PyMuPDF (pip install pymupdf).
Run python resume/render.py. Review the PDF before copying it to public/.
Supported syntax: one paragraph per line, # name, ## headings, **bold**, links and - bullets.
"""
from pathlib import Path
import re

import pymupdf as pdf

SOURCE = Path(__file__).with_name("Ayan-Salmani-Resume.md")
INK, NAVY, BLUE = (0.10, 0.14, 0.17), (0.08, 0.23, 0.34), (0.02, 0.27, 0.46)
MARGIN = 38
WIDTH, HEIGHT = pdf.paper_size("a4")
TOKEN = re.compile(r"\*\*(.+?)\*\*|\[([^]]+)\]\(([^)]+)\)|([^*\[]+)")


def render() -> None:
    doc = pdf.open()
    doc.set_metadata({"title": "Ayan Salmani - Software Engineer", "author": "Ayan Salmani"})
    page = doc.new_page(width=WIDTH, height=HEIGHT)
    y = 32.0
    section = ""
    for i, line in enumerate(SOURCE.read_text(encoding="utf8").splitlines()):
        if not line:
            continue
        bullet = line.startswith("- ")
        heading = line.startswith("## ")
        bold = heading or i == 0
        if heading:
            section = line[3:]
        size = {0: 23, 1: 11.5, 2: 9.6, 3: 9.45}.get(i, 12.5 if heading else 10.6)
        gap = 11 if heading else 5.3 if line.startswith("**") and section == "Experience" else 4.7
        y += gap + size
        indent = MARGIN + (11 if bullet else 0)
        x = indent
        if bullet:
            page.insert_text((MARGIN, y), "-", fontsize=size, color=INK)
        for match in TOKEN.finditer(line.removeprefix("## ").removeprefix("# ").removeprefix("- ")):
            strong, label, url, plain = match.groups()
            font = "hebo" if bold or strong or (label and match.start() == 0 and bullet) else "helv"
            color = NAVY if bold else BLUE if url else INK
            for word in ([label] if label else re.findall(r"\S+|\s+", strong or plain)):
                width = pdf.get_text_length(word, fontname=font, fontsize=size)
                if x + width > WIDTH - MARGIN:
                    if word.isspace():
                        continue
                    x, y = indent, y + size * 1.25
                if word.isspace() and x == indent:
                    continue
                if not word.isspace():
                    page.insert_text((x, y), word, fontname=font, fontsize=size, color=color)
                    if url:
                        rect = pdf.Rect(x, y - size, x + width, y + 2)
                        page.insert_link({"kind": pdf.LINK_URI, "from": rect, "uri": url})
                x += width
    if y > HEIGHT - 27:
        raise ValueError(f"Last baseline at {y:.1f} pt. Shorten the source to preserve the margin.")
    print(f"Bottom margin {HEIGHT-y:.1f} pt")
    doc.save(SOURCE.with_suffix(".pdf"), garbage=4, deflate=True, clean=True, no_new_id=True)


if __name__ == "__main__":
    render()
