# Tools

Scripts that keep the web developer portfolio (`webdeveloper/`) up to date.

| Script | What it does |
| --- | --- |
| `build_pba_pages.py` | Reads the portfolio inventory spreadsheet and writes `webdeveloper/data/pba-pages.json`, the list of every PBA page shown on the site. |
| `build_pages.py` | Refreshes the static numbers and meta tags from that JSON, makes external links open in a new tab, and regenerates `webdeveloper/index-pt.html`. |
| `data/program-names.tsv` | Official PBA program names, keyed by the URL slug (for example `computer-science-bs`). |

**Requirements:** Python 3.9+ and `openpyxl` (`python -m pip install openpyxl`).

## Every number comes from the JSON

The hero figure ("300+"), the collection counts on the cards, the "Browse all …" buttons, the case-study page counts and the page explorer's totals are all computed from `webdeveloper/data/pba-pages.json` in the browser. Add pages to the JSON and every number updates.

- The hero figure is the total rounded **down** to the nearest 50, followed by "+" (327 pages → "300+", 350 → "350+").
- "Academic programs" counts B.S. + B.A. + minors.
- A collection with no pages (for example Master's programs today) is hidden: no card, no filter chip. It appears as soon as it has a page.

`build_pages.py` writes the same numbers into the HTML as static text, for visitors without JavaScript and for search engines. Run it after every data change.

## Adding pages

The PBA pages inventory sheet is the source of truth: `webdeveloper/data/pba-pages.json` is generated from it and is never edited by hand. A record added only to the JSON is dropped the next time the file is regenerated.

1. Add a row to the matching tab of the inventory sheet (`#`, page name, direct URL, notes), in the same alphabetical position as the other rows. Collection tabs:

   | Sheet | Collection |
   | --- | --- |
   | `1 - BS Programs`, `1 - BA Programs`, `1 - Minors Programs` | Academic programs |
   | `1 - Masters Programs` | Master's programs (create this sheet, with the same columns as `1 - BS Programs`, when you add the first one) |
   | `1 - Student Stories` | Student Stories |
   | `1 - Housing` | Housing |
   | `1 - Rinker Faculty` | Rinker College of Business faculty |
   | `1 - Financial Aid` | Financial Aid |
   | `1 - Arts Performances` | Arts performances & events |
   | `1 - Additional Pages` | Additional pages |

2. For program pages, add the official name to `tools/data/program-names.tsv` (`slug<TAB>Name, B.S.`). If it's missing, the script uses the name from the spreadsheet.
3. Download the sheet as `.xlsx` (File > Download > Microsoft Excel) to a folder outside the repo. Then, from the repo root:

   ```bash
   python tools/build_pba_pages.py "path/to/Virginia_Portfolio_Master_Inventory.xlsx"
   python tools/build_pages.py
   ```

4. Preview the site locally (`python -m http.server 8000`, then open http://localhost:8000/webdeveloper/), commit and push.

The sheet and its `.xlsx` export aren't committed. Keep them outside the repo.

### Record format

For reference, each record in `pages` looks like this:

```json
{"t": "Data Science, M.S.", "c": "masters", "u": "https://www.pba.edu/academics/majors-degrees/data-science-ms/"}
```

| Field | Meaning |
| --- | --- |
| `t` | Page title (official name, in English) |
| `c` | Collection id: `bs`, `ba`, `minor`, `masters`, `stories`, `housing`, `rinker`, `finaid`, `arts`, `additional` |
| `u` | Public URL, or `null` if the page has no public link |
| `g` | Optional subgroup (for example `Full-Time Faculty`, `Event pages`) |
| `d` | Optional short description of what you did (Additional pages) |
| `n` | Optional note shown under the title (for example why a page has no link) |

## Link rules

`build_pba_pages.py` never publishes staging URLs (`*.pantheonsite.io`) or `my.pba.edu` portal URLs, and it lists pages that now return 404 without a link. The known fixes are in `LINK_FIXES` and `UNAVAILABLE` at the top of the script; update them when you re-check links. pba.edu blocks command-line link checkers, so check pba.edu links from a browser.

## Translations

New page text needs a `data-i18n` key in `webdeveloper/index.html` and Portuguese and Spanish entries in `webdeveloper/js/i18n.js`. Numbers inside text use `<span data-count="KEY">N</span>` (keys: `hero`, `total`, `programs`, `rinker-profiles`, `arts-events`, or a collection id), in both the HTML and the translations.

## Open Graph image

`webdeveloper/images/og-image.png` (the link preview image) has the hero figure baked in. Regenerate it when the figure crosses the next multiple of 50.
