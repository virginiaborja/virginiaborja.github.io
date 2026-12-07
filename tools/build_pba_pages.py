"""Build webdeveloper/data/pba-pages.json from the portfolio inventory spreadsheet.

Usage (from the repo root):
    python tools/build_pba_pages.py path/to/inventory.xlsx

See tools/README.md for how to add pages. Every count on the site is computed from the
JSON this script writes, so re-running it is all that's needed after adding rows.

Link statuses were verified on 2026-12-01 from a real browser session on pba.edu
(see LINK_FIXES / UNAVAILABLE below). Staging and login-only URLs are never emitted.
"""
import json, sys
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
if len(sys.argv) < 2:
    sys.exit("usage: python tools/build_pba_pages.py path/to/inventory.xlsx")
xlsx = sys.argv[1]
names_tsv = ROOT / "tools" / "data" / "program-names.tsv"
out = ROOT / "webdeveloper" / "data" / "pba-pages.json"
wb = openpyxl.load_workbook(xlsx, data_only=True)
official = dict(l.rstrip("\n").split("\t", 1) for l in open(names_tsv, encoding="utf-8") if "\t" in l)

CHECKED = "Dec 2026"
# URL -> (public URL to use, note)
LINK_FIXES = {
    "https://test-palm-beach-atlantic-university.pantheonsite.io/academics/schools/pharmacy/about/":
        ("https://www.pba.edu/academics/schools/pharmacy/about/", None),
    "https://test-palm-beach-atlantic-university.pantheonsite.io/academics/schools/college-of-the-arts/faculty/":
        ("https://www.pba.edu/academics/schools/college-of-the-arts/faculty/", None),
    "https://pba.edu/afe":
        ("https://www.pba.edu/about/growth/free-enterprise-day/", None),
    "https://www.pba.edu/event/the-joy-of-christmas/":
        ("https://www.pba.edu/event/the-joy-of-christmas-rejoice/", None),
    "https://www.pba.edu/event/hispanic-heritage-festival-piano-duo-gastezi-bezerra/":
        ("https://www.pba.edu/event/hispanic-heritage-festival-piano-duo-gastesi-bezerra/", None),
    "https://www.pba.edu/academics/majors-degrees/exercise-science-concentration-in-pre-athletic-training-b-s/":
        ("https://www.pba.edu/academics/majors-degrees/exercise-science-concentration-in-pre-athletic-training-b-s/",
         "Now redirects to the Applied Physiology and Kinesiology: Pre-Athletic Training page."),
    "https://www.pba.edu/academics/majors-degrees/exercise-science-concentration-in-pre-occupational-therapy-b-s/":
        ("https://www.pba.edu/academics/majors-degrees/exercise-science-concentration-in-pre-occupational-therapy-b-s/",
         "Now redirects to the Applied Physiology and Kinesiology: Pre-Occupational Therapy page."),
    "https://www.pba.edu/academics/majors-degrees/television-production-minor/":
        ("https://www.pba.edu/academics/majors-degrees/television-production-minor/",
         "Now redirects to the Film Production minor page."),
}
UNAVAILABLE = {
    "https://www.pba.edu/academics/majors-degrees/physical-education-bs/",
    "https://www.pba.edu/academics/majors-degrees/organizational-leadership-bs-online/",
    "https://www.pba.edu/academics/majors-degrees/liderazgo-global-ba/",
    "https://www.pba.edu/academics/majors-degrees/theatre-arts-ba/",
    "https://www.pba.edu/about/leadership/cabinet/",
    "https://www.pba.edu/event/a-night-of-jazz/",
}
UNAVAILABLE_NOTE = "No longer published on pba.edu (returns 404), so it is listed without a link."
INTERNAL_NOTE = "Internal portal (login required), so it is listed without a public link."
TITLE_FIXES = {
    "Hispanic Heritage Festival: Piano Duo Gastezi-Bezerra": "Hispanic Heritage Festival: Piano Duo Gastesi-Bezerra",
    "Alexia Uribe": "Alexia Uribe",
}


def is_row_number(v):
    """True for the "#" column of a data row. Google Sheets exports store 13 as 13.0."""
    if v is None or isinstance(v, bool):
        return False
    if isinstance(v, (int, float)):
        return float(v).is_integer()
    return str(v).strip().isdigit()


def rows(sheet):
    ws = wb[sheet]
    it = ws.iter_rows(values_only=True)
    next(it)
    for r in it:
        if r and is_row_number(r[0]):
            yield r


def link(url):
    url = (url or "").strip()
    if not url:
        return None, None
    if "my.pba.edu" in url:
        return None, INTERNAL_NOTE
    if "pantheonsite.io" in url and url not in LINK_FIXES:
        return None, "Staging-only URL; no public equivalent found."
    if url in UNAVAILABLE:
        return None, UNAVAILABLE_NOTE
    if url in LINK_FIXES:
        return LINK_FIXES[url]
    return url, None


