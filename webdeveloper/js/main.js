/* Virginia Borja portfolio: progressive enhancement only. The page reads fully without JS. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Theme ---------- */
  var themeBtn = document.getElementById('themeToggle');
  function setThemeLabel() {
    var dark = root.getAttribute('data-theme') === 'dark';
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  }
  if (themeBtn) {
    setThemeLabel();
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      setThemeLabel();
    });
  }

  /* ---------- Header: scrolled state ---------- */
  var header = document.getElementById('siteHeader');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.getElementById('menuBtn');
  var nav = document.getElementById('siteNav');
  function closeMenu() {
    nav.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
  }
  menuBtn.addEventListener('click', function () {
    var open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { closeMenu(); menuBtn.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !nav.contains(e.target) && !menuBtn.contains(e.target)) closeMenu();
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
      li.title = name.textContent + ': ' + b + unit + ' before, ' + a + unit + ' after' + (delta ? ' (' + delta + ')' : '');
      if (!reduceMotion) {
        var range = track.querySelector('.db-range');
        var dotA = track.querySelector('.db-dot.is-after');
        range.style.width = '0%';
        dotA.style.left = pb + '%';
        li.dataset.pa = pa; li.dataset.w = pa - pb;
      }
    });
  });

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
  if (!listEl) return;

  var PAGE_SIZE = window.matchMedia('(max-width: 860px)').matches ? 20 : 40;
  var state = { filter: 'all', query: '', limit: PAGE_SIZE };
  var data = null;
  var labels = {};
  var GROUPS = { programs: ['bs', 'ba', 'minor'] };
  var pending = null;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function highlight(text, q) {
    if (!q) return esc(text);
    var n = norm(text), i = n.indexOf(q);
    if (i < 0) return esc(text);
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
  }

  function matches(p) {
    if (state.filter !== 'all') {
      var set = GROUPS[state.filter] || [state.filter];
      if (set.indexOf(p.c) < 0) return false;
    }
    if (!state.query) return true;
    return p._s.indexOf(state.query) >= 0;
  }

  function render() {
    var rows = data.pages.filter(matches);
    var shown = rows.slice(0, state.limit);
    var html = shown.map(function (p) {
      var meta = labels[p.c] + (p.g ? ' · ' + p.g : '');
      var title = highlight(p.t, state.query);
      var main = p.u
        ? '<a class="page-title" href="' + esc(p.u) + '">' + title + '</a>'
        : '<span class="page-title">' + title + '</span>';
      var detail = p.d ? '<span class="page-note">' + esc(p.d) + '</span>' : '';
      var note = p.n ? '<span class="page-note">' + esc(p.n) + '</span>' : '';
      var action = p.u
        ? '<a class="page-action" href="' + esc(p.u) + '" aria-label="Open ' + esc(p.t) + ' on pba.edu" tabindex="-1"><svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></a>'
        : (p.n && p.n.indexOf('Internal') === 0
            ? '<span class="badge"><span class="sr-only">Status: </span>Internal portal</span>'
            : '<span class="badge"><span class="sr-only">Status: </span>Not public</span>');
      return '<li class="page-item"><div class="page-main">' + main + '<span class="page-meta">' + esc(meta) + '</span>' + detail + note + '</div>' + action + '</li>';
    }).join('');
    listEl.innerHTML = html || '<li class="empty">No pages match “' + esc(searchEl.value) + '”.</li>';
    var pressed = chipsEl.querySelector('[aria-pressed="true"]');
    var label = pressed ? pressed.getAttribute('data-label') : '';
    statusEl.textContent = 'Showing ' + shown.length + ' of ' + rows.length + ' pages' + (state.filter === 'all' ? '' : ' in ' + label) + (state.query ? ' matching “' + searchEl.value.trim() + '”' : '') + '.';
    moreBtn.hidden = rows.length <= state.limit;
    if (!moreBtn.hidden) moreBtn.textContent = 'Show ' + Math.min(PAGE_SIZE, rows.length - state.limit) + ' more';
  }

  function setFilter(id) {
    state.filter = id; state.limit = PAGE_SIZE;
    chipsEl.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-id') === id)); });
    render();
  }

  function buildChips() {
    var programs = data.collections.filter(function (c) { return GROUPS.programs.indexOf(c.id) >= 0; })
      .reduce(function (n, c) { return n + c.count; }, 0);
    var chips = [{ id: 'all', label: 'All', count: data.total }, { id: 'programs', label: 'Academic programs', count: programs }];
    data.collections.forEach(function (c) { chips.push({ id: c.id, label: c.label, count: c.count }); });
    chipsEl.innerHTML = chips.map(function (c) {
      return '<button class="chip" type="button" data-id="' + c.id + '" data-label="' + esc(c.label) + '" aria-pressed="' + (c.id === 'all') + '">' + esc(c.label) + ' <span>' + c.count + '</span></button>';
    }).join('');
    chipsEl.addEventListener('click', function (e) {
      var chip = e.target.closest('.chip');
      if (chip) setFilter(chip.getAttribute('data-id'));
    });
  }

  var t;
  searchEl.addEventListener('input', function () {
    clearTimeout(t);
    t = setTimeout(function () { state.query = norm(searchEl.value.trim()); state.limit = PAGE_SIZE; render(); }, 120);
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
  fetch('data/pba-pages.json')
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (json) {
      data = json;
      data.collections.forEach(function (c) { labels[c.id] = c.label; });
      data.pages.forEach(function (p) { p._s = norm(p.t + ' ' + labels[p.c] + ' ' + (p.g || '')); });
      buildChips();
      render();
      if (pending) pending();
    })
    .catch(function () {
      statusEl.innerHTML = 'The page list could not be loaded. It is also available as <a href="data/pba-pages.json">JSON</a>.';
    });
})();
