"""Build the Talent-IQ BRD PDF.

Pipeline: content.py -> HTML -> Chrome headless print (pass 1) -> locate section pages
-> HTML with TOC page numbers -> print (pass 2) -> add bookmarks + metadata with pypdf.

Usage:  python build.py
"""
import re
import subprocess
import sys
from pathlib import Path

from pypdf import PdfReader, PdfWriter

import content as C

HERE = Path(__file__).resolve().parent
OUT_DIR = HERE.parent
HTML = HERE / "brd.html"
PASS1 = HERE / "_pass1.pdf"
PASS2 = HERE / "_pass2.pdf"
FINAL = OUT_DIR / f"Talent-IQ_BRD_v{C.META['version']}.pdf"
CHROME_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
]

CSS = """
@page {
  size: A4;
  margin: 20mm 16mm 18mm 16mm;
  @top-left { content: "Talent-IQ"; font: 600 8pt 'Segoe UI', Arial; color: #4F46E5; }
  @top-right { content: "Business Requirements Document · v%(version)s · Confidential"; font: 8pt 'Segoe UI', Arial; color: #64748B; }
  @bottom-left { content: "%(status)s · %(date)s"; font: 8pt 'Segoe UI', Arial; color: #64748B; }
  @bottom-right { content: "Page " counter(page) " of " counter(pages); font: 8pt 'Segoe UI', Arial; color: #64748B; }
}
@page :first {
  margin: 0;
  @top-left { content: none; } @top-right { content: none; }
  @bottom-left { content: none; } @bottom-right { content: none; }
}
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 9.6pt; line-height: 1.45; color: #1E293B; margin: 0; }
h1, h2, h3 { color: #1E2A4A; break-after: avoid; page-break-after: avoid; }
h1 { font-size: 17pt; margin: 0 0 8pt; padding-bottom: 5pt; border-bottom: 2.5px solid #4F46E5; }
h1 .num { color: #4F46E5; margin-right: 8pt; }
h2 { font-size: 12.5pt; margin: 16pt 0 6pt; }
h2 .num { color: #4F46E5; margin-right: 6pt; }
h3 { font-size: 10.5pt; margin: 12pt 0 4pt; }
p { margin: 0 0 7pt; }
.lead { font-size: 10.6pt; color: #0F172A; border-left: 3px solid #4F46E5; padding: 2pt 0 2pt 10pt; margin: 4pt 0 10pt; }
ul, ol { margin: 0 0 8pt; padding-left: 18pt; }
li { margin: 0 0 3pt; }
section.chapter { break-before: page; page-break-before: always; }
table { width: 100%%; border-collapse: collapse; margin: 4pt 0 10pt; font-size: 8.6pt; line-height: 1.35; }
thead { display: table-header-group; }
th { background: #1E2A4A; color: #FFFFFF; text-align: left; font-weight: 600; padding: 5pt 6pt; vertical-align: bottom; }
td { padding: 4.5pt 6pt; border-bottom: 1px solid #E2E8F0; vertical-align: top; }
tr { break-inside: avoid; page-break-inside: avoid; }
tbody tr:nth-child(even) td { background: #F8FAFC; }
td.id { font-weight: 700; color: #1E2A4A; white-space: nowrap; }
.tag { display: inline-block; font-size: 7.4pt; font-weight: 700; padding: 1pt 6pt; border-radius: 8pt; white-space: nowrap; }
.tag.MVP { background: #DCFCE7; color: #166534; }
.tag.R2 { background: #DBEAFE; color: #1E40AF; }
.tag.R3 { background: #EDE9FE; color: #5B21B6; }
.tag.High { background: #FEE2E2; color: #991B1B; }
.tag.Medium { background: #FEF3C7; color: #92400E; }
.tag.Low { background: #E0F2FE; color: #075985; }
.callout { background: #EEF2FF; border: 1px solid #C7D2FE; border-radius: 6pt; padding: 8pt 10pt; margin: 6pt 0 10pt; break-inside: avoid; }
.callout b:first-child { color: #3730A3; }
.warn { background: #FFF7ED; border-color: #FED7AA; }
figure { margin: 6pt 0 12pt; break-inside: avoid; page-break-inside: avoid; }
figure svg { width: 100%%; height: auto; display: block; }
figcaption { font-size: 8.4pt; color: #475569; margin-top: 4pt; }
.kpis { display: flex; gap: 8pt; margin: 6pt 0 12pt; }
.kpi { flex: 1; border: 1px solid #E2E8F0; border-radius: 6pt; padding: 7pt 8pt; background: #FFFFFF; }
.kpi .v { font-size: 15pt; font-weight: 700; color: #4F46E5; line-height: 1.1; }
.kpi .l { font-size: 8pt; color: #475569; }
.small { font-size: 8.2pt; color: #475569; }
.src { font-size: 7.8pt; color: #64748B; }
a { color: #4338CA; text-decoration: none; }
.cols2 { columns: 2; column-gap: 18pt; }
.cols2 li { break-inside: avoid; }

/* cover */
.cover { height: 297mm; width: 210mm; position: relative; background: #1E2A4A; color: #FFFFFF; overflow: hidden; }
.cover .band { position: absolute; left: 0; top: 0; width: 14mm; height: 100%%; background: #4F46E5; }
.cover .inner { position: absolute; left: 30mm; right: 22mm; top: 52mm; }
.cover .brand { font-size: 13pt; letter-spacing: 3pt; text-transform: uppercase; color: #A5B4FC; font-weight: 600; }
.cover .title { font-size: 34pt; font-weight: 700; line-height: 1.1; margin: 12mm 0 6mm; }
.cover .sub { font-size: 13pt; color: #CBD5E1; max-width: 140mm; }
.cover .roles { margin-top: 16mm; display: flex; gap: 6pt; flex-wrap: wrap; }
.cover .roles span { border: 1px solid #6366F1; border-radius: 12pt; padding: 3pt 10pt; font-size: 9.5pt; color: #E0E7FF; }
.cover .meta { position: absolute; left: 30mm; right: 22mm; bottom: 28mm; font-size: 9.5pt; color: #CBD5E1; border-top: 1px solid #334155; padding-top: 6mm; display: flex; gap: 16mm; }
.cover .meta b { display: block; color: #FFFFFF; font-size: 10pt; margin-bottom: 1mm; }

/* toc */
.toc { break-before: page; }
.toc ol { list-style: none; padding: 0; margin: 0; }
.toc li { display: flex; align-items: baseline; margin: 0; padding: 2.2pt 0; }
.toc li.l1 { font-weight: 600; margin-top: 4pt; color: #1E2A4A; }
.toc li.l2 { padding-left: 18pt; font-size: 9pt; color: #334155; }
.toc .t { white-space: nowrap; }
.toc .dots { flex: 1; border-bottom: 1px dotted #94A3B8; margin: 0 5pt; transform: translateY(-3pt); }
.toc .pg { min-width: 16pt; text-align: right; }
"""


