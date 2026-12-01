"""Post-process the web developer page and generate its Portuguese entry point.

Run from the repo root after editing webdeveloper/index.html or the page data:
    python tools/build_pages.py

1. Every count tagged with data-count="..." in webdeveloper/index.html and js/i18n.js gets its
   static fallback value from webdeveloper/data/pba-pages.json (the browser recomputes them too,
   so the numbers are right even if you forget this step; this keeps the no-JS/SEO text in sync).
   The meta and Open Graph descriptions get the rounded "300+" figure the same way.
2. Every external link (href="http...") gets target="_blank" rel="noopener noreferrer".
3. index-pt.html is a copy of index.html with Portuguese head tags and data-page-lang="pt",
   so it always opens in Portuguese (the page text is translated by js/i18n.js).
4. The landing page (index.html at the repo root) gets the same count fallback and new-tab links.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "webdeveloper"
SRC = WEB / "index.html"
PT = WEB / "index-pt.html"
I18N = WEB / "js" / "i18n.js"
DATA = WEB / "data" / "pba-pages.json"
PROGRAMS = ("bs", "ba", "minor")


def read(path):
    return path.read_text(encoding="utf-8")


def write(path, text):
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def compute_counts(data):
    """Same rules as computeCounts() in webdeveloper/js/main.js."""
    c = {col["id"]: 0 for col in data["collections"]}
    c.update({"total": len(data["pages"]), "rinker-profiles": 0, "arts-events": 0})
    for p in data["pages"]:
        c[p["c"]] = c.get(p["c"], 0) + 1
        if p["c"] == "rinker" and p.get("g") != "Main pages":
            c["rinker-profiles"] += 1
        if p["c"] == "arts" and p.get("g") == "Event pages":
            c["arts-events"] += 1
    c["programs"] = sum(c.get(k, 0) for k in PROGRAMS)
    c["hero"] = c["total"] // 50 * 50  # shown as "300+"
    return c


def fill_counts(text, counts):
    def fix(m):
        key = m.group(2)
        return m.group(1) + (str(counts[key]) if key in counts else m.group(3)) + "<"
    return re.sub(r'(data-count="([a-z-]+)"[^>]*>)([^<]*)<', fix, text)


def external_links(html):
    def fix(m):
        tag = m.group(0)
        if 'href="http' not in tag:
            return tag
        tag = re.sub(r'\s(target|rel)="[^"]*"', "", tag)
        return tag[:-1] + ' target="_blank" rel="noopener noreferrer">'
    return re.sub(r"<a\s[^>]*>", fix, html)


def replace_once(html, old, new):
    assert html.count(old) == 1, f"expected exactly one: {old[:70]}"
    return html.replace(old, new)


counts = compute_counts(json.loads(read(DATA)))
hero = counts["hero"]

# Translations: static fallbacks inside data-count spans.
write(I18N, fill_counts(read(I18N), counts))

# English page.
html = fill_counts(read(SRC), counts)
html = re.sub(r"\b\d[\d,]*\+ university webpages", f"{hero}+ university webpages", html)
html = external_links(html)
write(SRC, html)

# Portuguese entry point.
pt = html
pt = replace_once(pt, '<html lang="en">', '<html lang="pt-BR" data-page-lang="pt">')
pt = re.sub(r"<title>.*?</title>", "<title>Virginia Borja | Web Designer &amp; Desenvolvedora</title>", pt, count=1)
pt = re.sub(r'<meta name="description" content="[^"]*">',
            '<meta name="description" content="Portfólio de Virginia Borja, web designer e desenvolvedora '
            f'(Engenharia de Software / IA). Mais de {hero} páginas para a Palm Beach Atlantic University, resultados '
            'de SEO, sites para clientes, artigos publicados e projetos de software.">', pt, count=1)
pt = replace_once(pt, '<link rel="canonical" href="https://virginiaborja.github.io/webdeveloper/">',
                  '<link rel="canonical" href="https://virginiaborja.github.io/webdeveloper/index-pt.html">')
pt = re.sub(r'<meta property="og:title" content="[^"]*">',
            '<meta property="og:title" content="Virginia Borja | Web Designer &amp; Desenvolvedora">', pt, count=1)
pt = re.sub(r'<meta property="og:description" content="[^"]*">',
            f'<meta property="og:description" content="Mais de {hero} páginas universitárias, resultados de SEO, '
            'seis sites externos, artigos publicados e projetos de software.">', pt, count=1)
pt = replace_once(pt, '<meta property="og:url" content="https://virginiaborja.github.io/webdeveloper/">',
                  '<meta property="og:url" content="https://virginiaborja.github.io/webdeveloper/index-pt.html">')
pt = replace_once(pt, '<meta property="og:locale" content="en_US">', '<meta property="og:locale" content="pt_BR">')
write(PT, pt)

# Landing page (repo root): same count fallback and new-tab links.
LANDING = ROOT / "index.html"
write(LANDING, external_links(fill_counts(read(LANDING), counts)))
LANDING_JS = ROOT / "assets" / "landing.js"
write(LANDING_JS, fill_counts(read(LANDING_JS), counts))

ext =len(re.findall(r'<a\s[^>]*href="http[^>]*target="_blank" rel="noopener noreferrer"', html))
print(f"{counts['total']} pages (hero {hero}+); external links marked: {ext}; wrote {PT.relative_to(ROOT)}")