DESC_POLISH = {
    "Updated content about campus expansion": "Updated content about the campus expansion.",
    "Updated page and 2026 sponsors": "Updated the page and added the 2026 sponsors.",
    "Edited page; sponsors and opportunities sections": "Edited the page and built the sponsors and opportunities sections.",
    "Edited team, committee, and guest speaker layout": "Edited the team, steering committee, and guest speaker layout.",
    "Updated cabinet member listings and responsive columns": "Updated cabinet member listings with responsive columns.",
    "Updated award listing layout": "Updated the award listing layout.",
    "Updated staff listings and responsive presentation": "Updated staff listings and their responsive presentation.",
    "Accordions, styling and links": "Added accordions, refined styling, and optimized links.",
    "Created statistics accordions": "Created accordions to present statistics in an organized way.",
    "Edited faculty leadership page with news cards": "Edited the faculty leadership page and added news cards.",
    "Created editorial landing page and article cards": "Created the editorial landing page and its article cards.",
    "Created article cards and categories; not an authored news article": "Created the article cards and category structure.",
    "Created resource grid of images and links": "Created a resource grid of images and links.",
}

pages = []


def add(title, coll, url, group=None, desc=None):
    u, note = link(url)
    rec = {"t": TITLE_FIXES.get(title, title), "c": coll}
    if group:
        rec["g"] = group
    if desc:
        rec["d"] = desc
    rec["u"] = u
    if note:
        rec["n"] = note
    pages.append(rec)


def program_name(url, fallback=None):
    """Official PBA program name (tools/data/program-names.tsv), else the spreadsheet name."""
    slug = url.rstrip("/").rsplit("/", 1)[1]
    if slug in official:
        return official[slug]
    if fallback:
        return str(fallback).strip()
    sys.exit(f"No program name for {slug}: add it to tools/data/program-names.tsv")


# Program sheets. "1 - Masters Programs" is optional: the collection shows on the site
# automatically as soon as it has pages.
for sheet, coll in (("1 - BS Programs", "bs"), ("1 - BA Programs", "ba"), ("1 - Minors Programs", "minor"),
                    ("1 - Masters Programs", "masters")):
    if sheet not in wb.sheetnames:
        continue
    for r in rows(sheet):
        add(program_name(r[2], r[1]), coll, r[2])

for r in rows("1 - Student Stories"):
    add(r[1], "stories", r[2])

for r in rows("1 - Housing"):
    add(str(r[1]).replace(" — ", ": "), "housing", r[2])

for r in rows("1 - Rinker Faculty"):
    group = str(r[3]).split("|")[0].strip()
    title = str(r[1]).replace(" — ", ": ").replace(" – ", ": ")
    add(title, "rinker", r[2], group="Main pages" if group == "Main page" else group)

for r in rows("1 - Financial Aid"):
    title = str(r[1]).replace(" — ", ": ").replace(" – ", ": ")
    group = {"Main page": "Overview", "Financial Aid sidebar": "Section pages"}.get(r[2], r[2])
    add(title, "finaid", r[3], group=group)

for r in rows("1 - Arts Performances"):
    group = "Landing page" if r[0] == 1 else "Event pages"
    add(str(r[1]), "arts", r[3], group=group)

for r in rows("1 - Additional Pages"):
    if "Collection reference" in str(r[4] or ""):
        continue  # Financial Aid pointer row, not a page
    title = str(r[1]).replace(" — ", ": ").replace(" — ", ": ").replace(" – ", ": ")
    desc = str(r[3]).strip()
    desc = DESC_POLISH.get(desc, desc)
    if desc.startswith("Authored in PBA WordPress"):
        desc = "Authored and published in PBA's WordPress site."
    add(title, "additional", r[2], desc=desc)

COLLECTIONS = [
    {"id": "bs", "label": "B.S. programs"},
    {"id": "ba", "label": "B.A. programs"},
    {"id": "minor", "label": "Minors"},
    {"id": "masters", "label": "Master's programs"},
    {"id": "stories", "label": "Student Stories"},
    {"id": "housing", "label": "Housing"},
    {"id": "rinker", "label": "Rinker College of Business Faculty"},
    {"id": "finaid", "label": "Financial Aid"},
    {"id": "arts", "label": "Arts Performances & Events"},
    {"id": "additional", "label": "Additional pages"},
]
counts = {c["id"]: sum(1 for p in pages if p["c"] == c["id"]) for c in COLLECTIONS}
for c in COLLECTIONS:
    c["count"] = counts[c["id"]]
urls = [p["u"] for p in pages if p["u"]]
assert not any("pantheonsite" in u or "my.pba.edu" in u for u in urls)
data = {"checked": CHECKED, "total": len(pages), "collections": COLLECTIONS, "pages": pages}
with open(out, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
print(counts, "total", len(pages), "linked", len(urls), "unlinked", len(pages) - len(urls),
      "dupe urls", len(urls) - len(set(urls)))