def toc_html(page_map):
    items = []
    for s in C.SECTIONS:
        if s.get("toc") is False:
            continue
        pg = page_map.get(s["id"], "") if page_map else ""
        lvl = s.get("level", 1)
        label = f'{s["num"]}&nbsp;&nbsp;{s["title"]}' if s.get("num") else s["title"]
        items.append(f'<li class="l{lvl}"><span class="t">{label}</span><span class="dots"></span><span class="pg">{pg}</span></li>')
    return f'<div class="toc"><h1>Contents</h1><ol>{"".join(items)}</ol></div>'


def sections_html():
    out = []
    open_chapter = False
    for s in C.SECTIONS:
        lvl = s.get("level", 1)
        num = f'<span class="num">{s["num"]}</span>' if s.get("num") else ""
        if lvl == 1:
            if open_chapter:
                out.append("</section>")
            out.append(f'<section class="chapter" id="{s["id"]}">')
            open_chapter = True
            out.append(f'<h1>{num}{s["title"]}</h1>')
        else:
            brk = ' style="break-before: page"' if s.get("newpage") else ""
            out.append(f'<h2 id="{s["id"]}"{brk}>{num}{s["title"]}</h2>')
        out.append(s["body"])
    if open_chapter:
        out.append("</section>")
    return "\n".join(out)


