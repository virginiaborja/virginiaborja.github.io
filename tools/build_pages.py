"""Post-process webdeveloper/index.html and generate webdeveloper/index-pt.html.

Run from the repo root after editing webdeveloper/index.html:
    python tools/build_pages.py

1. Every external link (href="http...") gets target="_blank" rel="noopener noreferrer".
2. index-pt.html is a copy of index.html with Portuguese head tags and data-page-lang="pt",
   so it always opens in Portuguese (the page text is translated by js/i18n.js).
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "webdeveloper" / "index.html"
PT = ROOT / "webdeveloper" / "index-pt.html"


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


html = external_links(SRC.read_text(encoding="utf-8"))
with open(SRC, "w", encoding="utf-8", newline="\n") as f:
    f.write(html)

pt = html
pt = replace_once(pt, '<html lang="en">', '<html lang="pt-BR" data-page-lang="pt">')
pt = re.sub(r"<title>.*?</title>", "<title>Virginia Borja | Web Designer &amp; Desenvolvedora</title>", pt, count=1)
pt = re.sub(r'<meta name="description" content="[^"]*">',
            '<meta name="description" content="Portfólio de Virginia Borja, web designer e desenvolvedora '
            '(Engenharia de Software / IA). Mais de 300 páginas para a Palm Beach Atlantic University, resultados '
            'de SEO, sites para clientes, artigos publicados e projetos de software.">', pt, count=1)
pt = replace_once(pt, '<link rel="canonical" href="https://virginiaborja.github.io/webdeveloper/">',
                  '<link rel="canonical" href="https://virginiaborja.github.io/webdeveloper/index-pt.html">')
pt = re.sub(r'<meta property="og:title" content="[^"]*">',
            '<meta property="og:title" content="Virginia Borja | Web Designer &amp; Desenvolvedora">', pt, count=1)
pt = re.sub(r'<meta property="og:description" content="[^"]*">',
            '<meta property="og:description" content="Mais de 300 páginas universitárias, resultados de SEO, '
            'seis sites externos, artigos publicados e projetos de software.">', pt, count=1)
pt = replace_once(pt, '<meta property="og:url" content="https://virginiaborja.github.io/webdeveloper/">',
                  '<meta property="og:url" content="https://virginiaborja.github.io/webdeveloper/index-pt.html">')
pt = replace_once(pt, '<meta property="og:locale" content="en_US">', '<meta property="og:locale" content="pt_BR">')
with open(PT, "w", encoding="utf-8", newline="\n") as f:
    f.write(pt)

ext = len(re.findall(r'<a\s[^>]*href="http[^>]*target="_blank" rel="noopener noreferrer"', html))
print(f"external links marked: {ext}; wrote {PT.relative_to(ROOT)}")
