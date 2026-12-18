/* Grass British Pub – "Seasons at Grass": live Gdańsk weather, auto-seasonal welcome,
 * celebration countdown (New Year 2027, then auto-rollover) and upcoming UK bank holidays /
 * British pub dates from data/holidays.json. All dates evaluated in Europe/Warsaw. */
(function () {
  'use strict';
  var root = document.documentElement;
  var mount = document.getElementById('seasons');
  if (!mount) return;
  var TZ = 'Europe/Warsaw';
  var WX_URL = 'https://api.open-meteo.com/v1/forecast?latitude=54.3520&longitude=18.6466&current=temperature_2m,weather_code,wind_speed_10m&timezone=Europe%2FWarsaw';
  var lang = function () { return root.lang === 'pl' ? 'pl' : 'en'; };
  var data = null, weather = null, wxFailed = false, showAll = false;

  var T = {
    en: {
      eyebrow: 'Seasons at Grass', title: 'Gdańsk weather & the British calendar',
      weatherLive: 'Live in Gdańsk', weatherOff: 'Gdańsk · seasonal welcome', wind: 'wind',
      season: { winter: 'Winter', spring: 'Spring', summer: 'Summer', autumn: 'Autumn' },
      welcome: {
        winter: 'A cosy winter welcome — warm up by the bar with a pint of Guinness and the match on the big screens.',
        spring: 'Spring in Gdańsk — longer evenings, cold pints and football right through to the end of the season.',
        summer: 'Summer at Grass — catch the game, then enjoy a pint on the terrace in the Old Town.',
        autumn: 'Autumn evenings are made for the pub — kick-off on the big screens and a proper pint waiting.'
      },
      countTo: 'Countdown to', days: 'Days', hours: 'Hours', mins: 'Mins', secs: 'Secs',
      happy: 'Happy New Year from Grass!',
      cal: 'Coming up', bank: 'UK Bank Holiday', pub: 'British Pub Date', today: 'Today', tomorrow: 'Tomorrow', inDays: 'in {n} days',
      more: 'Show more dates', less: 'Show fewer dates',
      note: 'Join us for a pint — check with the bar for special hours.',
      source: 'Bank holidays: GOV.UK (England & Wales)', weather: 'Weather: Open-Meteo'
    },
    pl: {
      eyebrow: 'Pory roku w Grass', title: 'Pogoda w Gdańsku i brytyjski kalendarz',
      weatherLive: 'Na żywo w Gdańsku', weatherOff: 'Gdańsk · sezonowe powitanie', wind: 'wiatr',
      season: { winter: 'Zima', spring: 'Wiosna', summer: 'Lato', autumn: 'Jesień' },
      welcome: {
        winter: 'Przytulne zimowe powitanie — rozgrzej się przy barze pintem Guinnessa i meczem na dużych ekranach.',
        spring: 'Wiosna w Gdańsku — dłuższe wieczory, zimne pinty i piłka nożna aż do końca sezonu.',
        summer: 'Lato w Grass — obejrzyj mecz, a potem wypij pinta na ogródku na Starym Mieście.',
        autumn: 'Jesienne wieczory są stworzone dla pubu — pierwszy gwizdek na dużych ekranach i porządny pint.'
      },
      countTo: 'Odliczanie do', days: 'Dni', hours: 'Godz.', mins: 'Min', secs: 'Sek',
      happy: 'Szczęśliwego Nowego Roku od Grass!',
      cal: 'Już wkrótce', bank: 'Brytyjski dzień wolny', pub: 'Brytyjska data pubowa', today: 'Dziś', tomorrow: 'Jutro', inDays: 'za {n} dni',
      more: 'Pokaż więcej dat', less: 'Pokaż mniej dat',
      note: 'Wpadnij na pinta — o specjalne godziny otwarcia zapytaj przy barze.',
      source: 'Dni wolne: GOV.UK (Anglia i Walia)', weather: 'Pogoda: Open-Meteo'
    }
  };

  /* ---------- date helpers (Europe/Warsaw) ---------- */
  var fmtParts = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  function warsawNow(d) {
    var o = {};
    fmtParts.formatToParts(d || new Date()).forEach(function (p) { o[p.type] = p.value; });
    return { y: +o.year, m: +o.month, d: +o.day, key: o.year + '-' + o.month + '-' + o.day };
  }
  function dayNum(key) { var p = key.split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000); }
  function keyOf(y, m, d) { var t = new Date(Date.UTC(y, m - 1, d)); return t.toISOString().slice(0, 10); }
  function dow(key) { var p = key.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay(); }
  function addDays(key, n) { return new Date((dayNum(key) + n) * 86400000).toISOString().slice(0, 10); }
  // instant of local midnight in Warsaw for a date key
  function warsawMidnight(key) {
    var guess = Date.parse(key + 'T00:00:00Z');
    for (var i = 0; i < 3; i++) {
      var w = warsawNow(new Date(guess));
      var o = {};
      new Intl.DateTimeFormat('en-CA', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(guess)).forEach(function (p) { o[p.type] = p.value; });
      var diffDays = dayNum(w.key) - dayNum(key);
      var mins = diffDays * 1440 + (+o.hour) * 60 + (+o.minute);
      if (mins === 0) break;
      guess -= mins * 60000;
    }
    return guess;
  }
  function easter(y) { // Anonymous Gregorian algorithm
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
      g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
      l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return keyOf(y, month, day);
  }
  function nthWeekday(y, m, wd, last) {
    if (last) { var k = keyOf(y, m + 1, 0); while (dow(k) !== wd) k = addDays(k, -1); return k; }
    var f = keyOf(y, m, 1); while (dow(f) !== wd) f = addDays(f, 1); return f;
  }
  function season(m) { return (m === 12 || m <= 2) ? 'winter' : m <= 5 ? 'spring' : m <= 8 ? 'summer' : 'autumn'; }

  /* ---------- occurrences ---------- */
  function occurrences(fromYear, toYear) {
    var out = [], explicit = {};
    data.dates.forEach(function (x) { if (x.date) { explicit[x.id] = true; out.push({ id: x.id, date: x.date, type: x.type, name: x.name }); } });
    for (var y = fromYear; y <= toYear; y++) {
      var bankDays = [];
      var list = [];
      data.dates.forEach(function (x) {
        if (x.date) return;
        var k;
        if (x.rule) k = y + '-' + x.rule;
        else if (typeof x.easter === 'number') k = addDays(easter(y), x.easter);
        else if (x.bankRule === 'firstMondayMay') k = nthWeekday(y, 5, 1);
        else if (x.bankRule === 'lastMondayMay') k = nthWeekday(y, 5, 1, true);
        else if (x.bankRule === 'lastMondayAugust') k = nthWeekday(y, 8, 1, true);
        if (k) list.push({ x: x, k: k });
      });
      // explicit dated entries in this year override rule-based ones on the same date
      var explicitDates = {};
      out.forEach(function (o) { if (o.date.slice(0, 4) === String(y)) explicitDates[o.date] = true; });
      var taken = {};
      list.forEach(function (e) { if (e.x.type === 'bank') taken[e.k] = true; });
      out.forEach(function (o) { if (o.type === 'bank') taken[o.date] = true; });
      list.forEach(function (e) {
        var x = e.x, k = e.k, w = dow(k), weekend = (w === 0 || w === 6);
        if (x.type === 'bank' && data.dates.some(function (e) { return e.date && e.date.slice(0, 4) === String(y) && e.name.en.indexOf(x.name.en) === 0; })) return; // replaced by explicit dated entries (e.g. verified substitute days)
        if (x.type === 'bank' && x.substitute && weekend) {
          out.push({ id: x.id, date: k, type: 'pub', name: x.name });
          var s = addDays(k, w === 6 ? 2 : 1);
          while (taken[s] || dow(s) === 0 || dow(s) === 6) s = addDays(s, 1);
          taken[s] = true;
          out.push({ id: x.id + '-sub', date: s, type: 'bank', name: { en: x.name.en + ' (substitute day)', pl: x.name.pl + ' (dzień zastępczy)' } });
        } else {
          out.push({ id: x.id, date: k, type: x.type, name: x.name });
        }
      });
    }
    // de-duplicate same date + same base name
    var seen = {}, res = [];
    out.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    out.forEach(function (o) { var key = o.date + '|' + o.name.en; if (!seen[key]) { seen[key] = true; res.push(o); } });
    return res;
  }
  function upcoming() {
    var t = warsawNow();
    return occurrences(t.y - 1, t.y + 2).filter(function (o) { return o.date >= t.key; });
  }

  /* ---------- weather ---------- */
  var WX = [
    [[0], 'clear', { en: 'Clear sky', pl: 'Bezchmurnie' }],
    [[1], 'partly', { en: 'Mainly clear', pl: 'Przeważnie bezchmurnie' }],
    [[2], 'partly', { en: 'Partly cloudy', pl: 'Częściowe zachmurzenie' }],
    [[3], 'cloud', { en: 'Overcast', pl: 'Pochmurno' }],
    [[45, 48], 'fog', { en: 'Fog', pl: 'Mgła' }],
    [[51, 53, 55, 56, 57], 'rain', { en: 'Drizzle', pl: 'Mżawka' }],
    [[61, 63, 65, 66, 67], 'rain', { en: 'Rain', pl: 'Deszcz' }],
    [[71, 73, 75, 77], 'snow', { en: 'Snow', pl: 'Śnieg' }],
    [[80, 81, 82], 'rain', { en: 'Rain showers', pl: 'Przelotny deszcz' }],
    [[85, 86], 'snow', { en: 'Snow showers', pl: 'Przelotny śnieg' }],
    [[95, 96, 99], 'storm', { en: 'Thunderstorm', pl: 'Burza' }]
  ];
  function wxInfo(code) {
    for (var i = 0; i < WX.length; i++) if (WX[i][0].indexOf(code) >= 0) return { icon: WX[i][1], label: WX[i][2] };
    return { icon: 'cloud', label: { en: 'Cloudy', pl: 'Pochmurno' } };
  }
  var ICONS = {
    clear: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7L7 17M17 7l1.7-1.7"/>',
    partly: '<circle cx="8.5" cy="8.5" r="3.2"/><path d="M8.5 2.6v1.6M2.6 8.5h1.6M4.4 4.4l1.1 1.1M12.6 4.4l-1.1 1.1"/><path d="M8 18.5h9.2a3.3 3.3 0 0 0 .3-6.6 4.6 4.6 0 0 0-8.8-1.1A3.8 3.8 0 0 0 8 18.5z"/>',
    cloud: '<path d="M7 18.5h10a3.6 3.6 0 0 0 .3-7.2 5.2 5.2 0 0 0-10-1.3A4.2 4.2 0 0 0 7 18.5z"/>',
    fog: '<path d="M7 14.5h10a3.6 3.6 0 0 0 .3-7.2 5.2 5.2 0 0 0-10-1.3A4.2 4.2 0 0 0 7 14.5z"/><path d="M4 18h16M6.5 21h11"/>',
    rain: '<path d="M7 14.5h10a3.6 3.6 0 0 0 .3-7.2 5.2 5.2 0 0 0-10-1.3A4.2 4.2 0 0 0 7 14.5z"/><path d="M8.5 17.5l-1 3M12.5 17.5l-1 3M16.5 17.5l-1 3"/>',
    snow: '<path d="M7 14h10a3.6 3.6 0 0 0 .3-7.2 5.2 5.2 0 0 0-10-1.3A4.2 4.2 0 0 0 7 14z"/><path d="M8.5 17.5v3M7.2 18.2l2.6 1.6M9.8 18.2l-2.6 1.6M15.5 17.5v3M14.2 18.2l2.6 1.6M16.8 18.2l-2.6 1.6"/>',
    storm: '<path d="M7 13.5h10a3.6 3.6 0 0 0 .3-7.2 5.2 5.2 0 0 0-10-1.3A4.2 4.2 0 0 0 7 13.5z"/><path d="M12.5 14.5l-2.2 4h3l-2 4"/>',
    winter: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6M12 5.5L9.8 3.8M12 5.5l2.2-1.7M12 18.5l-2.2 1.7M12 18.5l2.2 1.7"/>',
    spring: '<path d="M12 21c0-6 1-10 5-14"/><path d="M12 14c-4 0-6.5-2.5-6.5-6.5C9.5 7.5 12 10 12 14z"/><path d="M13.5 10.5c0-3.5 2-5.5 5.5-5.5 0 3.5-2 5.5-5.5 5.5z"/>',
    summer: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7L7 17M17 7l1.7-1.7"/>',
    autumn: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-14 14z"/><path d="M5 19c3-4 6-7 10-9"/>'
  };
  function icon(name) { return '<svg class="sz-ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || ICONS.cloud) + '</svg>'; }

  function fetchWeather() {
    if (!window.fetch) { wxFailed = true; render(); return; }
    var ctrl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { if (ctrl) ctrl.abort(); }, 8000);
    fetch(WX_URL, ctrl ? { signal: ctrl.signal } : {}).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { clearTimeout(to); if (j && j.current && typeof j.current.temperature_2m === 'number') weather = j.current; else wxFailed = true; render(); })
      .catch(function () { clearTimeout(to); wxFailed = true; render(); });
  }

  /* ---------- countdown ---------- */
  function countdownTarget() {
    var ny = data.countdown && data.countdown.newYear;
    var now = Date.now();
    if (ny && now < Date.parse(ny.target)) return { at: Date.parse(ny.target), name: ny.name, fixed: true };
    var up = upcoming().filter(function (o) { return warsawMidnight(o.date) > now; });
    if (!up.length) return null;
    return { at: warsawMidnight(up[0].date), name: up[0].name, date: up[0].date };
  }

  /* ---------- render ---------- */
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function loc(o) { return o ? (o[lang()] || o.en) : ''; }
  function dateLabel(key) {
    var p = key.split('-');
    return new Intl.DateTimeFormat(lang() === 'pl' ? 'pl-PL' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
      .format(new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])));
  }
  function untilLabel(n, L) { return n === 0 ? L.today : n === 1 ? L.tomorrow : L.inDays.replace('{n}', n); }

  function render() {
    if (!data) return;
    var L = T[lang()], t = warsawNow(), s = season(t.m);
    ['winter', 'spring', 'summer', 'autumn'].forEach(function (k) { document.body.classList.toggle('season-' + k, k === s); });
    document.body.setAttribute('data-season', s);
    mount.innerHTML = '';
    var wrap = el('div', 'container');
    var head = el('div', 'section-head light sz-head');
    head.innerHTML = '<p class="eyebrow">' + esc(L.eyebrow) + '</p><h2 id="seasons-title">' + esc(L.title) + '</h2>';
    wrap.appendChild(head);

    var grid = el('div', 'sz-grid');
    // weather + season
    var w = el('div', 'sz-card sz-weather');
    var wTop;
    if (weather) {
      var wi = wxInfo(weather.weather_code);
      var temp = Math.round(weather.temperature_2m);
      wTop = '<div class="sz-wx">' + icon(wi.icon) + '<span class="sz-temp">' + temp + '°C</span><span class="sz-cond">' + esc(loc(wi.label)) +
        (typeof weather.wind_speed_10m === 'number' ? ' · ' + esc(L.wind) + ' ' + Math.round(weather.wind_speed_10m) + ' km/h' : '') + '</span></div>' +
        '<p class="sz-wx-label"><span class="sz-live" aria-hidden="true"></span>' + esc(L.weatherLive) + '</p>';
    } else {
      wTop = '<div class="sz-wx">' + icon(s) + '<span class="sz-temp sz-temp-season">' + esc(L.season[s]) + '</span></div>' +
        '<p class="sz-wx-label">' + esc(L.weatherOff) + '</p>';
    }
    w.innerHTML = wTop + '<p class="sz-season-tag">' + icon(s) + '<span>' + esc(L.season[s]) + ' · Gdańsk</span></p><p class="sz-welcome">' + esc(L.welcome[s]) + '</p>';
    grid.appendChild(w);

    // countdown
    var c = el('div', 'sz-card sz-count');
    var tg = countdownTarget();
    if (tg) {
      c.innerHTML = '<p class="sz-count-label">' + esc(L.countTo) + ' <strong>' + esc(loc(tg.name)) + '</strong></p>' +
        '<div class="sz-clock" role="timer" aria-live="off">' +
        ['days', 'hours', 'mins', 'secs'].map(function (u) { return '<div class="sz-unit"><span class="sz-num" data-u="' + u + '">--</span><span class="sz-unit-label">' + esc(L[u]) + '</span></div>'; }).join('') +
        '</div><p class="sz-count-date">' + esc(new Intl.DateTimeFormat(lang() === 'pl' ? 'pl-PL' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: TZ }).format(new Date(tg.at))) + ' · ' + (lang() === 'pl' ? 'czasu polskiego' : 'Gdańsk time') + '</p>';
    }
    grid.appendChild(c);
    wrap.appendChild(grid);

    // calendar
    var cal = el('div', 'sz-card sz-cal');
    var up = upcoming();
    var n = showAll ? 10 : 5;
    var rows = up.slice(0, n).map(function (o) {
      var dd = dayNum(o.date) - dayNum(t.key);
      return '<li class="sz-row' + (dd === 0 ? ' is-today' : '') + '"><span class="sz-date">' + esc(dateLabel(o.date)) + '</span>' +
        '<span class="sz-name">' + esc(loc(o.name)) + '</span>' +
        '<span class="sz-tag sz-tag-' + o.type + '">' + esc(o.type === 'bank' ? L.bank : L.pub) + '</span>' +
        '<span class="sz-until">' + esc(untilLabel(dd, L)) + '</span></li>';
    }).join('');
    cal.innerHTML = '<div class="sz-cal-head"><h3>' + esc(L.cal) + '</h3>' +
      (up.length > 5 ? '<button type="button" class="sz-more" aria-expanded="' + showAll + '">' + esc(showAll ? L.less : L.more) + '</button>' : '') + '</div>' +
      '<ul class="sz-list">' + rows + '</ul>' +
      '<p class="sz-note">' + esc(L.note) + '</p>' +
      '<p class="sz-src"><a href="https://www.gov.uk/bank-holidays" target="_blank" rel="noopener">' + esc(L.source) + '</a>' + (weather ? ' · <a href="https://open-meteo.com/" target="_blank" rel="noopener">' + esc(L.weather) + '</a>' : '') + '</p>';
    wrap.appendChild(cal);
    mount.appendChild(wrap);
    var btn = mount.querySelector('.sz-more');
    if (btn) btn.addEventListener('click', function () { showAll = !showAll; render(); var b = mount.querySelector('.sz-more'); if (b) b.focus(); });
    tick();
  }

  function tick() {
    if (!data) return;
    var tg = countdownTarget();
    if (!tg) return;
    var ms = tg.at - Date.now();
    if (ms <= 0) { render(); return; }
    var sec = Math.floor(ms / 1000);
    var v = { days: Math.floor(sec / 86400), hours: Math.floor(sec % 86400 / 3600), mins: Math.floor(sec % 3600 / 60), secs: sec % 60 };
    mount.querySelectorAll('.sz-num').forEach(function (n) { var u = n.getAttribute('data-u'); n.textContent = u === 'days' ? String(v[u]) : String(v[u]).padStart(2, '0'); });
  }

  var lastDay = warsawNow().key;
  setInterval(function () { var k = warsawNow().key; if (k !== lastDay) { lastDay = k; render(); } else tick(); }, 1000);
  setInterval(fetchWeather, 30 * 60 * 1000);
  document.addEventListener('grass:lang', function () { render(); });
  new MutationObserver(function () { render(); }).observe(root, { attributes: true, attributeFilter: ['lang'] });

  fetch('data/holidays.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (j) { data = j; render(); fetchWeather(); mount.hidden = false; })
    .catch(function () { mount.hidden = true; });

  window.GrassSeasons = { occurrences: occurrences, easter: easter, season: season };
})();
