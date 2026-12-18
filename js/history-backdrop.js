/* Grass British Pub – historical football "moving images" backdrop.
 * Public-domain archive photos (data/history-backdrop.json) are shuffled on every load,
 * crossfade every ~14 s with a slow Ken Burns pan & zoom (transform only, GPU-composited).
 * Slides 2..N load after the first paint. prefers-reduced-motion: one static random photo. */
(function () {
  'use strict';
  var DATA = 'data/history-backdrop.json';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  var root = document.documentElement;
  var lang = function () { return root.lang === 'pl' ? 'pl' : 'en'; };
  var state = { list: [], order: [], idx: 0, slides: [], active: 0, current: null, timer: null, cfg: {} };

  var T = {
    en: { credit: 'Backdrop: public-domain historical football photographs from', moment: 'Moment on backdrop' },
    pl: { credit: 'Tło: historyczne zdjęcia piłkarskie z domeny publicznej, źródło:', moment: 'Chwila w tle' }
  };

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function kb() {
    // random slow pan direction
    var dirs = [[-1.6, -1.1], [1.6, -1.1], [-1.6, 1.1], [1.6, 1.1], [0, -1.4], [0, 1.4]];
    var d = dirs[Math.floor(Math.random() * dirs.length)];
    var zoomIn = Math.random() < 0.5;
    return { from: zoomIn ? 1.04 : 1.12, to: zoomIn ? 1.12 : 1.04, x: d[0], y: d[1], sign: zoomIn ? 1 : -1 };
  }

  function animate(slide) {
    if (reduce && reduce.matches) { slide.style.transform = ''; return; }
    if (slide._anim) { try { slide._anim.cancel(); } catch (e) {} }
    var k = kb();
    var a = 'translate3d(0,0,0) scale(' + k.from + ')';
    var b = 'translate3d(' + (k.sign * k.x) + '%, ' + (k.sign * k.y) + '%, 0) scale(' + k.to + ')';
    if (slide.animate) {
      slide._anim = slide.animate([{ transform: a }, { transform: b }], { duration: (state.cfg.intervalMs || 14000) + (state.cfg.crossfadeMs || 2600) + 1500, easing: 'linear', fill: 'forwards' });
    } else {
      slide.style.transition = 'opacity ' + ((state.cfg.crossfadeMs || 2600) / 1000) + 's ease-in-out, transform 18s linear';
      slide.style.transform = a;
      requestAnimationFrame(function () { slide.style.transform = b; });
    }
  }

  function load(img, cb) {
    var im = new Image();
    im.onload = function () { img.style.backgroundImage = 'url("' + img.getAttribute('data-src') + '")'; cb && cb(); };
    im.onerror = function () { cb && cb(true); };
    im.src = img.getAttribute('data-src');
  }

  function credit() {
    var foot = document.querySelector('.site-footer .footer-inner') || document.querySelector('.site-footer');
    if (!foot) return;
    var p = foot.querySelector('.hb-credit');
    if (!p) { p = document.createElement('p'); p.className = 'hb-credit'; foot.appendChild(p); }
    var L = T[lang()];
    var m = state.current;
    p.textContent = '';
    p.appendChild(document.createTextNode(L.credit + ' '));
    var a = document.createElement('a');
    a.href = 'https://commons.wikimedia.org/wiki/Category:Association_football'; a.target = '_blank'; a.rel = 'noopener';
    a.textContent = 'Wikimedia Commons';
    if (m) a.href = m.commonsUrl;
    p.appendChild(a);
    p.appendChild(document.createTextNode('. '));
    if (m) {
      var s = document.createElement('span'); s.className = 'hb-moment';
      s.textContent = L.moment + ': ' + ((m.moment && m.moment[lang()]) || m.commonsTitle);
      p.appendChild(s);
      p.appendChild(document.createTextNode(' · ' + m.license));
    }
  }

  function show(slide, item, first) {
    slide.setAttribute('data-src', item.src);
    load(slide, function (err) {
      if (err) return;
      var prev = state.slides[state.active];
      slide.classList.add('is-on');
      animate(slide);
      if (prev && prev !== slide) {
        prev.classList.remove('is-on');
        setTimeout(function () { if (prev._anim) { try { prev._anim.cancel(); } catch (e) {} } }, (state.cfg.crossfadeMs || 2600) + 200);
      }
      state.active = state.slides.indexOf(slide);
      state.current = item;
      state.wrap.classList.add('is-ready');
      root.classList.add('hb-on');
      credit();
    });
  }

  function next() {
    state.idx = (state.idx + 1) % state.order.length;
    var item = state.list[state.order[state.idx]];
    var idle = state.slides[1 - state.active];
    show(idle, item);
  }

  function startTimer() {
    clearInterval(state.timer);
    if (reduce && reduce.matches) return;
    if (state.order.length < 2) return;
    state.timer = setInterval(function () { if (!document.hidden) next(); }, state.cfg.intervalMs || 14000);
  }

  function preloadRest() {
    var rest = state.order.slice(1);
    var i = 0;
    (function step() {
      if (i >= rest.length) return;
      var im = new Image();
      im.onload = im.onerror = function () { i++; setTimeout(step, 250); };
      im.src = state.list[rest[i]].src;
    })();
  }

  function init(cfg) {
    state.cfg = cfg;
    state.list = (cfg.images || []).filter(function (x) { return x && x.src; });
    if (!state.list.length) return;
    state.order = shuffle(state.list.map(function (_, i) { return i; }));
    var wrap = document.createElement('div');
    wrap.className = 'hb'; wrap.id = 'history-backdrop'; wrap.setAttribute('aria-hidden', 'true');
    for (var s = 0; s < 2; s++) { var d = document.createElement('div'); d.className = 'hb-slide'; wrap.appendChild(d); state.slides.push(d); }
    var tint = document.createElement('div'); tint.className = 'hb-tint'; wrap.appendChild(tint);
    document.body.insertBefore(wrap, document.body.firstChild);
    state.wrap = wrap;
    show(state.slides[0], state.list[state.order[0]], true);
    startTimer();
    var later = function () { setTimeout(preloadRest, 1200); };
    if (document.readyState === 'complete') later(); else window.addEventListener('load', later);
    document.addEventListener('grass:lang', credit);
    new MutationObserver(credit).observe(root, { attributes: true, attributeFilter: ['lang'] });
    if (reduce && reduce.addEventListener) reduce.addEventListener('change', startTimer);
    window.GrassHistoryBackdrop = { next: next, state: state };
  }

  function boot() {
    fetch(DATA, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(init).catch(function () {});
  }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
