/* Grass British Pub – automatic seasonal / holiday theming (dates in Europe/Warsaw)
 * Config: data/themes.json. Preview: ?theme=xmas (aliases) or ?theme=winter,christmas ; ?theme=none disables.
 * Effects are decorative only: pointer-events none, paused when the tab is hidden, disabled for prefers-reduced-motion.
 */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ALIASES = { xmas: 'christmas', christmas: 'christmas', ny: 'newyear', nye: 'newyear', newyear: 'newyear',
    sylwester: 'newyear', stpatrick: 'stpatricks', patricks: 'stpatricks', wielkanoc: 'easter',
    valentine: 'valentine', valentines: 'valentine', burns: 'burns', independence: 'independence',
    niepodleglosc: 'independence', halloween: 'halloween', winter: 'winter', snow: 'winter', easter: 'easter',
    stpatricks: 'stpatricks' };
  var BANNER_PRIORITY = ['christmas', 'newyear', 'easter', 'stpatricks', 'valentine', 'halloween', 'independence', 'burns'];

  var T = {
    en: { close: 'Close holiday message', preview: 'Theme preview' },
    pl: { close: 'Zamknij świąteczną wiadomość', preview: 'Podgląd motywu' }
  };
  var lang = document.documentElement.lang === 'pl' ? 'pl' : 'en';
  var active = [];
  var banner = null;
  var snow = null;

  function loc(v) { return v && typeof v === 'object' ? (v[lang] || v.en || '') : (v || ''); }

  /* ---------- dates ---------- */
  function warsawToday() {
    var p = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return { y: +p.year, m: +p.month, d: +p.day };
  }
  function md(t) { return t.m * 100 + t.d; }
  function inRange(cur, from, to) {
    var f = +from.replace('-', ''), t = +to.replace('-', '');
    if (f <= t) return cur >= f && cur <= t;
    return cur >= f || cur <= t; // crosses New Year
  }
  function easterSunday(y) { // Anonymous Gregorian algorithm
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4,
      f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30,
      i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return Date.UTC(y, month - 1, day);
  }
  function isActive(theme, today) {
    if (theme.easter) {
      var cur = Date.UTC(today.y, today.m - 1, today.d), day = 86400000;
      // Easter can fall in the previous/next year window only around year boundaries? No: always Mar/Apr. Check this year.
      var e = easterSunday(today.y);
      var from = e + (theme.easterFrom == null ? -2 : theme.easterFrom) * day;
      var to = e + (theme.easterTo == null ? 1 : theme.easterTo) * day;
      return cur >= from && cur <= to;
    }
    if (!theme.from || !theme.to) return false;
    var to = theme.to;
    if (to === '02-28' && ((today.y % 4 === 0 && today.y % 100 !== 0) || today.y % 400 === 0)) to = '02-29';
    return inRange(md(today), theme.from, to);
  }

  /* ---------- effects ---------- */
  function startSnow() {
    if (reduceMotion || snow) return;
    var c = document.createElement('canvas');
    c.className = 'season-snow';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var ctx = c.getContext('2d');
    var flakes = [], w = 0, h = 0, raf = null, last = 0;
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      c.width = w * dpr; c.height = h * dpr; c.style.width = w + 'px'; c.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make(n) {
      flakes = [];
      for (var i = 0; i < n; i++) flakes.push({ x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2.2,
        s: 14 + Math.random() * 26, drift: Math.random() * Math.PI * 2, o: .35 + Math.random() * .45 });
    }
    function frame(ts) {
      raf = null;
      var dt = Math.min((ts - last) / 1000 || 0, 0.05); last = ts;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#fff';
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.s * dt; f.drift += dt * .8; f.x += Math.sin(f.drift) * 8 * dt;
        if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
        ctx.globalAlpha = f.o;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (!document.hidden) raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    resize();
    make(w < 700 ? 26 : 48);
    window.addEventListener('resize', function () { resize(); });
    document.addEventListener('visibilitychange', start);
    snow = c;
    start();
  }

  function addGarland() {
    var header = document.getElementById('site-header');
    if (!header || header.querySelector('.season-garland')) return;
    var g = document.createElement('div');
    g.className = 'season-garland';
    g.setAttribute('aria-hidden', 'true');
    var bulbs = '';
    for (var i = 0; i < 24; i++) {
      var x = 20 + i * 50;
      var y = 14 + (i % 2 ? 5 : 0);
      bulbs += '<line x1="' + x + '" y1="' + (y - 6) + '" x2="' + x + '" y2="' + y + '" stroke="#c9a24d" stroke-width="1"/>' +
        '<circle class="season-bulb b' + (i % 3) + '" cx="' + x + '" cy="' + (y + 4) + '" r="3.6"/>';
    }
    var holly = '<g class="season-holly"><ellipse cx="0" cy="0" rx="9" ry="4.5" transform="rotate(-30)" fill="#1f6b3a"/><ellipse cx="0" cy="0" rx="9" ry="4.5" transform="rotate(30) translate(6 0)" fill="#2a8249"/><circle cx="3" cy="4" r="2.2" fill="#b3262e"/><circle cx="7" cy="5" r="2.2" fill="#c4313a"/><circle cx="5" cy="8" r="2.2" fill="#b3262e"/></g>';
    g.innerHTML = '<svg viewBox="0 0 1200 30" preserveAspectRatio="none" focusable="false">' +
      '<path d="M0 6 Q 300 26 600 10 T 1200 6" fill="none" stroke="#1d5a34" stroke-width="3"/>' + bulbs + '</svg>' +
      '<svg class="season-holly-l" viewBox="-12 -8 30 22" focusable="false">' + holly + '</svg>' +
      '<svg class="season-holly-r" viewBox="-12 -8 30 22" focusable="false">' + holly + '</svg>';
    header.appendChild(g);
  }

  function addStripe(cls) {
    var header = document.getElementById('site-header');
    if (!header || header.querySelector('.' + cls)) return;
    var s = document.createElement('div');
    s.className = 'season-stripe ' + cls;
    s.setAttribute('aria-hidden', 'true');
    header.appendChild(s);
  }

  /* ---------- banner ---------- */
  function buildBanner(theme, preview) {
    var b = theme.banner;
    if (!b) return;
    var key = 'grass-season-dismissed-' + theme.id;
    if (!preview) { try { if (sessionStorage.getItem(key)) return; } catch (e) {} }
    banner = document.createElement('aside');
    banner.className = 'season-banner season-' + theme.id;
    banner.setAttribute('role', 'note');
    var icon = document.createElement('span');
    icon.className = 'season-banner-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = { christmas: '✦', newyear: '✦', valentine: '♥', stpatricks: '☘', halloween: '✦', independence: '✦', easter: '✦', burns: '✦' }[theme.id] || '✦';
    var body = document.createElement('div');
    body.className = 'season-banner-body';
    var title = document.createElement('strong');
    title.className = 'season-banner-title';
    var text = document.createElement('span');
    text.className = 'season-banner-text';
    body.appendChild(title); body.appendChild(text);
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'season-banner-close';
    close.innerHTML = '&times;';
    close.addEventListener('click', function () {
      banner.remove(); banner = null;
      document.documentElement.classList.remove('has-season-banner');
      try { sessionStorage.setItem(key, '1'); } catch (e) {}
    });
    banner.appendChild(icon); banner.appendChild(body); banner.appendChild(close);
    banner._theme = theme;
    document.body.appendChild(banner);
    document.documentElement.classList.add('has-season-banner');
    updateBannerText();
  }
  function updateBannerText() {
    if (!banner) return;
    var b = banner._theme.banner;
    banner.querySelector('.season-banner-title').textContent = loc(b.title);
    banner.querySelector('.season-banner-text').textContent = loc(b.text);
    banner.querySelector('.season-banner-close').setAttribute('aria-label', T[lang].close);
  }

  /* ---------- apply ---------- */
  function apply(themes, preview) {
    active = themes;
    var root = document.documentElement;
    var effects = {};
    themes.forEach(function (t) {
      root.classList.add('theme-' + t.id);
      (t.effects || []).forEach(function (e) { effects[e] = t; });
    });
    if (effects.snow) startSnow();
    if (effects.garland) addGarland();
    ['fireworks', 'tartan', 'hearts', 'shamrocks', 'easter', 'halloween', 'flag'].forEach(function (e) {
      if (effects[e]) addStripe('season-stripe-' + e);
    });
    var withBanner = BANNER_PRIORITY.map(function (id) { return themes.filter(function (t) { return t.id === id && t.banner; })[0]; })
      .filter(Boolean)[0];
    if (withBanner) buildBanner(withBanner, preview);
    if (preview) {
      var tag = document.createElement('div');
      tag.className = 'season-preview-tag';
      tag.textContent = T[lang].preview + ': ' + (themes.map(function (t) { return t.id; }).join(', ') || 'none');
      document.body.appendChild(tag);
    }
    root.setAttribute('data-themes', themes.map(function (t) { return t.id; }).join(' '));
  }

  document.addEventListener('grass:lang', function (e) {
    lang = e.detail === 'pl' ? 'pl' : 'en';
    updateBannerText();
    var tag = document.querySelector('.season-preview-tag');
    if (tag) tag.textContent = T[lang].preview + ': ' + (active.map(function (t) { return t.id; }).join(' ') || 'none');
  });

  fetch('data/themes.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (cfg) {
      if (!cfg || cfg.enabled === false || !Array.isArray(cfg.themes)) return;
      var param = new URLSearchParams(location.search).get('theme');
      if (param !== null) {
        var ids = param.split(',').map(function (s) { return ALIASES[s.trim().toLowerCase()] || s.trim().toLowerCase(); });
        var chosen = cfg.themes.filter(function (t) { return ids.indexOf(t.id) !== -1; });
        apply(chosen, true);
        return;
      }
      var today = warsawToday();
      apply(cfg.themes.filter(function (t) { return isActive(t, today); }), false);
    })
    .catch(function () { /* no theme if the config can't be loaded */ });
})();
