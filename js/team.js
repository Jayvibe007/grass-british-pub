/* Meet the team & leave a tip – independent, reusable module (vanilla JS, no dependencies).
 * Reads data/team.json (override with data-config on the script tag or #team[data-team-config]).
 * Renders staff cards into #team-root. Tip buttons open each person's OWN payment page in a new tab;
 * the site never holds or routes money. Placeholder/example links are rendered disabled.
 * Language: follows <html lang>, listens for the 'grass:lang' CustomEvent, and can be switched with
 * window.GrassTeam.setLang('pl'). Optional table-card QR uses window.GrassQR (js/qr.js) if present,
 * otherwise it lazy-loads js/qr.js from the same folder as this script. */
(function () {
  'use strict';
  var section = document.getElementById('team');
  var root = document.getElementById('team-root');
  if (!section || !root) return;
  var script = document.currentScript || document.querySelector('script[src*="team.js"]');
  var scriptSrc = script ? script.src : location.href;
  var configUrl = section.getAttribute('data-team-config') || (script && script.getAttribute('data-config')) || 'data/team.json';

  var T = {
    en: { tip: 'Tip', tipTeam: 'Tip the whole team', example: 'Example link, owner to configure',
      noLink: 'Tip link coming soon', suggested: 'Suggested', newTab: 'opens in a new tab',
      note: 'Tips go directly to the staff member through their own payment provider (for example Revolut, Stripe, SumUp or PayPal). This website never holds or routes money.',
      qrTitle: 'Table card QR', qrText: 'Scan to meet the team and leave a tip.', qrPrint: 'Print table card', photoOf: 'Photo of' },
    pl: { tip: 'Napiwek dla', tipTeam: 'Napiwek dla całego zespołu', example: 'Przykładowy link, do ustawienia przez właściciela',
      noLink: 'Link do napiwku wkrótce', suggested: 'Sugerowane', newTab: 'otwiera się w nowej karcie',
      note: 'Napiwki trafiają bezpośrednio do pracownika przez jego własnego dostawcę płatności (np. Revolut, Stripe, SumUp lub PayPal). Ta strona nigdy nie przechowuje ani nie przekazuje pieniędzy.',
      qrTitle: 'Kod QR na stolik', qrText: 'Zeskanuj, aby poznać zespół i zostawić napiwek.', qrPrint: 'Drukuj kartę na stolik', photoOf: 'Zdjęcie:' }
  };

  var cfg = null;
  var lang = document.documentElement.lang === 'pl' ? 'pl' : 'en';

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function loc(v) { if (v == null) return ''; if (typeof v === 'string') return v; return v[lang] || v.en || ''; }
  function safeHttps(url) {
    if (typeof url !== 'string' || !url.trim()) return '';
    try { var u = new URL(url.trim(), location.href); return u.protocol === 'https:' ? u.href : ''; } catch (e) { return ''; }
  }
  function isExample(url, flag) {
    if (flag === true) return true;
    return /(^|[\/.\-_])example([\/.\-_?#]|$)/i.test(url) || /example\.(com|org|net)/i.test(url) || /your-?(name|link|page)/i.test(url);
  }
  function initials(name) {
    var clean = String(name || '').replace(/\(.*?\)/g, '').trim();
    var parts = clean.split(/\s+/).filter(Boolean);
    var s = parts.slice(0, 2).map(function (p) { return p.charAt(0).toUpperCase(); }).join('');
    return s || '★';
  }

  function avatar(person) {
    var wrap = el('div', 'gt-photo');
    if (person.photo) {
      var img = document.createElement('img');
      img.src = person.photo; img.alt = T[lang].photoOf + ' ' + person.name;
      img.loading = 'lazy'; img.decoding = 'async'; img.width = 400; img.height = 400;
      img.addEventListener('error', function () { wrap.textContent = ''; wrap.appendChild(initialsEl(person)); });
      wrap.appendChild(img);
    } else {
      wrap.appendChild(initialsEl(person));
    }
    return wrap;
  }
  function initialsEl(person) {
    var s = el('span', 'gt-initials', initials(person.name));
    s.setAttribute('aria-hidden', 'true');
    return s;
  }

  function tipControl(name, link, exampleFlag, label) {
    var t = T[lang];
    var href = safeHttps(link);
    var box = el('div', 'gt-tip');
    if (href && !isExample(link, exampleFlag)) {
      var a = el('a', 'gt-btn', label);
      a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', label + ' (' + t.newTab + ')');
      box.appendChild(a);
    } else {
      var b = el('button', 'gt-btn gt-btn-disabled', label);
      b.type = 'button'; b.disabled = true; b.setAttribute('aria-disabled', 'true');
      box.appendChild(b);
      box.appendChild(el('span', 'gt-example', !link ? t.noLink : t.example));
    }
    return box;
  }

  function card(person) {
    var t = T[lang];
    var c = el('article', 'gt-card');
    c.appendChild(avatar(person));
    var body = el('div', 'gt-body');
    body.appendChild(el('h3', 'gt-name', person.name));
    var role = loc(person.role);
    if (role) body.appendChild(el('p', 'gt-role', role));
    var amounts = Array.isArray(person.suggestedAmounts) ? person.suggestedAmounts.filter(Boolean) : [];
    if (amounts.length) body.appendChild(el('p', 'gt-amounts', t.suggested + ': ' + amounts.join(' · ')));
    body.appendChild(tipControl(person.name, person.tipLink, person.example, t.tip + ' ' + person.name));
    c.appendChild(body);
    return c;
  }

  function render() {
    if (!cfg) return;
    var t = T[lang];
    if (cfg.enabled === false) { section.hidden = true; return; }
    section.hidden = false;
    var eyebrow = section.querySelector('[data-team-eyebrow]');
    var title = section.querySelector('[data-team-title]');
    var intro = section.querySelector('[data-team-intro]');
    if (eyebrow && cfg.eyebrow) { eyebrow.textContent = loc(cfg.eyebrow); }
    if (title && cfg.title) title.textContent = loc(cfg.title);
    if (intro) intro.textContent = loc(cfg.intro);
    root.textContent = '';
    if (!document.getElementById('tip')) { var anchor = el('span', 'gt-anchor'); anchor.id = 'tip'; root.appendChild(anchor); }
    var grid = el('div', 'gt-grid');
    (Array.isArray(cfg.staff) ? cfg.staff : []).forEach(function (p) { if (p && p.name) grid.appendChild(card(p)); });
    root.appendChild(grid);
    if (cfg.teamTipLink) {
      var team = el('div', 'gt-team-tip');
      team.appendChild(tipControl('', cfg.teamTipLink, cfg.teamTipExample, t.tipTeam));
      root.appendChild(team);
    }
    root.appendChild(el('p', 'gt-note', t.note));
    if (cfg.showTableCardQR) renderQR();
  }

  /* ---------- optional printable table-card QR ---------- */
  var qrLoading = null;
  function loadQR() {
    if (window.GrassQR) return Promise.resolve();
    if (!qrLoading) qrLoading = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = scriptSrc.replace(/[^\/?#]*(\?.*)?$/, 'qr.js$1');
      s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
    return qrLoading;
  }
  function teamUrl() {
    var u = new URL(location.href);
    u.hash = 'team'; u.search = '';
    return u.href;
  }
  function renderQR() {
    var t = T[lang];
    var old = root.querySelector('.gt-qr');
    var fig = old || el('div', 'gt-qr');
    fig.textContent = '';
    loadQR().then(function () {
      var qr = window.GrassQR.encode(teamUrl(), 'M');
      var quiet = 4, n = qr.size + quiet * 2;
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + n + ' ' + n + '" shape-rendering="crispEdges" role="img" aria-label="' + t.qrTitle + '"><rect width="' + n + '" height="' + n + '" fill="#fff"/><path fill="#0b1f14" d="';
      for (var y = 0; y < qr.size; y++) for (var x = 0; x < qr.size; x++) if (qr.modules[y][x]) svg += 'M' + (x + quiet) + ' ' + (y + quiet) + 'h1v1h-1z';
      svg += '"/></svg>';
      var box = el('div', 'gt-qr-box');
      box.innerHTML = svg;
      var txt = el('div', 'gt-qr-text');
      txt.appendChild(el('p', 'gt-qr-title', t.qrTitle));
      if (cfg.venueName) txt.appendChild(el('p', 'gt-qr-venue', cfg.venueName));
      txt.appendChild(el('p', 'gt-qr-desc', t.qrText));
      txt.appendChild(el('p', 'gt-qr-url', teamUrl().replace(/^https?:\/\//, '')));
      var btn = el('button', 'gt-print', t.qrPrint); btn.type = 'button';
      btn.addEventListener('click', function () {
        document.documentElement.classList.add('gt-printing');
        var done = function () { document.documentElement.classList.remove('gt-printing'); window.removeEventListener('afterprint', done); };
        window.addEventListener('afterprint', done);
        window.print();
        setTimeout(done, 1000);
      });
      txt.appendChild(btn);
      fig.appendChild(box); fig.appendChild(txt);
      if (!old) root.appendChild(fig);
    }).catch(function () { if (old) old.remove(); });
  }

  function setLang(l) { lang = l === 'pl' ? 'pl' : 'en'; render(); }
  document.addEventListener('grass:lang', function (e) { setLang(e.detail); });
  if (window.MutationObserver) {
    new MutationObserver(function () {
      var l = document.documentElement.lang === 'pl' ? 'pl' : 'en';
      if (l !== lang) setLang(l);
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  window.GrassTeam = { setLang: setLang, refresh: render };

  fetch(configUrl, { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (d) { cfg = d || {}; lang = document.documentElement.lang === 'pl' ? 'pl' : 'en'; render(); })
    .catch(function () { section.hidden = true; });
})();
