/* Virginia Borja portfolio: progressive enhancement only. The page reads fully (in English) without JS. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ---------- Language strings ---------- */
  // English is the HTML itself; these are the English versions of strings built in JS.
  var EN = {
    meta: {
      title: 'Virginia Borja | Web Designer &amp; Developer',
      description: 'Portfolio of Virginia Borja, web designer and developer (Software Engineering / AI). {hero}+ university webpages for Palm Beach Atlantic University, program-page SEO results, client websites, published writing and software projects.'
    },
    ui: {
      themeDark: 'Switch to dark theme', themeLight: 'Switch to light theme',
      menuOpen: 'Open menu', menuClose: 'Close menu',
      showing: 'Showing {shown} of {total} pages', inColl: ' in {label}', matching: ' matching “{q}”',
      showMore: 'Show {n} more', noMatch: 'No pages match “{q}”.',
      loadError: 'The page list could not be loaded. It is also available as <a href="data/pba-pages.json">JSON</a>.',
      all: 'All', programs: 'Academic programs', notPublic: 'Not public', internal: 'Internal portal', status: 'Status: ',
      open: 'Open {t} on pba.edu', before: 'before', after: 'after'
    },
    coll: {}, data: {}, t: {}
  };
  var I18N = window.I18N || {};
  var LANG_ATTR = { en: 'en', pt: 'pt-BR', es: 'es' };
  var lang = root.getAttribute('data-lang') || 'en';
  if (lang !== 'en' && !I18N[lang]) lang = 'en';
  function pack() { return lang === 'en' ? EN : I18N[lang]; }
  function ui(key, vars) {
    var s = (pack().ui && pack().ui[key]) || EN.ui[key] || '';
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  function tData(s) { return (s && pack().data && pack().data[s]) || s; }

  // Capture the English originals once.
  var textEls = Array.prototype.slice.call(document.querySelectorAll('[data-i18n]'));
  textEls.forEach(function (el) { el._en = el.innerHTML; });
  var attrEls = Array.prototype.slice.call(document.querySelectorAll('[data-i18n-attr]'));
  attrEls.forEach(function (el) {
    el._enAttr = {};
    el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
      var p = pair.split(':'); el._enAttr[p[0]] = { key: p[1], val: el.getAttribute(p[0]) };
    });
  });

  /* ---------- External links open in a new tab ---------- */
  function markExternalLinks(scope) {
    (scope || document).querySelectorAll('a[href^="http"]').forEach(function (a) {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    });
  }

  /* ---------- Theme ---------- */
  var themeBtn = document.getElementById('themeToggle');
  function setThemeLabel() {
    themeBtn.setAttribute('aria-label', root.getAttribute('data-theme') === 'dark' ? ui('themeLight') : ui('themeDark'));
  }
  themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    store('theme', next);
    setThemeLabel();
  });

  /* ---------- Header: scrolled state ---------- */
  var header = document.getElementById('siteHeader');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.getElementById('menuBtn');
  var nav = document.getElementById('siteNav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? ui('menuClose') : ui('menuOpen'));
  }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !nav.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
  });

  /* ---------- Scroll spy ---------- */
  var navLinks = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
  var sections = navLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          var active = a.getAttribute('href') === '#' + entry.target.id;
          a.classList.toggle('is-active', active);
          if (active) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { if (s) spy.observe(s); });
  }

  /* ---------- Dumbbell charts (built from data attributes) ---------- */
  var dumbbellRows = [];
  document.querySelectorAll('.dumbbells').forEach(function (list) {
    var max = parseFloat(list.getAttribute('data-max'));
    var unit = list.getAttribute('data-unit') || '';
    list.querySelectorAll('li').forEach(function (li) {
      var b = parseFloat(li.getAttribute('data-before'));
      var a = parseFloat(li.getAttribute('data-after'));
      var delta = li.getAttribute('data-delta');
      var name = li.querySelector('.db-name');
      var head = document.createElement('div');
      head.className = 'db-head';
      head.appendChild(name);
      var vals = document.createElement('span');
      vals.className = 'db-vals';
      vals.innerHTML = b + unit + ' &rarr; <strong>' + a + unit + '</strong>' + (delta ? ' (' + delta + ')' : '');
      head.appendChild(vals);
      var track = document.createElement('div');
      track.className = 'db-track';
      track.setAttribute('aria-hidden', 'true');
      var pb = (b / max) * 100, pa = (a / max) * 100;
      track.innerHTML =
        '<span class="db-range" style="left:' + pb + '%;width:' + (pa - pb) + '%"></span>' +
        '<span class="db-dot is-before" style="left:' + pb + '%"></span>' +
        '<span class="db-dot is-after" style="left:' + pa + '%"></span>';
      li.textContent = '';
      li.appendChild(head);
      li.appendChild(track);
      dumbbellRows.push({ li: li, name: name.textContent, b: b + unit, a: a + unit, delta: delta });
      if (!reduceMotion) {
        track.querySelector('.db-range').style.width = '0%';
        track.querySelector('.db-dot.is-after').style.left = pb + '%';
        li.dataset.pa = pa; li.dataset.w = pa - pb;
      }
    });
  });
  function labelDumbbells() {
    dumbbellRows.forEach(function (r) {
      r.li.title = r.name + ': ' + r.b + ' ' + ui('before') + ', ' + r.a + ' ' + ui('after') + (r.delta ? ' (' + r.delta + ')' : '');
    });
  }
  function playDumbbells(card) {
    card.querySelectorAll('.dumbbells li').forEach(function (li) {
      if (!li.dataset.pa) return;
      li.querySelector('.db-range').style.width = li.dataset.w + '%';
      li.querySelector('.db-dot.is-after').style.left = li.dataset.pa + '%';
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reduceMotion) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); playDumbbells(el); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        playDumbbells(entry.target);
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Page explorer ---------- */
  var listEl = document.getElementById('pageList');
  var statusEl = document.getElementById('explorerStatus');
  var chipsEl = document.getElementById('chips');
  var searchEl = document.getElementById('pageSearch');
  var moreBtn = document.getElementById('showMore');

  var PAGE_SIZE = window.matchMedia('(max-width: 860px)').matches ? 20 : 40;
  var state = { filter: 'all', query: '', limit: PAGE_SIZE };
  var data = null;
  var GROUPS = { programs: ['bs', 'ba', 'minor'] };
  var pending = null;

  /* ---------- Counts: every number on the page comes from data/pba-pages.json ---------- */
  var counts = null;
  function computeCounts(json) {
    var c = { total: json.pages.length, 'rinker-profiles': 0, 'arts-events': 0 };
    json.collections.forEach(function (col) { c[col.id] = 0; });
    json.pages.forEach(function (p) {
      c[p.c] = (c[p.c] || 0) + 1;
      if (p.c === 'rinker' && p.g !== 'Main pages') c['rinker-profiles']++;
      if (p.c === 'arts' && p.g === 'Event pages') c['arts-events']++;
    });
    c.programs = GROUPS.programs.reduce(function (n, id) { return n + (c[id] || 0); }, 0);
    c.hero = Math.floor(c.total / 50) * 50; // shown as "300+": rounded down to the nearest 50
    return c;
  }
  function fmt(n) { return Number(n).toLocaleString(LANG_ATTR[lang]); }
  function applyCounts() {
    if (!counts) return;
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var v = counts[el.getAttribute('data-count')];
      if (v !== undefined) el.textContent = fmt(v);
    });
    // Collections that are still empty (e.g. Master's programs) stay hidden until they have pages.
    document.querySelectorAll('[data-collection]').forEach(function (el) {
      el.hidden = !counts[el.getAttribute('data-collection')];
    });
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', metaDescription());
  }
  function metaDescription() {
    var hero = counts ? fmt(counts.hero) : null;
    return pack().meta.description.replace('{hero}', hero || fmt(300));
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function highlight(text, q) {
    if (!q) return esc(text);
    var i = norm(text).indexOf(q);
    if (i < 0) return esc(text);
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
  }
  function collLabel(id) {
    if (id === 'all') return ui('all');
    if (id === 'programs') return ui('programs');
    return (pack().coll && pack().coll[id]) || data.labels[id];
  }
  function indexPages() {
    // Search across English names plus the current language's collection and group labels.
    data.pages.forEach(function (p) {
      p._s = norm(p.t + ' ' + data.labels[p.c] + ' ' + collLabel(p.c) + ' ' + (p.g || '') + ' ' + tData(p.g || ''));
    });
  }

  function matches(p) {
    if (state.filter !== 'all') {
      var set = GROUPS[state.filter] || [state.filter];
      if (set.indexOf(p.c) < 0) return false;
    }
    return !state.query || p._s.indexOf(state.query) >= 0;
  }

  function render() {
    if (!data) return;
    var rows = data.pages.filter(matches);
    var shown = rows.slice(0, state.limit);
    var ext = ' target="_blank" rel="noopener noreferrer"';
    var html = shown.map(function (p) {
      var meta = collLabel(p.c) + (p.g ? ' · ' + tData(p.g) : '');
      var title = highlight(p.t, state.query);
      var main = p.u
        ? '<a class="page-title" href="' + esc(p.u) + '"' + ext + '>' + title + '</a>'
        : '<span class="page-title">' + title + '</span>';
      var detail = p.d ? '<span class="page-note">' + esc(tData(p.d)) + '</span>' : '';
      var note = p.n ? '<span class="page-note">' + esc(tData(p.n)) + '</span>' : '';
      var action = p.u
        ? '<a class="page-action" href="' + esc(p.u) + '"' + ext + ' aria-label="' + esc(ui('open', { t: p.t })) + '" tabindex="-1"><svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></a>'
        : '<span class="badge"><span class="sr-only">' + esc(ui('status')) + '</span>' +
          esc(p.n && p.n.indexOf('Internal') === 0 ? ui('internal') : ui('notPublic')) + '</span>';
      return '<li class="page-item"><div class="page-main">' + main + '<span class="page-meta">' + esc(meta) + '</span>' + detail + note + '</div>' + action + '</li>';
    }).join('');
    var q = searchEl.value.trim();
    listEl.innerHTML = html || '<li class="empty">' + esc(ui('noMatch', { q: q })) + '</li>';
    statusEl.textContent = ui('showing', { shown: fmt(shown.length), total: fmt(rows.length) }) +
      (state.filter === 'all' ? '' : ui('inColl', { label: collLabel(state.filter) })) +
      (state.query ? ui('matching', { q: q }) : '') + '.';
    moreBtn.hidden = rows.length <= state.limit;
    if (!moreBtn.hidden) moreBtn.textContent = ui('showMore', { n: Math.min(PAGE_SIZE, rows.length - state.limit) });
  }

  function renderChips() {
    if (!data) return;
    var chips = [{ id: 'all', count: counts.total }, { id: 'programs', count: counts.programs }];
    data.collections.forEach(function (c) { if (counts[c.id]) chips.push({ id: c.id, count: counts[c.id] }); });
    chipsEl.innerHTML = chips.map(function (c) {
      return '<button class="chip" type="button" data-id="' + c.id + '" aria-pressed="' + (c.id === state.filter) + '">' +
        esc(collLabel(c.id)) + ' <span>' + fmt(c.count) + '</span></button>';
    }).join('');
  }

  function setFilter(id) {
    state.filter = id; state.limit = PAGE_SIZE;
    chipsEl.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-id') === id)); });
    render();
  }
  chipsEl.addEventListener('click', function (e) {
    var chip = e.target.closest('.chip');
    if (chip) setFilter(chip.getAttribute('data-id'));
  });

  var timer;
  searchEl.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(function () { state.query = norm(searchEl.value.trim()); state.limit = PAGE_SIZE; render(); }, 120);
  });
  moreBtn.addEventListener('click', function () {
    var first = state.limit;
    state.limit += PAGE_SIZE;
    render();
    var next = listEl.children[first] && listEl.children[first].querySelector('a, .page-title');
    if (next && next.focus) { if (next.tagName !== 'A') next.setAttribute('tabindex', '-1'); next.focus({ preventScroll: true }); }
  });

  // "Browse all" buttons on the collection cards.
  document.querySelectorAll('[data-browse]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-browse');
      var go = function () {
        searchEl.value = ''; state.query = '';
        setFilter(id);
        document.getElementById('explorer').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        searchEl.focus({ preventScroll: true });
      };
      if (data) go(); else pending = go;
    });
  });

  /* ---------- Apply a language ---------- */
  var langSwitch = document.getElementById('langSwitch');
  function applyLang(next, remember) {
    lang = I18N[next] || next === 'en' ? next : 'en';
    var p = pack();
    root.lang = LANG_ATTR[lang];
    root.setAttribute('data-lang', lang);
    document.title = p.meta.title.replace(/&amp;/g, '&');
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', metaDescription());
    textEls.forEach(function (el) {
      var v = lang === 'en' ? el._en : p.t[el.getAttribute('data-i18n')];
      el.innerHTML = v !== undefined ? v : el._en;
    });
    attrEls.forEach(function (el) {
      Object.keys(el._enAttr).forEach(function (attr) {
        var o = el._enAttr[attr];
        var v = lang === 'en' ? o.val : p.t[o.key];
        el.setAttribute(attr, v !== undefined ? v : o.val);
      });
    });
    langSwitch.querySelectorAll('button').forEach(function (b) {
      var on = b.getAttribute('data-lang') === lang;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    setThemeLabel();
    setMenu(nav.classList.contains('is-open'));
    labelDumbbells();
    applyCounts();
    if (data) { indexPages(); renderChips(); render(); }
    markExternalLinks();
    if (remember) store('lang', lang);
    root.classList.remove('i18n-pending');
  }
  langSwitch.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-lang]');
    if (btn && btn.getAttribute('data-lang') !== lang) applyLang(btn.getAttribute('data-lang'), true);
  });
  applyLang(lang, false);

  /* ---------- Load the page list ---------- */
  fetch('data/pba-pages.json')
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (json) {
      data = json;
      counts = computeCounts(json);
      applyCounts();
      data.labels = {};
      data.collections.forEach(function (c) { data.labels[c.id] = c.label; });
      indexPages();
      renderChips();
      render();
      if (pending) pending();
    })
    .catch(function () { statusEl.innerHTML = ui('loadError'); });
})();
