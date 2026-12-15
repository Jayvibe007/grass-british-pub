/* Grass British Pub – "Match Day at Grass" gallery
 * Reads data/matchday.json, builds a masonry grid and a lightbox (arrows, keyboard, swipe, Esc).
 * To add photos/clips: drop files in assets/matchday/ and edit data/matchday.json (see README.md).
 */
(function () {
  'use strict';

  var grid = document.getElementById('md-grid');
  if (!grid) return;

  var latestEl = document.getElementById('md-latest');
  var stateEl = document.getElementById('md-state');
  var moreWrap = document.getElementById('md-more');
  var moreBtn = document.getElementById('md-more-btn');

  var lb = document.getElementById('lb');
  var lbMedia = document.getElementById('lb-media');
  var lbCaption = document.getElementById('lb-caption');
  var lbCounter = document.getElementById('lb-counter');
  var lbClose = document.getElementById('lb-close');
  var lbPrev = document.getElementById('lb-prev');
  var lbNext = document.getElementById('lb-next');

  var T = {
    en: {
      latest: 'Latest from match day', archive: 'From our archive',
      empty: 'New match-day photos are on the way — see tonight’s vibe on Instagram.',
      error: 'The match-day gallery couldn’t be loaded — see our Instagram for the latest.',
      photo: 'Photo', video: 'Video', of: 'of', open: 'Open',
      close: 'Close', prev: 'Previous', next: 'Next', viewer: 'Match-day photo viewer',
      months: null
    },
    pl: {
      latest: 'Najnowsze z dnia meczowego', archive: 'Z naszego archiwum',
      empty: 'Nowe zdjęcia z dni meczowych już wkrótce — zobacz dzisiejszy klimat na Instagramie.',
      error: 'Nie udało się wczytać galerii dnia meczowego — zajrzyj na nasz Instagram.',
      photo: 'Zdjęcie', video: 'Wideo', of: 'z', open: 'Otwórz',
      close: 'Zamknij', prev: 'Poprzednie', next: 'Następne', viewer: 'Przeglądarka zdjęć z dnia meczowego'
    }
  };

  var lang = document.documentElement.lang === 'pl' ? 'pl' : 'en';
  var items = [];
  var status = 'loading'; // loading | ok | empty | error
  var visibleCount = initialCount();
  var current = -1;
  var lastFocus = null;

  function t(k) { return T[lang][k]; }
  function initialCount() { return window.innerWidth <= 700 ? 6 : 9; }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  function localized(v) {
    if (v == null) return '';
    if (typeof v === 'string') return v;
    return v[lang] || v.en || '';
  }
  function parseDate(s) {
    if (!s || typeof s !== 'string') return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
    if (!m) return null;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return isNaN(d) ? null : d;
  }
  function formatDate(d) {
    return d.toLocaleDateString(lang === 'pl' ? 'pl-PL' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  }

  function normalize(raw, index) {
    if (!raw || !raw.src) return null;
    var type = raw.type === 'video' ? 'video' : 'photo';
    return {
      type: type, src: String(raw.src), poster: raw.poster ? String(raw.poster) : null,
      caption: raw.caption || '', date: parseDate(raw.date), match: raw.match || null,
      w: raw.width || null, h: raw.height || null, order: index
    };
  }

  function sortItems(list) {
    // dated items first, newest date first; undated items afterwards in file order
    return list.slice().sort(function (a, b) {
      if (a.date && b.date) return (b.date - a.date) || (a.order - b.order);
      if (a.date) return -1;
      if (b.date) return 1;
      return a.order - b.order;
    });
  }

  function metaText(item) {
    var parts = [];
    var match = localized(item.match);
    if (match) parts.push(match);
    parts.push(item.date ? formatDate(item.date) : t('archive'));
    return parts.join(' · ');
  }

  /* ---------- grid ---------- */
  function mediaFor(item, inLightbox) {
    if (item.type === 'video') {
      var v = document.createElement('video');
      v.src = item.src;
      if (item.poster) v.poster = item.poster;
      v.muted = true; v.defaultMuted = true;
      v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
      v.preload = inLightbox ? 'metadata' : 'none';
      if (inLightbox) { v.controls = true; v.loop = true; }
      return v;
    }
    var img = document.createElement('img');
    img.src = item.src;
    img.alt = localized(item.caption) || '';
    img.loading = inLightbox ? 'eager' : 'lazy';
    img.decoding = 'async';
    if (item.w && item.h) { img.width = item.w; img.height = item.h; }
    return img;
  }

  function card(item, i) {
    var fig = el('figure', 'md-item' + (item.type === 'video' ? ' is-video' : ''));
    var btn = el('button', 'md-open');
    btn.type = 'button';
    btn.setAttribute('aria-label', t('open') + ': ' + (localized(item.caption) || (item.type === 'video' ? t('video') : t('photo'))));
    btn.appendChild(mediaFor(item, false));
    if (item.type === 'video') {
      var play = el('span', 'md-play');
      play.setAttribute('aria-hidden', 'true');
      play.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';
      btn.appendChild(play);
    }
    btn.addEventListener('click', function () { openLightbox(i, btn); });
    fig.appendChild(btn);
    var cap = el('figcaption', 'md-caption');
    var c = localized(item.caption);
    if (c) cap.appendChild(el('span', 'md-caption-text', c));
    cap.appendChild(el('span', 'md-caption-meta', metaText(item)));
    fig.appendChild(cap);
    return fig;
  }

  function renderLatest() {
    if (!items.length) { latestEl.hidden = true; return; }
    var newest = items[0];
    latestEl.textContent = newest.date ? t('latest') + ': ' + formatDate(newest.date) : t('archive');
    latestEl.hidden = false;
  }

  function render() {
    Array.prototype.slice.call(grid.querySelectorAll('.md-item:not(.md-noscript)')).forEach(function (n) { n.remove(); });
    renderLatest();
    if (status === 'error' || status === 'empty' || !items.length) {
      stateEl.textContent = status === 'error' ? t('error') : t('empty');
      stateEl.hidden = status === 'loading';
      moreWrap.hidden = true;
      return;
    }
    stateEl.hidden = true;
    items.slice(0, visibleCount).forEach(function (item, i) { grid.appendChild(card(item, i)); });
    moreWrap.hidden = items.length <= visibleCount;
  }

  moreBtn.addEventListener('click', function () {
    var before = visibleCount;
    visibleCount = items.length;
    render();
    var next = grid.querySelectorAll('.md-item')[before];
    if (next) { var b = next.querySelector('.md-open'); if (b) b.focus({ preventScroll: true }); }
  });

  /* ---------- lightbox ---------- */
  function updateLabels() {
    lb.setAttribute('aria-label', t('viewer'));
    lbClose.setAttribute('aria-label', t('close'));
    lbPrev.setAttribute('aria-label', t('prev'));
    lbNext.setAttribute('aria-label', t('next'));
  }

  function showCurrent() {
    var item = items[current];
    if (!item) return;
    var oldVideo = lbMedia.querySelector('video');
    if (oldVideo) { try { oldVideo.pause(); } catch (e) {} }
    lbMedia.textContent = '';
    var media = mediaFor(item, true);
    lbMedia.appendChild(media);
    if (item.type === 'video') {
      var p = media.play();
      if (p && p.catch) p.catch(function () {});
    }
    lbCaption.textContent = '';
    var c = localized(item.caption);
    if (c) lbCaption.appendChild(el('span', 'lb-caption-text', c));
    lbCaption.appendChild(el('span', 'lb-caption-meta', metaText(item)));
    lbCounter.textContent = (current + 1) + ' ' + t('of') + ' ' + items.length;
    var many = items.length > 1;
    lbPrev.hidden = !many; lbNext.hidden = !many;
  }

  function openLightbox(i, opener) {
    current = i;
    lastFocus = opener || document.activeElement;
    lb.hidden = false;
    document.documentElement.classList.add('lb-open');
    showCurrent();
    lbClose.focus({ preventScroll: true });
  }
  function closeLightbox() {
    var v = lbMedia.querySelector('video');
    if (v) { try { v.pause(); } catch (e) {} }
    lb.hidden = true;
    lbMedia.textContent = '';
    document.documentElement.classList.remove('lb-open');
    current = -1;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  function step(delta) {
    if (current < 0 || !items.length) return;
    current = (current + delta + items.length) % items.length;
    showCurrent();
  }

  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', function () { step(-1); });
  lbNext.addEventListener('click', function () { step(1); });
  lb.addEventListener('click', function (e) {
    if (e.target === lb || e.target === lb.querySelector('.lb-stage')) closeLightbox();
  });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    else if (e.key === 'Tab') {
      // keep focus inside the dialog
      var f = [lbClose, lbPrev, lbNext].concat(Array.prototype.slice.call(lbMedia.querySelectorAll('video[controls]')))
        .filter(function (n) { return !n.hidden; });
      var idx = f.indexOf(document.activeElement);
      if (e.shiftKey && idx <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && (idx === f.length - 1 || idx === -1)) { e.preventDefault(); f[0].focus(); }
    }
  });

  // swipe (touch / pen) on the stage
  var sx = null, sy = null, st = 0;
  var stage = document.getElementById('lb-stage');
  stage.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') return;
    sx = e.clientX; sy = e.clientY; st = Date.now();
  });
  stage.addEventListener('pointerup', function (e) {
    if (sx === null) return;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    sx = null;
    if (Date.now() - st > 800) return;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1);
    else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.3) closeLightbox(); // swipe down to close
  });
  stage.addEventListener('pointercancel', function () { sx = null; });

  /* ---------- language ---------- */
  document.addEventListener('grass:lang', function (e) {
    lang = e.detail === 'pl' ? 'pl' : 'en';
    updateLabels();
    render();
    if (!lb.hidden) showCurrent();
  });

  /* ---------- load ---------- */
  updateLabels();
  fetch('data/matchday.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (d) {
      var raw = Array.isArray(d) ? d : (d && Array.isArray(d.items) ? d.items : []);
      items = sortItems(raw.map(normalize).filter(Boolean));
      status = items.length ? 'ok' : 'empty';
      render();
    })
    .catch(function () { status = 'error'; render(); });
})();
