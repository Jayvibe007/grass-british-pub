#!/usr/bin/env node
/*
 * Refreshes data/fixtures.json from TheSportsDB (public test key "123", no secrets).
 * Used by .github/workflows/update-fixtures.yml, and can be run by hand:  node scripts/update-fixtures.mjs
 *
 * Collected (English football only):
 *   - Premier League: last played round + the next four rounds
 *   - Champions League: matches of English clubs, previous / current / next round
 *   - England national team: next match(es), last result and the rest of that round
 *   - Lechia Gdańsk (local team section): next and last matches, stored separately as "lechia"
 * If nothing sensible comes back the existing file is left untouched and the script exits non-zero.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const API = 'https://www.thesportsdb.com/api/v1/json/123';
const IDS = { pl: '4328', ucl: '4480', engTeam: '133914', lechia: '135299' };
const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'fixtures.json');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const failedRequests = [];

async function api(path) {
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const res = await fetch(`${API}/${path}`, { headers: { accept: 'application/json' } });
      if (res.ok) {
        const data = await res.json();
        await sleep(2600); // stay below the free-tier rate limit
        return Object.values(data).find(Array.isArray) || [];
      }
      console.warn(`  ${path} -> HTTP ${res.status}`);
      if (res.status === 429) await sleep(20000 * attempt); // rate limited: back off
    } catch (e) {
      console.warn(`  ${path} -> ${e.message}`);
    }
    await sleep(3000 * attempt);
  }
  failedRequests.push(path);
  return [];
}

const FINISHED = new Set(['FT', 'AET', 'PEN', 'AWD', 'WO']);

// Keep this in sync with normalize() in js/fixtures.js
function safeVideo(u) {
  if (!u || typeof u !== 'string') return null;
  u = u.trim();
  if (u && !/^https?:\/\//i.test(u)) u = 'https://' + u;
  return /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//i.test(u) ? u.replace(/^http:/i, 'https:') : null;
}

function normalize(e, comp) {
  const num = (v) => (v === null || v === undefined || v === '' ? null : Number(v));
  const badge = (u) => (u ? u.replace(/\/(tiny|small|medium)$/, '') + '/tiny' : null);
  return {
    id: String(e.idEvent),
    comp, // 'pl' | 'ucl' | 'eng'
    league: e.strLeague || '',
    round: num(e.intRound),
    ts: e.strTimestamp ? e.strTimestamp.replace(' ', 'T').replace(/Z?$/, 'Z') : null, // API timestamps are UTC
    home: e.strHomeTeam,
    away: e.strAwayTeam,
    homeBadge: badge(e.strHomeTeamBadge),
    awayBadge: badge(e.strAwayTeamBadge),
    hs: num(e.intHomeScore),
    as: num(e.intAwayScore),
    status: e.strStatus || 'NS',
    postponed: String(e.strPostponed || '').toLowerCase() === 'yes',
    venue: e.strVenue || null,
    video: safeVideo(e.strVideo),
  };
}

const valid = (m) => m.ts && m.home && m.away && !Number.isNaN(Date.parse(m.ts));

async function main() {
  const matches = new Map();
  const add = (events, comp, filter = () => true) => {
    for (const e of events) {
      const m = normalize(e, comp);
      if (valid(m) && filter(m)) matches.set(`${comp}:${m.id}`, m);
    }
  };

  // --- Premier League ---
  console.log('Premier League…');
  const plNext = await api(`eventsnextleague.php?id=${IDS.pl}`);
  const plPast = await api(`eventspastleague.php?id=${IDS.pl}`);
  const ref = plNext[0] || plPast[0];
  if (!ref) throw new Error('No Premier League reference event returned');
  const season = ref.strSeason;
  const nextRound = plNext[0] ? Number(plNext[0].intRound) : Number(plPast[0].intRound) + 1;
  for (let r = nextRound - 1; r <= nextRound + 3; r++) {
    if (r < 1) continue;
    add(await api(`eventsround.php?id=${IDS.pl}&r=${r}&s=${season}`), 'pl');
  }
  const plTeams = new Set([...matches.values()].flatMap((m) => [m.home, m.away]));

  // --- Champions League, English clubs only ---
  console.log('Champions League…');
  const uclNext = await api(`eventsnextleague.php?id=${IDS.ucl}`);
  const uclPast = await api(`eventspastleague.php?id=${IDS.ucl}`);
  const uref = uclNext[0] || uclPast[0];
  if (uref) {
    const uSeason = uref.strSeason;
    const uRound = Number(uclNext[0] ? uclNext[0].intRound : uclPast[0].intRound);
    const rounds = new Set([uRound - 1, uRound, uRound + 1].filter((r) => r > 0));
    if (uclNext[0] && uclPast[0]) rounds.add(Number(uclPast[0].intRound));
    for (const r of rounds) {
      add(await api(`eventsround.php?id=${IDS.ucl}&r=${r}&s=${uSeason}`), 'ucl',
        (m) => plTeams.has(m.home) || plTeams.has(m.away));
    }
  }

  // --- England national team ---
  console.log('England…');
  const engNext = await api(`eventsnext.php?id=${IDS.engTeam}`);
  const engLast = await api(`eventslast.php?id=${IDS.engTeam}`);
  const isEng = (m) => m.home === 'England' || m.away === 'England';
  add(engNext, 'eng', isEng);
  add(engLast, 'eng', isEng);
  const seen = new Set();
  const roundsToFetch = [];
  for (const e of [...engNext, ...engLast]) {
    if (!e.idLeague) continue;
    const r = Number(e.intRound);
    // the "last" endpoint can lag behind by a match, so also look at the following round of group-stage style leagues
    for (const rr of e.idEvent && engLast.includes(e) && r > 0 ? [r, r + 1] : [r]) roundsToFetch.push([e.idLeague, rr, e.strSeason]);
  }
  for (const [lg, r, s] of roundsToFetch) {
    const key = `${lg}:${r}:${s}`;
    if (seen.has(key)) continue;
    seen.add(key);
    add(await api(`eventsround.php?id=${lg}&r=${r}&s=${s}`), 'eng', isEng);
  }

  // --- Lechia Gdańsk (kept apart from the English football lists) ---
  console.log('Lechia Gdańsk…');
  const lechia = new Map();
  const isLechia = (m) => /lechia/i.test(m.home || '') || /lechia/i.test(m.away || '');
  const lechiaFailedBefore = failedRequests.length;
  const lNext = await api(`eventsnext.php?id=${IDS.lechia}`);
  const lLast = await api(`eventslast.php?id=${IDS.lechia}`);
  for (const e of [...lNext, ...lLast]) {
    const m = normalize(e, 'lechia');
    if (valid(m) && isLechia(m)) lechia.set(m.id, m);
  }
  // look at the following rounds of Lechia's league so the section can show a few upcoming matches
  const lRef = lNext[0] || lLast[0];
  if (lRef && lRef.idLeague) {
    const lRound = Number(lRef.intRound) || 0;
    const rounds = lNext[0] ? [lRound, lRound + 1, lRound + 2, lRound + 3] : [lRound, lRound + 1, lRound + 2];
    for (const r of rounds) {
      if (r < 1) continue;
      for (const e of await api(`eventsround.php?id=${lRef.idLeague}&r=${r}&s=${lRef.strSeason}`)) {
        const m = normalize(e, 'lechia');
        if (valid(m) && isLechia(m)) lechia.set(m.id, m);
      }
    }
  }
  let lechiaList = [...lechia.values()].sort((a, b) => a.ts.localeCompare(b.ts) || a.id.localeCompare(b.id));

  const list = [...matches.values()].sort((a, b) => a.ts.localeCompare(b.ts) || a.id.localeCompare(b.id));
  const counts = { pl: 0, ucl: 0, eng: 0 };
  list.forEach((m) => counts[m.comp]++);
  console.log('Collected', counts, 'lechia:', lechiaList.length);
  if (counts.pl < 10) throw new Error('Too few Premier League matches; keeping the existing data file');

  let previousFile = {};
  try { previousFile = JSON.parse(await readFile(OUT, 'utf8')); } catch (e) {}
  // Lechia: if its requests failed, keep upcoming Lechia matches from the previous file
  const prevLechia = Array.isArray(previousFile.lechia) ? previousFile.lechia : [];
  if (!lechiaList.length || failedRequests.length > lechiaFailedBefore) {
    const have = new Set(lechiaList.map((m) => m.id));
    const cutoff = Date.now() - 3 * 3600 * 1000;
    const kept = prevLechia.filter((m) => !have.has(m.id) && Date.parse(m.ts) > cutoff && !FINISHED.has(m.status));
    if (kept.length) console.warn(`Keeping ${kept.length} upcoming Lechia match(es) from the previous file`);
    lechiaList = [...lechiaList, ...kept].sort((a, b) => a.ts.localeCompare(b.ts) || a.id.localeCompare(b.id));
  }

  const out = {
    generatedAt: new Date().toISOString(),
    source: 'TheSportsDB (https://www.thesportsdb.com)',
    timezoneNote: 'ts values are UTC ISO timestamps; the website converts them to Europe/Warsaw',
    matches: list,
    lechia: lechiaList,
  };
  // If some requests failed (e.g. rate limiting), don't silently drop matches that were in the previous file
  // and haven't been played yet.
  if (failedRequests.length) {
    let previous = Array.isArray(previousFile.matches) ? previousFile.matches : [];
    const have = new Set(list.map((m) => `${m.comp}:${m.id}`));
    const cutoff = Date.now() - 3 * 3600 * 1000;
    const kept = previous.filter((m) => !have.has(`${m.comp}:${m.id}`) && Date.parse(m.ts) > cutoff && !FINISHED.has(m.status));
    if (kept.length) {
      console.warn(`Keeping ${kept.length} upcoming match(es) from the previous file because these requests failed: ${failedRequests.join(', ')}`);
      list.push(...kept);
      list.sort((a, b) => a.ts.localeCompare(b.ts) || a.id.localeCompare(b.id));
      out.matches = list;
    }
  }

  await mkdir(dirname(OUT), { recursive: true });
  await writeFile(OUT, JSON.stringify(out, null, 1) + '\n');
  console.log('Wrote', OUT, failedRequests.length ? `(${failedRequests.length} request(s) failed)` : '');
}

main().catch((e) => { console.error('FAILED:', e.message); process.exit(1); });
