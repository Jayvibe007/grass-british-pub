/* Tip the team on shift – independent, reusable module (vanilla JS, no dependencies).
 * Anonymous "on shift tonight" tipping: shift-station slots (Main Bar, Floor & Tables, Shift Pool),
 * no staff names or photos needed. Reads data/team.json (override with data-config on the script tag
 * or #team[data-team-config]). Renders slot cards into #team-root.
 * Tip buttons open the configured payment page in a new tab; the site never holds or routes money.
 * Placeholder/example, empty and non-https links are rendered disabled.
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
    en: { tip: 'Tip', example: 'Example link — owner to set',
      noLink: 'Tip link coming soon', suggested: 'Suggested', newTab: 'opens in a new tab',
      note: 'Tips go straight to the payment link configured for each station, through that payment provider (for example Revolut, Stripe, SumUp or PayPal). This website never holds or routes money.',
      qrTitle: 'Table card QR', qrText: 'Scan to tip the team on shift.', qrPrint: 'Print table card' },
    pl: { tip: 'Napiwek:', example: 'Link przykładowy — do ustawienia',
      noLink: 'Link do napiwku wkrótce', suggested: 'Sugerowane', newTab: 'otwiera się w nowej karcie',
      note: 'Napiwki trafiają bezpośrednio na link płatności ustawiony dla danego stanowiska, przez tego dostawcę płatności (np. Revolut, Stripe, SumUp lub PayPal). Ta strona nigdy nie przechowuje ani nie przekazuje pieniędzy.',
      qrTitle: 'Kod QR na stolik', qrText: 'Zeskanuj, aby zostawić napiwek dla zmiany.', qrPrint: 'Drukuj kartę na stolik' }
  };

  /* Minimal line icons (original, no external assets). */
  var ICONS = {
    pint: '<path d="M7 4h10l-1.2 16.2a1.5 1.5 0 0 1-1.5 1.3H9.7a1.5 1.5 0 0 1-1.5-1.3L7 4z"/><path d="M7.4 9.5h9.2"/><path d="M9.6 12.5v6M12 12.5v6M14.4 12.5v6"/>',
    tray: '<path d="M3 16h18"/><path d="M5 16a7 7 0 0 1 14 0"/><path d="M12 9V7.5"/><path d="M4 19h16"/>',
    team: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="16.5" cy="9.5" r="2.4"/><path d="M15 14.4a4.6 4.6 0 0 1 5.5 4.6"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.9l-5.3 2.8 1.1-5.9L3.5 9.7l5.9-.8L12 3.5z"/>'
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

  function iconBadge(slot, index) {
    var wrap = el('div', 'gt-icon');
    wrap.setAttribute('aria-hidden', 'true');
    var name = slot.icon && ICONS[slot.icon] ? slot.icon : '';
    if (name) {
      wrap.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" focusable="false">' + ICONS[name] + '</svg>';
    } else {
      wrap.appendChild(el('span', 'gt-num', String(index + 1)));
    }
    return wrap;
  }

  function tipControl(link, exampleFlag, label) {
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

  /* Slots (new format). Older configs with "staff" are mapped so nothing breaks. */
  function slots() {
    var list = Array.isArray(cfg.slots) ? cfg.slots : null;
    if (!list && Array.isArray(cfg.staff)) {
      list = cfg.staff.map(function (p, i) {
        return { id: p.id || ('slot-' + (i + 1)), icon: p.icon || '', label: p.label || p.name, sublabel: p.sublabel || p.role,
          tipLink: p.tipLink, suggestedAmounts: p.suggestedAmounts, example: p.example, active: p.active };
      });
    }
    return (list || []).filter(function (s) { return s && s.active !== false && (loc(s.label) || s.name); });
  }

  function card(slot, index) {
    var t = T[lang];
    var label = loc(slot.label) || slot.name || '';
    var c = el('article', 'gt-card');
    if (slot.id) c.setAttribute('data-slot', String(slot.id));
    c.appendChild(iconBadge(slot, index));
    var body = el('div', 'gt-body');
    body.appendChild(el('h3', 'gt-name', label));
    var sub = loc(slot.sublabel);
    if (sub) body.appendChild(el('p', 'gt-sub', sub));
    var amounts = Array.isArray(slot.suggestedAmounts) ? slot.suggestedAmounts.filter(Boolean) : [];
    if (amounts.length) body.appendChild(el('p', 'gt-amounts', t.suggested + ': ' + amounts.join(' · ')));
    body.appendChild(tipControl(slot.tipLink, slot.example, t.tip + ' ' + label));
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
    if (eyebrow && cfg.eyebrow) eyebrow.textContent = loc(cfg.eyebrow);
    if (title && cfg.title) title.textContent = loc(cfg.title);
    if (intro && cfg.intro) intro.textContent = loc(cfg.intro);
    root.textContent = '';
    if (!document.getElementById('tip')) { var anchor = el('span', 'gt-anchor'); anchor.id = 'tip'; root.appendChild(anchor); }
    var grid = el('div', 'gt-grid');
    slots().forEach(function (s, i) { grid.appendChild(card(s, i)); });
    root.appendChild(grid);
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
  function tipUrl() {
    var u = new URL(location.href);
    var target = typeof cfg.qrTarget === 'string' && /^#[\w-]+$/.test(cfg.qrTarget) ? cfg.qrTarget : '#tip';
    u.hash = target; u.search = '';
    return u.href;
  }
  function renderQR() {
    var t = T[lang];
    var old = root.querySelector('.gt-qr');
    var fig = old || el('div', 'gt-qr');
    fig.textContent = '';
    loadQR().then(function () {
      var qr = window.GrassQR.encode(tipUrl(), 'M');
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
      txt.appendChild(el('p', 'gt-qr-url', tipUrl().replace(/^https?:\/\//, '')));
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
