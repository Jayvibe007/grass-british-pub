/* Grass British Pub – reliable in-page links and deep links.
 * Sections above a target can still grow after the browser jumps to a #hash (fixtures, the
 * Match Day gallery and other data load asynchronously; lazy content settles late). This keeps
 * the target aligned under the header while the layout settles, and stops as soon as the
 * visitor scrolls or taps. It also opens the right Chill Zone tab for #chill-tab-keepy etc. */
(function () {
  'use strict';
  var TAB_FOR = {
    'chill-tab-keepy': 'chill-tab-keepy', keepy: 'chill-tab-keepy', 'chill-panel-keepy': 'chill-tab-keepy',
    'chill-tab-penalty': 'chill-tab-penalty', penalty: 'chill-tab-penalty', 'chill-panel-penalty': 'chill-tab-penalty',
    'chill-tab-quiz': 'chill-tab-quiz', 'chill-panel-quiz': 'chill-tab-quiz'
  };
  var SETTLE_MS = 10000;
  var active = null; // { hash, until, lastTop, timer, ro }

  function decode(hash) {
    var id = String(hash || '').replace(/^#/, '');
    try { id = decodeURIComponent(id); } catch (e) {}
    return id;
  }

  function openTab(id) {
    var tabId = TAB_FOR[id];
    if (!tabId) return;
    var tab = document.getElementById(tabId);
    if (tab && tab.getAttribute('aria-selected') !== 'true') tab.click();
  }

  function targetFor(id) {
    if (!id) return null;
    if (id === 'tip' && document.getElementById('team')) return document.getElementById('team'); // #tip = team/tip module
    if (id === 'top') return document.getElementById('top') || document.body;
    var el = document.getElementById(id);
    if (TAB_FOR[id]) {
      var chill = document.getElementById('chill');
      if (chill) return chill;
    }
    if (!el) return null;
    // hidden targets (e.g. #predict before fixtures load): use the closest visible ancestor section
    var node = el;
    while (node && node !== document.body && (node.hidden || node.getClientRects().length === 0)) node = node.parentElement;
    return node && node !== document.body ? node : null;
  }

  function headerOffset() {
    var h = document.querySelector('.site-header');
    var hh = h ? h.getBoundingClientRect().height : 0;
    var pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    var off = Math.max(hh + 8, pad);
    // On phones the seasonal greeting banner is fixed just under the header and would cover the target.
    var banner = document.querySelector('.season-banner');
    if (banner) {
      var b = banner.getBoundingClientRect();
      if (b.height && b.top < window.innerHeight / 2) off = Math.max(off, b.bottom + 10);
    }
    return off;
  }

  function align(el) {
    var top = el.getBoundingClientRect().top + window.pageYOffset - headerOffset();
    var max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    top = Math.max(0, Math.min(Math.round(top), max));
    if (Math.abs(top - window.pageYOffset) < 2) return;
    var root = document.documentElement;
    var prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, top);
    root.style.scrollBehavior = prev;
  }

  function stop() {
    if (!active) return;
    clearTimeout(active.timer);
    clearInterval(active.iv);
    if (active.ro) active.ro.disconnect();
    active = null;
  }

  function tick() {
    if (!active) return;
    if (Date.now() > active.until) { stop(); return; }
    if (location.hash !== active.hash) { stop(); return; }
    var el = targetFor(decode(active.hash));
    if (el) align(el);
  }

  function start(hash) {
    stop();
    var id = decode(hash);
    if (!id || !targetFor(id) && !document.getElementById(id)) return;
    openTab(id);
    active = { hash: hash, until: Date.now() + SETTLE_MS };
    tick();
    active.iv = setInterval(tick, 150);
    if ('ResizeObserver' in window) {
      active.ro = new ResizeObserver(function () { tick(); });
      active.ro.observe(document.body);
    }
    active.timer = setTimeout(stop, SETTLE_MS + 50);
  }

  // Any manual scroll/tap by the visitor ends the automatic alignment.
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (ev) {
    window.addEventListener(ev, function (e) {
      if (!active) return;
      if (ev === 'pointerdown' || ev === 'touchstart') {
        var a = e.target && e.target.closest && e.target.closest('a[href^="#"]');
        if (a) return; // link taps start a new alignment instead
      }
      stop();
    }, { passive: true, capture: true });
  });

  window.addEventListener('hashchange', function () { start(location.hash); });

  // Same-page link to the current hash (no hashchange event): align again.
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (href.length < 2) return;
    setTimeout(function () { if (location.hash === href) start(href); }, 0);
  });

  if (location.hash) {
    if ('scrollRestoration' in history) { try { history.scrollRestoration = 'manual'; } catch (e) {} }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { start(location.hash); });
    else start(location.hash);
    window.addEventListener('load', function () { if (location.hash && !active) start(location.hash); else tick(); });
  }
})();
