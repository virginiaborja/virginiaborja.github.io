# virginiaborja.github.io

Virginia Borja's personal site on GitHub Pages: a landing page, the web developer portfolio, and redirects to the résumé site. Plain static HTML, CSS and vanilla JavaScript; the Python scripts in `tools/` only refresh data and generated files.

- **Live:** https://virginiaborja.github.io/ (portfolio: https://virginiaborja.github.io/webdeveloper/)
- **Repo:** https://github.com/virginiaborja/virginiaborja.github.io (branch `main`, deployed by GitHub Pages on push)
- **Sister repo:** `virginiaborja.resume`, the résumé site, at https://virginiaborja.github.io/virginiaborja.resume/. The three pages share the `theme` and `lang` localStorage keys, so theme and language carry across them.

## Structure

```
index.html                 Landing page (English text lives in the HTML)
assets/                    landing.css, landing.js (PT/ES translations + theme/language), photo, og-image
resume/index.html          Redirect to the résumé site
portfolio/index.html       Redirect to the résumé site (old page retired)
webdeveloper/
  index.html               Web developer portfolio (English text lives in the HTML)
  index-pt.html            GENERATED Portuguese entry point: never edit by hand
  js/i18n.js               Portuguese and Spanish translations
  js/main.js               Theme, language switcher, counts, charts, page explorer
  css/styles.css
  data/pba-pages.json      Every PBA page (title, collection, URL); source of every count
  images/
tools/
  README.md                Full instructions: read before touching data or counts
  build_pba_pages.py       Inventory spreadsheet -> webdeveloper/data/pba-pages.json
  build_pages.py           Static counts, new-tab links, index-pt.html (run after every change)
  build_og_image.py        Portfolio link-preview image
  data/program-names.tsv   Official PBA program names by URL slug
```

Preview locally with `python -m http.server 8000` from the repo root (the pages `fetch` their data, so a server is required).

## How to add things

**After any change to `index.html`, `webdeveloper/index.html`, the translations or the page data, run `python tools/build_pages.py` from the repo root** and commit what it changes. It rewrites the static count fallbacks, adds `target="_blank" rel="noopener noreferrer"` to every external link, and regenerates `webdeveloper/index-pt.html`.

### PBA pages
The PBA pages inventory sheet (a Google Sheet kept outside the repo) is the source of truth. `webdeveloper/data/pba-pages.json` is generated from it. Its link is not recorded in this repo: ask Virginia for it when you need it.

1. **Sheet first.** Add a row to the matching tab of the PBA pages inventory sheet (for example `1 - Student Stories`), in the same format as the other rows (`#`, page name, direct URL, notes) and in the same alphabetical position. The tab for each collection is listed in `tools/README.md`. For a program page, also add its official name to `tools/data/program-names.tsv`.
2. **Regenerate.** Export the sheet as `.xlsx` to a folder outside the repo, then from the repo root run `python tools/build_pba_pages.py "path/to/inventory.xlsx"` followed by `python tools/build_pages.py`. The JSON diff should contain only the pages just added.
3. **Check.** Open the page's link in a browser (pba.edu blocks command-line checkers). Preview the site and confirm the counts in English, Portuguese and Spanish: the collection count, the explorer total and the hero figure.
4. **Ship.** Commit, push, wait for Pages to deploy and check the live site logged out (see "After pushing").

- **Never edit `pba-pages.json` by hand to add a page.** This replaces "Option B" in `tools/README.md`. A hand-added record is silently dropped the next time the JSON is regenerated.
- **If the sheet can't be reached in a session, stop and tell Virginia before changing anything.**

- Counts update automatically: the hero "300+", collection cards, "Browse all" buttons, case-study counts and explorer totals are computed from the JSON in the browser. Never hand-edit a number inside a `data-count` span; `build_pages.py` fills the static fallback.
- The hero figure is the total rounded down to the nearest 50. When it crosses a multiple of 50, also regenerate `webdeveloper/images/og-image.png` with `tools/build_og_image.py`.
- Never publish staging (`*.pantheonsite.io`) or `my.pba.edu` URLs.

### Articles (Writing section)
- Add a new `<article class="article card reveal">` at the **top** of `<div class="articles">` in `webdeveloper/index.html`: newest first.
- Article titles stay in English. The summary gets a `data-i18n` key (`artN-p`) and the date a `date-…` key, each with PT and ES entries in `webdeveloper/js/i18n.js`.
- The article count is not computed. Update it by hand everywhere: the hero stat value, the `writing-title` heading and the intro (HTML + PT + ES), the Open Graph image alt text, and the stats line in `tools/build_og_image.py` (then regenerate the image).

### Text and translations
- **Every visible text change needs English, Portuguese and Spanish.** English lives in the HTML; PT and ES live in `webdeveloper/js/i18n.js` (portfolio) and `assets/landing.js` (landing page).
- New text needs a `data-i18n` key in the HTML with matching entries in both the `pt` and `es` dictionaries. Numbers inside translated text use `<span data-count="KEY">N</span>` in the HTML and in both translations.
- Official names (page titles, program names, article titles, company names) stay in English.
- `webdeveloper/index-pt.html` is regenerated from the English page by `build_pages.py`. Edit `webdeveloper/index.html` and rerun the script.

## Rules

### Git
- Commit only as `virginiaborja <209005644+virginiaborja@users.noreply.github.com>`. Check `git config user.email` before the first commit of a session.
- No trailers or attribution lines in commit messages or PR descriptions (no `Co-Authored-By` or similar).
- Commit messages: one short imperative summary line, with a brief body when it helps.

### Content
- All external links open in a new tab (`target="_blank" rel="noopener noreferrer"`); `build_pages.py` enforces this.
- No phone numbers on the landing page or the portfolio.
- The PBA job title is "Web Designer & Developer", everywhere.
- The company is "Inter & Co".
- Don't change website content unless the task asks for it.

### After pushing
Always wait for the GitHub Pages deployment to finish (`gh run list --limit 3`, or `gh api repos/virginiaborja/virginiaborja.github.io/pages/builds/latest`), then confirm the change on the live site while logged out (a private window or a plain `curl`, with a cache-busting query string if needed). The work isn't done until the live site shows it.
