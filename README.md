# virginiaborja.github.io

My personal website, hosted on **GitHub Pages** — a hub for my resume, portfolio, and web-development services.

## 🌐 Live Site

**[virginiaborja.github.io](https://virginiaborja.github.io/)**

The landing page is a simple card menu that links out to the three sections below.

## ✨ Site Sections

### 📄 [Resume](https://virginiaborja.github.io/virginiaborja.resume/)
The landing page now links to my current résumé site, which lives in its own repo ([virginiaborja.resume](https://github.com/virginiaborja/virginiaborja.resume)). The older `resume/` folder is still in this repo, an earlier interactive version with skills, experience (web design & AI development at Palm Beach Atlantic University, internships at Engajer AI and The Ritz-Carlton Dallas, and more), projects, education, semester-by-semester coursework, languages, and awards. Includes a responsive hamburger navigation for mobile.

### 🎨 [Portfolio](https://virginiaborja.github.io/portfolio/) — `portfolio/`
A more personal take on my background — skills, experience, education, and photo galleries (family, travel, food, sports, and more) that show who I am beyond the code.

### 💻 [Web Developer](https://virginiaborja.github.io/webdeveloper/) — `webdeveloper/`
My web developer portfolio: program-page SEO results, the 300 pages I worked on for Palm Beach Atlantic University (with a searchable explorer of every page), case studies, published writing, external websites, software projects and contact info. Light/dark theme shared with the résumé site.

- `index.html` — the page (`index-pt.html` now redirects to it)
- `data/pba-pages.json` — every PBA page with its collection and public link, generated from my portfolio inventory spreadsheet
- `css/styles.css`, `js/main.js` — styles and progressive enhancement (theme, navigation, charts, page explorer)

## 🛠️ Built With

- **HTML5** — semantic, accessible markup
- **CSS3** — flexbox and grid layouts, timelines, card grids, responsive breakpoints (styles are embedded in some pages and in per-section `css/styles.css` files in others)
- **Vanilla JavaScript** — the mobile menu, the light/dark theme, and the web developer page's charts and page explorer
- **Google Fonts** (Poppins) and **GitHub Pages** for hosting

No frameworks, no build step — every page is plain static HTML you can open directly.

## 🚀 Running Locally

```bash
git clone https://github.com/virginiaborja/virginiaborja.github.io.git
cd virginiaborja.github.io
```

Then open `index.html` (or any section's `index.html`) in your browser.

## 📁 Project Structure

```
virginiaborja.github.io/
├── index.html            # Landing page with links to the three sections
├── resume/               # Interactive resume
│   ├── index.html
│   ├── css/styles.css
│   └── images/
├── portfolio/            # Personal portfolio with photo galleries
│   ├── index.html
│   └── images/
└── webdeveloper/         # Web developer portfolio
    ├── index.html
    ├── index-pt.html     # Redirects to index.html
    ├── css/styles.css
    ├── js/main.js
    ├── data/pba-pages.json
    └── images/
```

## 🔗 Related Repositories

Client projects that live in their own repos (also served via GitHub Pages):

- [crazzygoatarena](https://github.com/virginiaborja/crazzygoatarena) — pickleball arena in Lagoa Santa, MG ([live](https://virginiaborja.github.io/crazzygoatarena/))
- [mbasengenharia](https://github.com/virginiaborja/mbasengenharia) — MBAS Engenharia civil-engineering site ([live](https://virginiaborja.github.io/mbasengenharia/))

## 📬 Contact

- **Email:** [viihborja@hotmail.com](mailto:viihborja@hotmail.com)
- **LinkedIn:** [Virginia Borja](https://www.linkedin.com/in/virginia-borja-6930982a6)

---

© 2026 Virginia Borja. All rights reserved.
