/* Grass British Pub – Rugby & boxing nights (Live Sports section)
 * Data: data/rugby-boxing.json (fixtures, results, boxing nights, lastUpdated). Nothing is hard-coded here.
 * Times: rugby kick-offs and boxing times are shown in Europe/Warsaw (Gdańsk) time.
 * Past rugby fixtures (more than 2.5 h after kick-off) and past boxing nights (day after, Gdańsk date) hide automatically.
 * Language: follows <html lang>, listens for the 'grass:lang' CustomEvent and watches the lang attribute.
 */
(function () {
  'use strict';
  var root = document.getElementById('rb-root');
  if (!root) return;
  var TZ = 'Europe/Warsaw';
  var cfgUrl = root.getAttribute('data-config') || 'data/rugby-boxing.json';
  var lang = document.documentElement.lang === 'pl' ? 'pl' : 'en';
  var data = null, failed = false;
  var tab = 'fixtures', filter = { fixtures: 'all', results: 'all' };
  var shown = { fixtures: 8, results: 8 };

  var T = {
    en: {
      tabs: { fixtures: 'Rugby Fixtures', results: 'Rugby Results', boxing: 'Boxing Nights' },
      all: 'All', more: 'Show more', less: 'Show fewer', vs: 'v',
      noneFixtures: 'No upcoming rugby fixtures listed right now.', noneResults: 'No rugby results listed right now.', noneBoxing: 'No upcoming boxing nights listed right now.',
      fail: 'The rugby and boxing list is unavailable right now.', kickoff: 'Kick-off',
      mainEvent: 'Main event approx.', timeTba: 'Start time to be announced', ft: 'FT', updated: 'List updated',
      times: 'Rugby kick-off times are Gdańsk time (CET) and can change.', sources: 'Sources:'
    },
    pl: {
      tabs: { fixtures: 'Terminarz rugby', results: 'Wyniki rugby', boxing: 'Gale boksu' },
      all: 'Wszystkie', more: 'Pokaż więcej', less: 'Pokaż mniej', vs: '–',
      noneFixtures: 'Brak nadchodzących meczów rugby na liście.', noneResults: 'Brak wyników rugby na liście.', noneBoxing: 'Brak nadchodzących gal boksu na liście.',
      fail: 'Lista rugby i boksu jest teraz niedostępna.', kickoff: 'Początek',
      mainEvent: 'Walka wieczoru ok.', timeTba: 'Godzina rozpoczęcia do potwierdzenia', ft: 'Koniec', updated: 'Lista zaktualizowana',
      times: 'Godziny meczów rugby w czasie gdańskim (CET), mogą się zmienić.', sources: 'Źródła:'
    }
  };
  function t() { return T[lang]; }
  function tr(o) { if (o == null) return ''; return typeof o === 'string' ? o : (o[lang] || o.en || ''); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function loc() { return lang === 'pl' ? 'pl-PL' : 'en-GB'; }
  function fmt(ts, opts) { return new Intl.DateTimeFormat(loc(), Object.assign({ timeZone: TZ }, opts)).format(new Date(ts)); }
  function dayKey(ts) { return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ts)); }
  function dayLabel(ts) { return fmt(ts, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
  function dateLabel(ymd) { return new Intl.DateTimeFormat(loc(), { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(ymd + 'T12:00:00Z')); }
  function timeLabel(ts) { return fmt(ts, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }); }
  function todayKey() { return dayKey(Date.now()); }

  function compName(key) { var c = data && data.competitions && data.competitions[key]; return c ? tr(c) : key; }

  function upcomingFixtures() {
    var cut = Date.now() - 2.5 * 3600 * 1000;
    return (data.rugbyFixtures || []).filter(function (f) { return f.kickoff && new Date(f.kickoff).getTime() >= cut && f.home && f.away; })
      .sort(function (a, b) { return a.kickoff < b.kickoff ? -1 : a.kickoff > b.kickoff ? 1 : 0; });
  }
  function results() {
    return (data.rugbyResults || []).filter(function (r) { return r.home && r.away && typeof r.hs === 'number' && typeof r.as === 'number'; })
      .sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
  }
  function boxing() {
    var today = todayKey();
    return (data.boxingNights || []).filter(function (b) { return b.date && b.date >= today && b.a && b.b; })
      .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  }

  function rugbyRow(m, isResult) {
    var li = el('li', 'rb-row' + (isResult ? ' is-result' : ''));
    var left = el('div', 'rb-when');
    if (isResult) left.appendChild(el('span', 'rb-ft', t().ft));
    else {
      var tm = el('time', 'rb-time', timeLabel(m.kickoff)); tm.dateTime = m.kickoff;
      left.appendChild(tm);
    }
    li.appendChild(left);
    var teams = el('div', 'rb-teams');
    var h = el('span', 'rb-team is-home'); h.appendChild(el('span', 'rb-name', m.home));
    if (isResult) h.appendChild(el('span', 'rb-s', String(m.hs)));
    var mid = el('span', 'rb-mid' + (isResult ? ' rb-score' : ''), isResult ? m.hs + '–' + m.as : t().vs);
    var a = el('span', 'rb-team is-away');
    a.appendChild(el('span', 'rb-name', m.away));
    if (isResult) a.appendChild(el('span', 'rb-s', String(m.as)));
    teams.appendChild(h); teams.appendChild(mid); teams.appendChild(a);
    li.appendChild(teams);
    var meta = el('div', 'rb-meta');
    meta.appendChild(el('span', 'rb-comp', compName(m.comp)));
    if (m.round) meta.appendChild(el('span', 'rb-round', tr(m.round)));
    if (m.venue) meta.appendChild(el('span', 'rb-venue', m.venue));
    li.appendChild(meta);
    return li;
  }

  function boxingCard(b) {
    var li = el('li', 'rb-fight');
    var top = el('div', 'rb-fight-top');
    var d = el('time', 'rb-fight-date', dateLabel(b.date)); d.dateTime = b.date;
    top.appendChild(d);
    if (b.tag) top.appendChild(el('span', 'rb-tag', tr(b.tag)));
    li.appendChild(top);
    var bout = el('p', 'rb-bout');
    bout.appendChild(el('span', 'rb-boxer', b.a));
    bout.appendChild(el('span', 'rb-vs', 'vs'));
    bout.appendChild(el('span', 'rb-boxer', b.b));
    li.appendChild(bout);
    if (b.title) li.appendChild(el('p', 'rb-fight-title', tr(b.title)));
    li.appendChild(el('p', 'rb-fight-venue', [b.venue, tr(b.city)].filter(Boolean).join(', ')));
    var times = [];
    if (b.start && b.start.ts) times.push(tr(b.start.label) + ' ' + timeLabel(b.start.ts) + ' (' + fmt(b.start.ts, { weekday: 'short', day: 'numeric', month: 'short' }) + ')');
    if (b.mainEvent && b.mainEvent.ts) times.push(t().mainEvent + ' ' + timeLabel(b.mainEvent.ts) + ' (' + fmt(b.mainEvent.ts, { weekday: 'short', day: 'numeric', month: 'short' }) + ')');
    if (!times.length) times.push(t().timeTba);
    li.appendChild(el('p', 'rb-fight-time', times.join(' · ')));
    if (b.note) li.appendChild(el('p', 'rb-fight-note', tr(b.note)));
    return li;
  }

  function pills(kind, items) {
    var wrap = el('div', 'rb-pills');
    wrap.setAttribute('role', 'group');
    var keys = ['all'].concat(items);
    keys.forEach(function (k) {
      var b = el('button', 'rb-pill', k === 'all' ? t().all : compName(k));
      b.type = 'button';
      b.setAttribute('aria-pressed', String(filter[kind] === k));
      b.addEventListener('click', function () { filter[kind] = k; shown[kind] = 8; render(); });
      wrap.appendChild(b);
    });
    return wrap;
  }

  function renderList(kind) {
    var isResult = kind === 'results';
    var all = isResult ? results() : upcomingFixtures();
    var panel = el('div');
    var comps = [];
    all.forEach(function (m) { if (comps.indexOf(m.comp) < 0) comps.push(m.comp); });
    if (comps.length > 1) panel.appendChild(pills(kind, comps));
    var list = filter[kind] === 'all' ? all : all.filter(function (m) { return m.comp === filter[kind]; });
    if (!list.length) { panel.appendChild(el('p', 'rb-state', isResult ? t().noneResults : t().noneFixtures)); return panel; }
    var ul = null, lastDay = null, count = 0;
    for (var i = 0; i < list.length && count < shown[kind]; i++, count++) {
      var m = list[i];
      var day = isResult ? m.date : dayKey(m.kickoff);
      if (day !== lastDay) {
        panel.appendChild(el('p', 'rb-date', isResult ? dateLabel(m.date) : dayLabel(m.kickoff)));
        ul = el('ul', 'rb-list'); panel.appendChild(ul); lastDay = day;
      }
      ul.appendChild(rugbyRow(m, isResult));
    }
    if (list.length > 8) {
      var moreWrap = el('div', 'rb-more');
      var btn = el('button', 'btn btn-outline-light', shown[kind] >= list.length ? t().less : t().more + ' (' + (list.length - shown[kind]) + ')');
      btn.type = 'button';
      btn.addEventListener('click', function () { shown[kind] = shown[kind] >= list.length ? 8 : list.length; render(); });
      moreWrap.appendChild(btn);
      panel.appendChild(moreWrap);
    }
    return panel;
  }

  function renderBoxing() {
    var panel = el('div');
    var list = boxing();
    if (!list.length) { panel.appendChild(el('p', 'rb-state', t().noneBoxing)); return panel; }
    var ul = el('ul', 'rb-fights');
    list.forEach(function (b) { ul.appendChild(boxingCard(b)); });
    panel.appendChild(ul);
    return panel;
  }

  function renderFoot() {
    var foot = document.getElementById('rb-foot');
    if (!foot || !data) return;
    foot.textContent = '';
    if (data.lastUpdated) {
      foot.appendChild(el('p', 'rb-updated', t().updated + ' ' + dateLabel(data.lastUpdated).replace(/^[^,]*, /, '') + '. ' + t().times));
    }
    var key = tab === 'boxing' ? 'boxing' : tab === 'results' ? 'rugbyResults' : 'rugbyFixtures';
    var src = data.sources && data.sources[key];
    if (src && src.length) {
      var p = el('p', 'rb-sources');
      p.appendChild(el('span', null, t().sources + ' '));
      src.forEach(function (s, i) {
        if (!/^https:\/\//.test(s.url || '')) return;
        if (p.querySelectorAll('a').length) p.appendChild(document.createTextNode(' · '));
        var a = el('a', null, s.name); a.href = s.url; a.target = '_blank'; a.rel = 'noopener';
        p.appendChild(a);
      });
      foot.appendChild(p);
    }
  }

  function renderTabs() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-rb-tab]'), function (b) {
      var k = b.getAttribute('data-rb-tab');
      b.textContent = t().tabs[k] || b.textContent;
      b.setAttribute('aria-selected', String(k === tab));
      b.tabIndex = k === tab ? 0 : -1;
    });
    var panel = document.getElementById('rb-panel');
    if (panel) panel.setAttribute('aria-labelledby', 'rb-tab-' + tab);
  }

  function render() {
    root.textContent = '';
    renderTabs();
    if (failed) { root.appendChild(el('p', 'rb-state', t().fail)); return; }
    if (!data) return;
    root.setAttribute('data-tab', tab);
    root.appendChild(tab === 'boxing' ? renderBoxing() : renderList(tab));
    root.removeAttribute('aria-busy');
    renderFoot();
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-rb-tab]'), function (b, i, all) {
    b.addEventListener('click', function () { tab = b.getAttribute('data-rb-tab'); render(); });
    b.addEventListener('keydown', function (e) {
      var idx = Array.prototype.indexOf.call(all, b), n = null;
      if (e.key === 'ArrowRight') n = (idx + 1) % all.length;
      if (e.key === 'ArrowLeft') n = (idx - 1 + all.length) % all.length;
      if (n !== null) { e.preventDefault(); all[n].focus(); all[n].click(); }
    });
  });

  function setLang(l) { l = l === 'pl' ? 'pl' : 'en'; if (l !== lang) { lang = l; render(); } }
  document.addEventListener('grass:lang', function (e) { setLang(e.detail); });
  if (window.MutationObserver) new MutationObserver(function () { setLang(document.documentElement.lang); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  fetch(cfgUrl, { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (j) { data = j || {}; render(); })
    .catch(function () { failed = true; render(); });

  window.GrassRugbyBoxing = { setLang: setLang, refresh: render };
})();