def render(page_map=None):
    m = C.META
    css = CSS % {"version": m["version"], "status": m["status"], "date": m["date"]}
    roles = "".join(f"<span>{r}</span>" for r in ["User", "Partner", "Organization", "Education", "Admin"])
    cover = f"""
<div class="cover"><div class="band"></div>
  <div class="inner">
    <div class="brand">Talent-IQ</div>
    <div class="title">Business Requirements<br>Document</div>
    <div class="sub">{m['subtitle']}</div>
    <div class="roles">{roles}</div>
  </div>
  <div class="meta">
    <div><b>Version</b>{m['version']}</div>
    <div><b>Date</b>{m['date']}</div>
    <div><b>Status</b>{m['status']}</div>
    <div><b>Classification</b>Confidential</div>
  </div>
</div>"""
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>Talent-IQ Business Requirements Document v{m['version']}</title>
<style>{css}</style></head><body>
{cover}
{C.DOC_CONTROL}
{toc_html(page_map)}
{sections_html()}
</body></html>"""


def chrome():
    for c in CHROME_CANDIDATES:
        if Path(c).exists():
            return c
    sys.exit("Chrome or Edge not found")


def print_pdf(html: str, pdf: Path):
    HTML.write_text(html, encoding="utf-8")
    cmd = [chrome(), "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
           f"--print-to-pdf={pdf}", HTML.as_uri()]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=180)
    if not pdf.exists():
        sys.exit(f"print failed: {pdf}")


norm = lambda t: re.sub(r"[^a-z0-9]", "", t.lower())


def locate(pdf: Path):
    reader = PdfReader(str(pdf))
    texts = [norm(p.extract_text() or "") for p in reader.pages]
    # skip cover, doc control and contents pages: start after the page holding the last TOC entry
    toc_start = next(i for i, t in enumerate(texts) if "contents" in t[:200])
    last = [s for s in C.SECTIONS if s.get("toc") is not False][-1]
    last_key = norm(f'{last.get("num", "")}{last["title"]}')
    start = next(i for i in range(toc_start, len(texts)) if last_key in texts[i]) + 1
    page_map, missing = {}, []
    cursor = start
    for s in C.SECTIONS:
        if s.get("toc") is False:
            continue
        key = norm(f'{s.get("num", "")}{s["title"]}')
        found = None
        for i in range(cursor, len(texts)):
            if key in texts[i]:
                found = i
                break
        if found is None:
            missing.append(s["title"])
            continue
        page_map[s["id"]] = found + 1
        cursor = found
    return page_map, missing, len(reader.pages)


def finalize(pdf: Path, page_map):
    reader = PdfReader(str(pdf))
    writer = PdfWriter()
    writer.append(reader)
    parent = None
    for s in C.SECTIONS:
        if s["id"] not in page_map:
            continue
        title = f'{s["num"]} {s["title"]}' if s.get("num") else s["title"]
        title = re.sub(r"<[^>]+>", "", title).replace("&amp;", "&")
        idx = page_map[s["id"]] - 1
        if s.get("level", 1) == 1:
            parent = writer.add_outline_item(title, idx)
        else:
            writer.add_outline_item(title, idx, parent=parent)
    writer.add_metadata({
        "/Title": f"Talent-IQ Business Requirements Document v{C.META['version']}",
        "/Author": "Talent-IQ Product Team",
        "/Subject": "Business requirements for the Talent-IQ talent acquisition platform",
        "/Keywords": "BRD, talent acquisition, hiring platform, requirements",
    })
    writer.page_mode = "/UseOutlines"
    with open(FINAL, "wb") as f:
        writer.write(f)


def main():
    print_pdf(render(None), PASS1)
    page_map, missing, n1 = locate(PASS1)
    print_pdf(render(page_map), PASS2)
    page_map2, missing2, n2 = locate(PASS2)
    if page_map2 != page_map:
        print("page map shifted on pass 2; re-rendering once more")
        print_pdf(render(page_map2), PASS2)
        page_map = page_map2
    finalize(PASS2, page_map)
    print(f"pages: {n2}; sections located: {len(page_map)}; missing: {missing2 or 'none'}")
    print(f"written: {FINAL}")


if __name__ == "__main__":
    main()
