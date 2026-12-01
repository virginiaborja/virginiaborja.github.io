/* Landing page: theme, EN/PT/ES switcher (shared settings with the résumé and portfolio)
   and the page count, which comes from the web developer portfolio's data. */
(function () {
  'use strict';

  var root = document.documentElement;
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var I18N = {
    pt: {
      title: 'Virginia Borja | IA e Engenharia de Software',
      description: 'Virginia Borja: mestrado em Ciência da Computação (IA) na Palm Beach Atlantic University, bacharelado em Ciência da Computação com minor em Negócios, IA e engenharia de software, capitã do time de tênis da NCAA. Disponível para vagas full-time a partir de julho de 2027.',
      themeDark: 'Mudar para o tema escuro', themeLight: 'Mudar para o tema claro',
      t: {
        'lang-label': 'Idioma', 'theme-title': 'Alternar tema claro/escuro', 'photo-alt': 'Foto de Virginia Borja',
        'avail': 'Disponível para vagas full-time a partir de julho de 2027',
        'headline-label': 'Resumo',
        'h1': 'Mestrado em Ciência da Computação (IA) @ PBA',
        'h2': 'Bacharelado em Ciência da Computação, Minor em Negócios',
        'h3': 'IA e Engenharia de Software',
        'h4': 'Capitã do time de tênis da NCAA',
        'lead': 'Estou cursando o mestrado em Ciência da Computação com foco em IA na Palm Beach Atlantic University, depois de me formar Summa Cum Laude em Ciência da Computação. Desenvolvo ferramentas de IA, aplicações full-stack e sites.',
        'cards-label': 'Explorar',
        'c1-t': 'Currículo', 'c1-p': 'Experiência, formação, habilidades e prêmios, em inglês, português e espanhol.',
        'c2-t': 'Portfólio de Desenvolvimento Web', 'c2-p': 'Mais de <span data-count="hero">300</span> páginas universitárias, resultados de SEO, sites para clientes e artigos publicados.',
        'c3-p': 'Código-fonte dos meus projetos: aplicações full-stack, dados, computação gráfica e sites de clientes.',
        'email-label': 'Enviar e-mail para viihborja@hotmail.com', 'pdf': 'Baixar currículo (PDF)'
      }
    },
    es: {
      title: 'Virginia Borja | IA e Ingeniería de Software',
      description: 'Virginia Borja: maestría en Ciencias de la Computación (IA) en Palm Beach Atlantic University, licenciatura en Ciencias de la Computación con minor en Negocios, IA e ingeniería de software, capitana del equipo de tenis de la NCAA. Disponible para puestos full-time desde julio de 2027.',
      themeDark: 'Cambiar al tema oscuro', themeLight: 'Cambiar al tema claro',
      t: {
        'lang-label': 'Idioma', 'theme-title': 'Cambiar tema claro/oscuro', 'photo-alt': 'Foto de Virginia Borja',
        'avail': 'Disponible para puestos full-time desde julio de 2027',
        'headline-label': 'Resumen',
        'h1': 'Maestría en Ciencias de la Computación (IA) @ PBA',
        'h2': 'Licenciatura en Ciencias de la Computación, Minor en Negocios',
        'h3': 'IA e Ingeniería de Software',
        'h4': 'Capitana del equipo de tenis de la NCAA',
        'lead': 'Estoy cursando una maestría en Ciencias de la Computación con enfoque en IA en Palm Beach Atlantic University, tras graduarme Summa Cum Laude en Ciencias de la Computación. Desarrollo herramientas de IA, aplicaciones full-stack y sitios web.',
        'cards-label': 'Explorar',
        'c1-t': 'Currículum', 'c1-p': 'Experiencia, formación, habilidades y premios, en inglés, portugués y español.',
        'c2-t': 'Portafolio de Desarrollo Web', 'c2-p': 'Más de <span data-count="hero">300</span> páginas universitarias, resultados de SEO, sitios para clientes y artículos publicados.',
        'c3-p': 'Código fuente de mis proyectos: aplicaciones full-stack, datos, gráficos y sitios de clientes.',
        'email-label': 'Enviar un correo a viihborja@hotmail.com', 'pdf': 'Descargar currículum (PDF)'
      }
    }
  };
  var EN = {
    title: document.title,
    description: (document.querySelector('meta[name="description"]') || {}).content || '',
    themeDark: 'Switch to dark theme', themeLight: 'Switch to light theme'
  };
  var LANG_ATTR = { en: 'en', pt: 'pt-BR', es: 'es' };
  var lang = root.getAttribute('data-lang') || 'en';
  if (lang !== 'en' && !I18N[lang]) lang = 'en';
  var hero = null;

  // English originals, captured once.
  var textEls = Array.prototype.slice.call(document.querySelectorAll('[data-i18n]'));
  textEls.forEach(function (el) { el._en = el.innerHTML; });
  var attrEls = Array.prototype.slice.call(document.querySelectorAll('[data-i18n-attr]'));
  attrEls.forEach(function (el) {
    el._enAttr = {};
    el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
      var p = pair.split(':'); el._enAttr[p[0]] = { key: p[1], val: el.getAttribute(p[0]) };
    });
  });

  /* ---------- Theme ---------- */
  var themeBtn = document.getElementById('themeToggle');
  function pack() { return lang === 'en' ? EN : I18N[lang]; }
  function setThemeLabel() {
    themeBtn.setAttribute('aria-label', root.getAttribute('data-theme') === 'dark' ? pack().themeLight : pack().themeDark);
  }
  themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    store('theme', next);
    setThemeLabel();
  });

  /* ---------- Counts (from the portfolio data) ---------- */
  function applyCounts() {
    if (hero === null) return;
    document.querySelectorAll('[data-count="hero"]').forEach(function (el) {
      el.textContent = hero.toLocaleString(LANG_ATTR[lang]);
    });
  }
  fetch('webdeveloper/data/pba-pages.json')
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) { hero = Math.floor(data.pages.length / 50) * 50; applyCounts(); })
    .catch(function () { /* keep the static number */ });

  /* ---------- External links open in a new tab ---------- */
  document.querySelectorAll('a[href^="http"]').forEach(function (a) {
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener noreferrer');
  });

  /* ---------- Language ---------- */
  var langSwitch = document.getElementById('langSwitch');
  function applyLang(next, remember) {
    lang = next === 'en' || I18N[next] ? next : 'en';
    var p = lang === 'en' ? null : I18N[lang];
    root.lang = LANG_ATTR[lang];
    root.setAttribute('data-lang', lang);
    document.title = p ? p.title : EN.title.replace(/&amp;/g, '&');
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', p ? p.description : EN.description);
    textEls.forEach(function (el) {
      var v = p ? p.t[el.getAttribute('data-i18n')] : el._en;
      el.innerHTML = v !== undefined ? v : el._en;
    });
    attrEls.forEach(function (el) {
      Object.keys(el._enAttr).forEach(function (attr) {
        var o = el._enAttr[attr];
        var v = p ? p.t[o.key] : o.val;
        el.setAttribute(attr, v !== undefined ? v : o.val);
      });
    });
    langSwitch.querySelectorAll('button').forEach(function (b) {
      var on = b.getAttribute('data-lang') === lang;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    setThemeLabel();
    applyCounts();
    if (remember) store('lang', lang);
    root.classList.remove('i18n-pending');
  }
  langSwitch.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-lang]');
    if (btn && btn.getAttribute('data-lang') !== lang) applyLang(btn.getAttribute('data-lang'), true);
  });
  applyLang(lang, false);
})();
