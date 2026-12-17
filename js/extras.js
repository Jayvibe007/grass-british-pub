/* Grass British Pub – guest extras: Guest Wi-Fi card (with QR), Lechia fixtures, Predict the score,
 * Song of the night link, and lazy-loading of the Keepy-uppy game. Vanilla JS, EN/PL. */
(function () {
  'use strict';

  var lang = document.documentElement.lang === 'pl' ? 'pl' : 'en';
  var TZ = 'Europe/Warsaw';
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function locale() { return lang === 'pl' ? 'pl-PL' : 'en-GB'; }
  function getJSON(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }); }
  function lsGet(k, fb) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? fb : v; } catch (e) { return fb; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var FINISHED = { FT: 1, AET: 1, PEN: 1, AWD: 1, WO: 1 };

  var fixturesPromise = null;
  function fixtures() { if (!fixturesPromise) fixturesPromise = getJSON('data/fixtures.json'); return fixturesPromise; }

  /* ======================= Guest Wi-Fi ======================= */
  var wifi = { cfg: null };
  var WT = {
    en: { copy: 'Copy', copied: 'Copied!', copyFail: 'Copy failed — please write it down.', ssidCopied: 'Network name copied', passCopied: 'Password copied',
      ask: 'Ask the bar for the Wi-Fi password.', scan: 'Scan to join', qrLabel: 'QR code to join the guest Wi-Fi' },
    pl: { copy: 'Kopiuj', copied: 'Skopiowano!', copyFail: 'Nie udało się skopiować — przepisz dane.', ssidCopied: 'Skopiowano nazwę sieci', passCopied: 'Skopiowano hasło',
      ask: 'Zapytaj obsługę baru o hasło do Wi-Fi.', scan: 'Zeskanuj, aby się połączyć', qrLabel: 'Kod QR do połączenia z Wi-Fi dla gości' }
  };
  var qrLoaded = null;
  function loadQR() {
    if (window.GrassQR) return Promise.resolve();
    if (!qrLoaded) qrLoaded = new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = 'js/qr.js?v=20261217h'; s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
    return qrLoaded;
  }
  function wifiEscape(v) { return String(v).replace(/([\\;,:"])/g, '\\$1'); }
  function wifiPayload(c) {
    var sec = String(c.security || 'WPA').toUpperCase();
    if (sec === 'NOPASS' || sec === 'OPEN' || !c.password) return 'WIFI:T:nopass;S:' + wifiEscape(c.ssid) + ';' + (c.hidden ? 'H:true;' : '') + ';';
    if (sec !== 'WEP') sec = 'WPA';
    return 'WIFI:T:' + sec + ';S:' + wifiEscape(c.ssid) + ';P:' + wifiEscape(c.password) + ';' + (c.hidden ? 'H:true;' : '') + ';';
  }
  function legacyCopy(text) {
    return new Promise(function (res, rej) {
      var active = document.activeElement;
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.contentEditable = 'true'; // iOS Safari only selects editable fields
      ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;padding:0;border:0;opacity:0;font-size:16px;';
      document.body.appendChild(ta);
      var ok = false;
      try {
        if (/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
          var range = document.createRange();
          range.selectNodeContents(ta);
          var sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          ta.setSelectionRange(0, text.length);
        } else {
          ta.select();
          ta.setSelectionRange(0, text.length);
        }
        ok = document.execCommand('copy');
      } catch (e) { ok = false; }
      document.body.removeChild(ta);
      try { if (active && active.focus) active.focus({ preventScroll: true }); } catch (e) {}
      ok ? res() : rej(new Error('copy failed'));
    });
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      // Safari/iOS can reject writeText (NotAllowedError); fall back to the legacy method.
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }
  function renderWifi() {
    var card = document.getElementById('wifi-card');
    if (!card || !wifi.cfg) return;
    var c = wifi.cfg, t = WT[lang];
    var showPass = c.mode === 'show' && !!c.password;
    document.getElementById('wifi-ssid').textContent = c.ssid || '—';
    var passRow = document.getElementById('wifi-pass-row');
    passRow.hidden = !showPass;
    document.getElementById('wifi-pass').textContent = showPass ? c.password : '';
    var ask = document.getElementById('wifi-ask');
    ask.hidden = showPass;
    ask.textContent = t.ask;
    document.getElementById('wifi-placeholder').hidden = !c.placeholder;
    card.querySelectorAll('.copy-btn').forEach(function (b) { if (!b.dataset.busy) b.textContent = t.copy; });
    var fig = document.getElementById('wifi-qr');
    if (showPass || (c.mode === 'show' && /nopass|open/i.test(c.security || ''))) {
      loadQR().then(function () {
        var qr;
        try { qr = window.GrassQR.encode(wifiPayload(c), 'M'); } catch (e) { fig.hidden = true; return; }
        var quiet = 4, n = qr.size + quiet * 2;
        var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + n + ' ' + n + '" shape-rendering="crispEdges" role="img" aria-label="' + t.qrLabel + '"><rect width="' + n + '" height="' + n + '" fill="#fff"/><path fill="#0b1f14" d="';
        for (var y = 0; y < qr.size; y++) for (var x = 0; x < qr.size; x++) if (qr.modules[y][x]) svg += 'M' + (x + quiet) + ' ' + (y + quiet) + 'h1v1h-1z';
        svg += '"/></svg>';
        document.getElementById('wifi-qr-box').innerHTML = svg;
        fig.querySelector('figcaption').textContent = t.scan;
        fig.hidden = false;
      }).catch(function () { fig.hidden = true; });
    } else {
      fig.hidden = true;
    }
  }
  (function initWifi() {
    var card = document.getElementById('wifi-card');
    if (!card) return;
    card.querySelectorAll('.copy-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var c = wifi.cfg || {};
        var which = b.getAttribute('data-copy');
        var text = which === 'ssid' ? c.ssid : c.password;
        var t = WT[lang], status = document.getElementById('wifi-status');
        if (!text) return;
        copyText(text).then(function () {
          b.dataset.busy = '1'; b.textContent = t.copied; b.classList.add('is-copied');
          status.textContent = which === 'ssid' ? t.ssidCopied : t.passCopied;
          setTimeout(function () { delete b.dataset.busy; b.textContent = WT[lang].copy; b.classList.remove('is-copied'); }, 1800);
        }, function () { status.textContent = t.copyFail; });
      });
    });
    getJSON('data/wifi.json').then(function (c) { wifi.cfg = c || {}; renderWifi(); }, function () {
      wifi.cfg = { mode: 'ask', ssid: 'GRASS-GUEST', placeholder: true }; renderWifi();
    });
  })();

  /* ======================= Lechia fixtures ======================= */
  var LT = {
    en: { next: 'Upcoming', last: 'Latest result', none: 'No upcoming Lechia matches listed right now.', fail: 'Fixtures unavailable right now. See', site: 'lechia.pl', round: 'Matchday', vs: 'v', postponed: 'Postponed' },
    pl: { next: 'Nadchodzące', last: 'Ostatni wynik', none: 'Brak nadchodzących meczów Lechii na liście.', fail: 'Terminarz jest teraz niedostępny. Zobacz', site: 'lechia.pl', round: 'Kolejka', vs: '–', postponed: 'Przełożony' }
  };
  var lechiaData = null, lechiaFailed = false;
  function renderLechia() {
    var box = document.getElementById('lechia-list');
    if (!box) return;
    var t = LT[lang];
    if (!lechiaData) {
      if (!lechiaFailed) return;
      box.textContent = '';
      var p = el('p', 'fx-state', t.fail + ' ');
      var a = el('a', null, t.site); a.href = 'https://lechia.pl/'; a.target = '_blank'; a.rel = 'noopener';
      p.appendChild(a); box.appendChild(p);
      return;
    }
    box.textContent = '';
    var now = Date.now(), cutoff = now - 3 * 3600 * 1000;
    var list = lechiaData.slice().sort(function (x, y) { return x.ts < y.ts ? -1 : 1; });
    var upcoming = list.filter(function (m) { return !FINISHED[m.status] && Date.parse(m.ts) > cutoff; }).slice(0, 4);
    var last = list.filter(function (m) { return FINISHED[m.status]; }).pop();
    function item(m, fin) {
      var d = new Date(m.ts);
      var li = el('li', 'lechia-match' + (fin ? ' is-result' : ''));
      var when = el('time', 'lechia-when');
      when.setAttribute('datetime', m.ts);
      var day = d.toLocaleDateString(locale(), { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' });
      var time = d.toLocaleTimeString(locale(), { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
      when.textContent = fin ? day : day + ' · ' + time;
      li.appendChild(when);
      var teams = el('p', 'lechia-teams');
      var h = el('span', /lechia/i.test(m.home) ? 'is-lechia' : null, m.home);
      var a = el('span', /lechia/i.test(m.away) ? 'is-lechia' : null, m.away);
      teams.appendChild(h);
      teams.appendChild(el('b', 'lechia-score', fin ? m.hs + ' – ' + m.as : t.vs));
      teams.appendChild(a);
      li.appendChild(teams);
      var meta = [];
      if (m.round) meta.push(t.round + ' ' + m.round);
      if (m.postponed) meta.push(t.postponed);
      if (meta.length) li.appendChild(el('span', 'lechia-meta', meta.join(' · ')));
      return li;
    }
    if (upcoming.length) {
      box.appendChild(el('p', 'lechia-sub', t.next));
      var ul = el('ul', 'lechia-list');
      upcoming.forEach(function (m) { ul.appendChild(item(m, false)); });
      box.appendChild(ul);
    } else {
      box.appendChild(el('p', 'fx-state', t.none));
    }
    if (last) {
      box.appendChild(el('p', 'lechia-sub', t.last));
      var ul2 = el('ul', 'lechia-list');
      ul2.appendChild(item(last, true));
      box.appendChild(ul2);
    }
  }
  if (document.getElementById('lechia-list')) {
    fixtures().then(function (d) {
      lechiaData = Array.isArray(d.lechia) ? d.lechia : [];
      renderLechia();
    }, function () { lechiaFailed = true; renderLechia(); });
  }

  /* ======================= Predict the score ======================= */
  var PRED_KEY = 'grass-predictions-v1';
  var PT = {
    en: { name: 'Your name or nickname', namePh: 'e.g. Jack', table: 'Table (optional)', save: 'Save my prediction', update: 'Update my prediction',
      saved: 'Prediction saved on this device.', need: 'Please enter both scores and a name.', kick: 'Kick-off', you: 'Your prediction',
      board: 'Predictions on this device', exact: 'Exact score! 🎯', outcome: 'Right result', miss: 'Not this time', waiting: 'Waiting for the result',
      pts: 'pts', result: 'Result', clear: 'Clear predictions on this device', confirmClear: 'Clear all predictions saved on this device?', locked: 'This match has started — predictions are closed.', none: '' },
    pl: { name: 'Twoje imię lub ksywka', namePh: 'np. Kuba', table: 'Stolik (opcjonalnie)', save: 'Zapisz mój typ', update: 'Zmień mój typ',
      saved: 'Typ zapisany na tym urządzeniu.', need: 'Wpisz oba wyniki i imię.', kick: 'Początek meczu', you: 'Twój typ',
      board: 'Typy na tym urządzeniu', exact: 'Dokładny wynik! 🎯', outcome: 'Trafiony rezultat', miss: 'Tym razem się nie udało', waiting: 'Czekamy na wynik',
      pts: 'pkt', result: 'Wynik', clear: 'Wyczyść typy na tym urządzeniu', confirmClear: 'Wyczyścić wszystkie typy zapisane na tym urządzeniu?', locked: 'Ten mecz już się zaczął — typy są zamknięte.', none: '' }
  };
  var predMatch = null, predData = null, predMsg = '';
  function outcome(h, a) { return h > a ? 1 : h < a ? -1 : 0; }
  function pickMatch(d) {
    var all = (d.matches || []).filter(function (m) { return m.comp !== 'lechia'; });
    var now = Date.now();
    var up = all.filter(function (m) { return !FINISHED[m.status] && !m.postponed && Date.parse(m.ts) > now; })
      .sort(function (a, b) { return a.ts < b.ts ? -1 : 1; });
    return up[0] || null;
  }
  function renderPredict() {
    var wrap = document.getElementById('predict');
    if (!wrap || !predData) return;
    var t = PT[lang];
    if (!predMatch) { wrap.hidden = true; return; }
    wrap.hidden = false;
    var body = document.getElementById('predict-body');
    var store = lsGet(PRED_KEY, {});
    var mine = store[predMatch.id] || [];
    body.textContent = '';

    var m = predMatch, d = new Date(m.ts);
    var match = el('div', 'predict-match');
    var when = d.toLocaleString(locale(), { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    match.appendChild(el('p', 'predict-when', t.kick + ': ' + when + ' · ' + (m.league || '')));
    var form = el('form', 'predict-form');
    form.noValidate = true;
    var scoreRow = el('div', 'predict-score');
    function teamCol(name, id) {
      var c = el('label', 'predict-team');
      c.appendChild(el('span', 'predict-team-name', name));
      var inp = el('input', 'predict-num');
      inp.type = 'number'; inp.min = '0'; inp.max = '20'; inp.inputMode = 'numeric'; inp.id = id; inp.required = true;
      inp.setAttribute('aria-label', name);
      c.appendChild(inp);
      return c;
    }
    scoreRow.appendChild(teamCol(m.home, 'predict-home'));
    scoreRow.appendChild(el('span', 'predict-sep', '–'));
    scoreRow.appendChild(teamCol(m.away, 'predict-away'));
    form.appendChild(scoreRow);
    var fields = el('div', 'predict-fields');
    var nl = el('label', 'predict-field'); nl.appendChild(el('span', null, t.name));
    var ni = el('input'); ni.type = 'text'; ni.id = 'predict-name'; ni.maxLength = 20; ni.autocomplete = 'nickname'; ni.placeholder = t.namePh;
    nl.appendChild(ni); fields.appendChild(nl);
    var tl = el('label', 'predict-field'); tl.appendChild(el('span', null, t.table));
    var ti = el('input'); ti.type = 'text'; ti.id = 'predict-table'; ti.maxLength = 6; ti.inputMode = 'numeric';
    tl.appendChild(ti); fields.appendChild(tl);
    form.appendChild(fields);
    try { var remembered = lsGet('grass-player', null); if (remembered) { ni.value = remembered.name || ''; ti.value = remembered.table || ''; } } catch (e) {}
    var btn = el('button', 'btn btn-gold', t.save); btn.type = 'submit';
    form.appendChild(btn);
    var msg = el('p', 'predict-msg', predMsg); msg.setAttribute('role', 'status');
    form.appendChild(msg);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var h = document.getElementById('predict-home').value, a = document.getElementById('predict-away').value;
      var nm = ni.value.trim();
      if (h === '' || a === '' || !nm || +h < 0 || +a < 0) { predMsg = t.need; msg.textContent = t.need; return; }
      if (Date.parse(m.ts) <= Date.now()) { predMsg = t.locked; msg.textContent = t.locked; return; }
      var st = lsGet(PRED_KEY, {});
      var arr = st[m.id] || [];
      var tbl = ti.value.trim();
      var idx = -1;
      arr.forEach(function (p, i) { if (p.name.toLowerCase() === nm.toLowerCase() && (p.table || '') === tbl) idx = i; });
      var entry = { name: nm, table: tbl, h: +h, a: +a, at: Date.now() };
      if (idx >= 0) arr[idx] = entry; else arr.push(entry);
      st[m.id] = arr;
      // keep the store small
      var ids = Object.keys(st);
      if (ids.length > 30) ids.sort(function (x, y) { return (st[x][0] ? st[x][0].at : 0) - (st[y][0] ? st[y][0].at : 0); }).slice(0, ids.length - 30).forEach(function (k) { delete st[k]; });
      lsSet(PRED_KEY, st);
      lsSet('grass-player', { name: nm, table: tbl });
      predMsg = t.saved;
      renderPredict();
    });
    match.appendChild(form);
    body.appendChild(match);

    // Predictions board: this match + earlier matches that now have a result
    var byId = {};
    (predData.matches || []).forEach(function (x) { byId[x.id] = x; });
    var ids = Object.keys(store).filter(function (id) { return store[id] && store[id].length; });
    ids.sort(function (x, y) { var mx = byId[x], my = byId[y]; return mx && my ? (mx.ts < my.ts ? 1 : -1) : 0; });
    if (ids.length) {
      var board = el('div', 'predict-board');
      board.appendChild(el('p', 'predict-board-title', t.board));
      ids.slice(0, 6).forEach(function (id) {
        var mm = byId[id];
        var grp = el('div', 'predict-group');
        var title = mm ? mm.home + ' – ' + mm.away : '#' + id;
        var fin = mm && FINISHED[mm.status] && mm.hs != null && mm.as != null;
        grp.appendChild(el('p', 'predict-group-title', title + (fin ? ' · ' + t.result + ': ' + mm.hs + '–' + mm.as : '')));
        var ul = el('ul');
        store[id].forEach(function (p) {
          var li = el('li');
          li.appendChild(el('span', 'predict-who', p.name + (p.table ? ' (#' + p.table + ')' : '')));
          li.appendChild(el('b', 'predict-pick', p.h + '–' + p.a));
          var res = el('span', 'predict-res');
          if (fin) {
            if (p.h === mm.hs && p.a === mm.as) { res.textContent = t.exact + ' · 3 ' + t.pts; res.classList.add('is-exact'); }
            else if (outcome(p.h, p.a) === outcome(mm.hs, mm.as)) { res.textContent = t.outcome + ' · 1 ' + t.pts; res.classList.add('is-outcome'); }
            else res.textContent = t.miss;
          } else res.textContent = t.waiting;
          li.appendChild(res);
          ul.appendChild(li);
        });
        grp.appendChild(ul);
        board.appendChild(grp);
      });
      var clr = el('button', 'predict-clear', t.clear); clr.type = 'button';
      clr.addEventListener('click', function () { if (window.confirm(t.confirmClear)) { lsSet(PRED_KEY, {}); predMsg = ''; renderPredict(); } });
      board.appendChild(clr);
      body.appendChild(board);
    }
  }
  if (document.getElementById('predict')) {
    fixtures().then(function (d) { predData = d; predMatch = pickMatch(d); renderPredict(); }, function () {});
  }

  /* ======================= Song of the night ======================= */
  (function () {
    var a = document.getElementById('song-link');
    if (!a) return;
    getJSON('data/extras.json').then(function (c) {
      var u = c && c.songRequests && c.songRequests.url;
      if (u && /^https:\/\//i.test(u)) a.href = u;
    }, function () {});
  })();

  /* ======================= Keepy-uppy lazy loader ======================= */
  var keepyLoaded = false;
  function loadKeepy() {
    if (keepyLoaded) return;
    keepyLoaded = true;
    var s = document.createElement('script'); s.src = 'js/keepy.js?v=20261217h'; s.defer = true; document.head.appendChild(s);
  }
  (function () {
    var sec = document.getElementById('chill');
    if (!sec || !document.getElementById('keepy-canvas')) return;
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); loadKeepy(); }
      }, { rootMargin: '600px 0px' });
      io.observe(sec);
    } else {
      window.addEventListener('load', loadKeepy);
    }
    var tab = document.getElementById('chill-tab-keepy');
    if (tab) tab.addEventListener('click', loadKeepy);
    if (location.hash === '#keepy' || location.hash === '#chill') loadKeepy();
  })();

  document.addEventListener('grass:lang', function (e) {
    lang = e.detail === 'pl' ? 'pl' : 'en';
    renderWifi();
    renderLechia();
    renderPredict();
  });
})();
