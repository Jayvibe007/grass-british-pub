/* Grass British Pub – live football schedule (Grass TV section)
 *
 * 1. Renders the baked-in data/fixtures.json straight away (refreshed daily by the GitHub Action).
 * 2. Then tries to refresh near-term rounds live from TheSportsDB's public test key (CORS-enabled, no secret).
 * 3. If both fail, shows a friendly "see the full schedule" state with links.
 * Kick-off times are always shown in Europe/Warsaw time. No fixtures are ever invented.
 */
(function () {
  'use strict';

  var root = document.querySelector('[data-fx]');
  if (!root) return;

  var API = 'https://www.thesportsdb.com/api/v1/json/123';
  var IDS = { pl: '4328', ucl: '4480', engTeam: '133914' };
  var TZ = 'Europe/Warsaw';
  var PAGE = 20;
  var CACHE_KEY = 'grass-fx-live-v1';
  var CACHE_MS = 30 * 60 * 1000;
  var FAIL_KEY = 'grass-fx-live-failed';
  var FINISHED = { FT: 1, AET: 1, PEN: 1, AWD: 1, WO: 1 };
  var LIVE = { '1H': 1, '2H': 1, HT: 1, ET: 1, BT: 1, P: 1, LIVE: 1, INT: 1 };

  var panel = document.getElementById('fx-panel');
  var moreWrap = root.querySelector('.fx-more');
  var moreBtn = root.querySelector('[data-fx-more]');
  var updatedEl = document.getElementById('fx-updated');
  var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-fx-tab]'));

  var T = {
    en: {
      loading: 'Fixtures loading…',
      noData: 'We couldn’t load the schedule right now.',
      seeFull: 'See the full schedule on',
      none: 'No matches scheduled in this list right now.',
      noneEng: 'No England matches are scheduled right now.',
      today: 'Today', tomorrow: 'Tomorrow',
      showing: 'Showing at Grass',
      live: 'Now on',
      postponed: 'Postponed',
      latest: 'Latest result',
      updated: 'Last updated',
      liveSrc: 'live from TheSportsDB',
      savedSrc: 'saved schedule (live feed unavailable)',
      stale: 'saved schedule — may be out of date',
      highlights: 'Watch highlights',
      warsaw: 'Gdańsk time',
      vs: 'v',
      comps: { 'UEFA Champions League': 'Champions League', 'UEFA Nations League': 'Nations League', 'English Premier League': 'Premier League' }
    },
    pl: {
      loading: 'Ładowanie terminarza…',
      noData: 'Nie udało się teraz wczytać terminarza.',
      seeFull: 'Zobacz pełny terminarz:',
      none: 'Brak zaplanowanych meczów na tej liście.',
      noneEng: 'Obecnie nie ma zaplanowanych meczów Anglii.',
      today: 'Dziś', tomorrow: 'Jutro',
      showing: 'Pokazujemy w Grass',
      live: 'Trwa',
      postponed: 'Przełożony',
      latest: 'Ostatni wynik',
      updated: 'Ostatnia aktualizacja',
      liveSrc: 'na żywo z TheSportsDB',
      savedSrc: 'zapisany terminarz (brak połączenia z danymi na żywo)',
      stale: 'zapisany terminarz — może być nieaktualny',
      highlights: 'Zobacz skrót',
      warsaw: 'czas gdański',
      vs: '–',
      comps: { 'UEFA Champions League': 'Liga Mistrzów', 'UEFA Nations League': 'Liga Narodów UEFA', 'English Premier League': 'Premier League' }
    }
  };

  var state = {
    lang: document.documentElement.lang === 'pl' ? 'pl' : 'en',
    tab: 'pl',
    shown: PAGE,
    matches: {},       // key "comp:id" -> match
    showing: { mode: 'all', include: [], exclude: [] },
    updatedAt: null,   // Date
    source: null,      // 'live' | 'saved' | 'stale'
    hasData: false
  };

  /* ---------- helpers ---------- */
  function t(key) { return T[state.lang][key]; }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function locale() { return state.lang === 'pl' ? 'pl-PL' : 'en-GB'; }
  function dayKey(d) { return d.toLocaleDateString('sv-SE', { timeZone: TZ }); }
  function timeLabel(d) { return d.toLocaleTimeString(locale(), { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }); }
  function isFinished(m) { return !!FINISHED[m.status]; }
  function num(v) { return v === null || v === undefined || v === '' ? null : Number(v); }

  /* Keep in sync with normalize() in scripts/update-fixtures.mjs */
  function safeVideo(u) {
    if (!u || typeof u !== 'string') return null;
    u = u.trim();
    if (u && !/^https?:\/\//i.test(u)) u = 'https://' + u;
    return /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//i.test(u) ? u.replace(/^http:/i, 'https:') : null;
  }
  function highlightsUrl(m) {
    if (m.video) return m.video;
    var comp = m.comp === 'pl' ? 'Premier League' : m.comp === 'ucl' ? 'Champions League' : (m.league || '');
    var q = m.home + ' v ' + m.away + ' highlights ' + comp;
    return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q).replace(/%20/g, '+');
  }

  function normalize(e, comp) {
    function badge(u) { return u ? u.replace(/\/(tiny|small|medium)$/, '') + '/tiny' : null; }
    return {
      id: String(e.idEvent), comp: comp, league: e.strLeague || '', round: num(e.intRound),
      ts: e.strTimestamp ? e.strTimestamp.replace(' ', 'T').replace(/Z?$/, 'Z') : null,
      home: e.strHomeTeam, away: e.strAwayTeam,
      homeBadge: badge(e.strHomeTeamBadge), awayBadge: badge(e.strAwayTeamBadge),
      hs: num(e.intHomeScore), as: num(e.intAwayScore),
      status: e.strStatus || 'NS',
      postponed: String(e.strPostponed || '').toLowerCase() === 'yes',
      venue: e.strVenue || null,
      video: safeVideo(e.strVideo)
    };
  }
  function valid(m) { return m.ts && m.home && m.away && !isNaN(Date.parse(m.ts)); }
  function put(m) { if (valid(m)) state.matches[m.comp + ':' + m.id] = m; }

  function isShowing(m) {
    var s = state.showing;
    if (s.mode === 'listed') return (s.include || []).indexOf(m.id) !== -1;
    return (s.exclude || []).indexOf(m.id) === -1;
  }

  /* ---------- data loading ---------- */
  function getJSON(url, timeoutMs) {
    var ctrl = 'AbortController' in window ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, timeoutMs || 9000) : null;
    return fetch(url, ctrl ? { signal: ctrl.signal } : {}).then(function (r) {
      if (timer) clearTimeout(timer);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }, function (err) { if (timer) clearTimeout(timer); throw err; });
  }
  function apiList(path) {
    return getJSON(API + '/' + path).then(function (d) {
      var k = Object.keys(d || {}).filter(function (x) { return Array.isArray(d[x]); })[0];
      return k ? d[k] : [];
    });
  }
  function safe(p) { return p.catch(function () { return null; }); }

  function loadBaked() {
    return getJSON('data/fixtures.json', 10000).then(function (d) {
      (d.matches || []).forEach(put);
      var gen = new Date(d.generatedAt);
      if (!isNaN(gen)) {
        state.updatedAt = gen;
        state.source = (Date.now() - gen.getTime() > 4 * 86400000) ? 'stale' : 'saved';
      }
      state.hasData = (d.matches || []).length > 0;
    });
  }
  function loadShowing() {
    return safe(getJSON('data/showing.json', 6000)).then(function (d) {
      if (d && (d.mode === 'all' || d.mode === 'listed')) state.showing = d;
    });
  }

  function plTeamSet() {
    var set = {};
    Object.keys(state.matches).forEach(function (k) {
      var m = state.matches[k];
      if (m.comp === 'pl') { set[m.home] = 1; set[m.away] = 1; }
    });
    return set;
  }

  function loadLive() {
    // use a recent cached live response (30 min) to be gentle on the free API
    try {
      var c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (c && Date.now() - c.at < CACHE_MS && c.matches && c.matches.length) {
        c.matches.forEach(put);
        state.updatedAt = new Date(c.at); state.source = 'live'; state.hasData = true;
        return Promise.resolve(true);
      }
    } catch (e) {}

    // Requests run one after another and stop at the first failure: the free API rate-limits bursts,
    // and a failed (rate-limited) request shows up in the console, so we don't hammer it.
    try { if (Date.now() - Number(localStorage.getItem(FAIL_KEY) || 0) < 10 * 60 * 1000) return Promise.resolve(false); } catch (e) {}
    var fetched = [], stopped = false;
    function call(path) {
      if (stopped) return Promise.resolve(null);
      return apiList(path).catch(function () {
        stopped = true;
        try { localStorage.setItem(FAIL_KEY, String(Date.now())); } catch (e) {}
        return null;
      });
    }
    function seq(tasks) {
      return tasks.reduce(function (p, task) { return p.then(task); }, Promise.resolve());
    }
    var plNext, uNext;
    return seq([
      function () { return call('eventsnextleague.php?id=' + IDS.pl).then(function (r) { plNext = r || []; }); },
      function () {
        var ev = plNext[0];
        if (!ev) return null;
        var round = Number(ev.intRound), season = ev.strSeason, rounds = [round, round + 1, round - 1].filter(function (r) { return r >= 1; });
        return seq(rounds.map(function (rd) {
          return function () {
            return call('eventsround.php?id=' + IDS.pl + '&r=' + rd + '&s=' + season).then(function (evs) {
              (evs || []).forEach(function (e) { fetched.push(normalize(e, 'pl')); });
            });
          };
        }));
      },
      function () { return call('eventsnextleague.php?id=' + IDS.ucl).then(function (r) { uNext = r || []; }); },
      function () {
        var ev = uNext && uNext[0];
        if (!ev) return null;
        return call('eventsround.php?id=' + IDS.ucl + '&r=' + Number(ev.intRound) + '&s=' + ev.strSeason).then(function (evs) {
          (evs || []).forEach(function (e) { fetched.push(normalize(e, 'ucl')); });
        });
      },
      function () {
        return call('eventsnext.php?id=' + IDS.engTeam).then(function (evs) {
          (evs || []).forEach(function (e) {
            if (e.strHomeTeam === 'England' || e.strAwayTeam === 'England') fetched.push(normalize(e, 'eng'));
          });
        });
      }
    ]).then(function () {
      var pl = fetched.filter(function (m) { return m.comp === 'pl' && valid(m); });
      if (pl.length < 5) { try { localStorage.setItem(FAIL_KEY, String(Date.now())); } catch (e) {} return false; } // not trustworthy
      var teams = {};
      pl.forEach(function (m) { teams[m.home] = 1; teams[m.away] = 1; });
      var known = plTeamSet();
      Object.keys(teams).forEach(function (n) { known[n] = 1; });
      var keep = fetched.filter(function (m) {
        return valid(m) && (m.comp !== 'ucl' || known[m.home] || known[m.away]);
      });
      keep.forEach(put);
      state.updatedAt = new Date(); state.source = 'live'; state.hasData = true;
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), matches: keep })); } catch (e) {}
      return true;
    });
  }

  /* ---------- selecting what to show ---------- */
  function all() { return Object.keys(state.matches).map(function (k) { return state.matches[k]; }); }
  function byTime(a, b) { return a.ts < b.ts ? -1 : a.ts > b.ts ? 1 : (a.id < b.id ? -1 : 1); }

  function upcoming(comp) {
    var cutoff = Date.now() - 3 * 3600 * 1000; // keep a game on the list while it's being played
    return all().filter(function (m) {
      return m.comp === comp && !isFinished(m) && Date.parse(m.ts) > cutoff;
    }).sort(byTime);
  }
  function results() {
    var fin = all().filter(isFinished).sort(function (a, b) { return -byTime(a, b); });
    var recent = fin.filter(function (m) { return Date.parse(m.ts) > Date.now() - 14 * 86400000; });
    if (!recent.length) recent = fin.slice(0, 10);
    return recent.slice(0, 20);
  }

  /* ---------- rendering ---------- */
  function dateHeading(d) {
    var key = dayKey(d), now = new Date();
    var label = d.toLocaleDateString(locale(), { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' });
    if (key === dayKey(now)) return t('today') + ' · ' + label;
    if (key === dayKey(new Date(now.getTime() + 86400000))) return t('tomorrow') + ' · ' + label;
    return label;
  }
  function compLabel(m) {
    var c = T[state.lang].comps;
    return c[m.league] || m.league || '';
  }
  function team(name, badge, score) {
    var wrap = el('span', 'fx-team');
    if (badge) {
      var img = el('img', 'fx-badge');
      img.src = badge; img.alt = ''; img.width = 28; img.height = 28; img.loading = 'lazy'; img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      img.addEventListener('error', function () { img.style.visibility = 'hidden'; });
      wrap.appendChild(img);
    } else {
      wrap.appendChild(el('span', 'fx-badge fx-badge-empty'));
    }
    wrap.appendChild(el('span', 'fx-name', name));
    if (score !== null) wrap.appendChild(el('b', 'fx-s', String(score)));
    return wrap;
  }
  function row(m) {
    var d = new Date(m.ts), fin = isFinished(m);
    var started = Date.parse(m.ts) <= Date.now() && !fin;
    var li = el('li', 'fx-row' + (fin ? ' is-result' : ''));

    var tm = el('time', 'fx-time', m.postponed ? '—' : (fin ? 'FT' : timeLabel(d)));
    tm.setAttribute('datetime', m.ts);
    li.appendChild(tm);

    var teams = el('div', 'fx-teams');
    var home = team(m.home, m.homeBadge, fin ? m.hs : null);
    home.classList.add('is-home');
    var mid = el('span', 'fx-mid', fin ? m.hs + ' – ' + m.as : t('vs'));
    if (fin) mid.classList.add('fx-score');
    var away = team(m.away, m.awayBadge, fin ? m.as : null);
    away.classList.add('is-away');
    teams.appendChild(home); teams.appendChild(mid); teams.appendChild(away);
    li.appendChild(teams);

    var meta = el('div', 'fx-meta');
    var comp = compLabel(m);
    if (comp) meta.appendChild(el('span', 'fx-comp', comp));
    if (m.postponed) meta.appendChild(el('span', 'fx-badge-tag is-warn', t('postponed')));
    else if (started || LIVE[m.status]) meta.appendChild(el('span', 'fx-badge-tag is-live', t('live')));
    if (!fin && isShowing(m)) meta.appendChild(el('span', 'fx-badge-tag', t('showing')));
    if (fin) {
      var hl = el('a', 'fx-highlights');
      hl.href = highlightsUrl(m);
      hl.target = '_blank';
      hl.rel = 'noopener noreferrer';
      hl.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';
      hl.appendChild(el('span', null, t('highlights')));
      hl.setAttribute('aria-label', t('highlights') + ': ' + m.home + ' ' + m.hs + '–' + m.as + ' ' + m.away);
      meta.appendChild(hl);
    }
    li.appendChild(meta);
    return li;
  }

  function group(list, headingText) {
    var frag = document.createDocumentFragment();
    var lastKey = null, ul = null;
    list.forEach(function (m) {
      var d = new Date(m.ts), key = dayKey(d);
      if (key !== lastKey) {
        frag.appendChild(el('h4', 'fx-date', dateHeading(d)));
        ul = el('ul', 'fx-list');
        frag.appendChild(ul);
        lastKey = key;
      }
      ul.appendChild(row(m));
    });
    if (headingText) { var h = el('h4', 'fx-section', headingText); frag.insertBefore(h, frag.firstChild); }
    return frag;
  }

  function fallbackState(msg) {
    var wrap = el('div', 'fx-state');
    wrap.appendChild(el('p', null, msg));
    var p = el('p', 'fx-state-links');
    p.appendChild(document.createTextNode(t('seeFull') + ' '));
    [['BBC Sport', 'https://www.bbc.co.uk/sport/football/premier-league/scores-fixtures'],
     ['Premier League', 'https://www.premierleague.com/en/matches']].forEach(function (l, i) {
      if (i) p.appendChild(document.createTextNode(' · '));
      var a = el('a', null, l[0]); a.href = l[1]; a.target = '_blank'; a.rel = 'noopener';
      p.appendChild(a);
    });
    wrap.appendChild(p);
    return wrap;
  }

  function renderUpdated() {
    updatedEl.textContent = '';
    if (!state.updatedAt) return;
    var when = state.updatedAt.toLocaleString(locale(), { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    var src = state.source === 'live' ? t('liveSrc') : state.source === 'stale' ? t('stale') : t('savedSrc');
    updatedEl.textContent = t('updated') + ': ' + when + ' (' + t('warsaw') + ') · ' + src;
  }

  function render() {
    panel.textContent = '';
    moreWrap.hidden = true;
    panel.setAttribute('aria-labelledby', 'fx-tab-' + state.tab);
    panel.setAttribute('data-tab', state.tab);
    if (!state.hasData) {
      panel.appendChild(fallbackState(state.loadFailed ? t('noData') : t('loading')));
      renderUpdated();
      return;
    }
    var list, extra = null;
    if (state.tab === 'results') {
      list = results();
    } else {
      list = upcoming(state.tab);
      if (state.tab === 'eng') {
        var last = all().filter(function (m) { return m.comp === 'eng' && isFinished(m); }).sort(function (a, b) { return -byTime(a, b); })[0];
        if (last) extra = last;
      }
    }
    if (!list.length && !extra) {
      panel.appendChild(fallbackState(state.tab === 'eng' ? t('noneEng') : t('none')));
    } else {
      var visible = state.tab === 'results' ? list : list.slice(0, state.shown);
      if (visible.length) panel.appendChild(group(visible));
      else if (state.tab === 'eng') panel.appendChild(el('p', 'fx-empty', t('noneEng')));
      if (extra) panel.appendChild(group([extra], t('latest')));
      if (state.tab !== 'results' && list.length > state.shown) moreWrap.hidden = false;
    }
    renderUpdated();
  }

  /* ---------- events ---------- */
  function selectTab(tab, focus) {
    state.tab = tab.getAttribute('data-fx-tab');
    state.shown = PAGE;
    tabs.forEach(function (b) { var on = b === tab; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
    if (focus) tab.focus();
    render();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (next) { e.preventDefault(); selectTab(next, true); }
    });
  });
  moreBtn.addEventListener('click', function () { state.shown += PAGE; render(); });
  document.addEventListener('grass:lang', function (e) { state.lang = e.detail === 'pl' ? 'pl' : 'en'; render(); });

  /* ---------- go ---------- */
  render(); // "Fixtures loading…"
  Promise.all([safe(loadBaked()), loadShowing()]).then(function (r) {
    if (r[0] === null && !state.hasData) state.loadFailed = false;
    render();
    return safe(loadLive());
  }).then(function () {
    panel.setAttribute('aria-busy', 'false');
    if (!state.hasData) state.loadFailed = true;
    render();
  });
})();
