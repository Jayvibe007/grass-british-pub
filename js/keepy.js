/* Grass British Pub – Keepy-uppy: an original, lightweight canvas football game (vanilla JS, no assets).
 * Tap/click the ball (or use arrow keys / space) to keep it in the air. Hitting the ball in its upper half
 * sends it up; hitting the left or right side steers it. Every 10 keep-ups a gold star appears: tap it for +5.
 * 45-second rounds, high score and games played kept in localStorage. Loaded lazily by js/extras.js. */
(function () {
  'use strict';
  var canvas = document.getElementById('keepy-canvas');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var stage = document.getElementById('keepy-stage');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var W = 420, H = 600, GROUND = 556;
  var ROUND_S = 45;
  var lang = document.documentElement.lang === 'pl' ? 'pl' : 'en';
  var T = {
    en: { title: 'Keepy-uppy', best: 'Best', score: 'Score', time: 'Time', taps: 'Keep-ups',
      intro: 'Keep the ball in the air for 45 seconds. Tap the ball to knock it up, and tap its sides to steer. Grab the gold stars for +5!',
      start: 'Start', again: 'Play again', over: 'Time!', ground: 'The ball hit the ground!', final: 'Your score', newBest: 'New best on this device! 🏆',
      paused: 'Paused', resume: 'Tap to continue', star: '+5' },
    pl: { title: 'Żonglerka', best: 'Rekord', score: 'Wynik', time: 'Czas', taps: 'Podbicia',
      intro: 'Utrzymaj piłkę w powietrzu przez 45 sekund. Dotknij piłki, aby ją podbić, a jej boków — aby nią sterować. Łap złote gwiazdki za +5!',
      start: 'Start', again: 'Zagraj ponownie', over: 'Koniec czasu!', ground: 'Piłka spadła na ziemię!', final: 'Twój wynik', newBest: 'Nowy rekord na tym urządzeniu! 🏆',
      paused: 'Pauza', resume: 'Dotknij, aby kontynuować', star: '+5' }
  };

  function best() { try { return +localStorage.getItem('grass-keepy-best') || 0; } catch (e) { return 0; } }
  function setBest(v) { try { localStorage.setItem('grass-keepy-best', String(v)); } catch (e) {} }

  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  function resize() {
    var cssW = stage.clientWidth || 360;
    cssW = Math.min(cssW, 460);
    var cssH = cssW * H / W;
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    draw();
  }

  var g = {};
  function reset(state) {
    g = {
      state: state || 'idle', // idle | play | paused | over
      ball: { x: W / 2, y: 250, vx: 0, vy: 0, r: 30, rot: 0 },
      score: 0, keepups: 0, time: ROUND_S, star: null, pops: [], parts: [],
      last: 0, groundHit: false, newBest: false, overAt: 0, flash: 0
    };
  }
  reset('idle');

  var GRAV = 1150;

  function serve() {
    var b = g.ball;
    b.x = W / 2; b.y = 230; b.vx = (Math.random() - 0.5) * 80; b.vy = -120;
  }

  function start() {
    reset('play');
    serve();
    g.last = performance.now();
    requestAnimationFrame(loop);
  }

  function endRound(ground) {
    g.state = 'over';
    g.groundHit = !!ground;
    g.overAt = performance.now();
    if (g.score > best()) { setBest(g.score); g.newBest = true; }
  }

  function pop(x, y, text, color) { g.pops.push({ x: x, y: y, text: text, color: color || '#e4c77f', life: 1 }); }

  function burst(x, y, color) {
    if (reduceMotion) return;
    for (var i = 0; i < 10; i++) {
      var a = Math.random() * Math.PI * 2, s = 80 + Math.random() * 160;
      g.parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.6, color: color });
    }
  }

  function spawnStar() {
    g.star = { x: 60 + Math.random() * (W - 120), y: 150 + Math.random() * 200, r: 22, life: 4.5, t: 0 };
  }

  function hitBall(px, py) {
    var b = g.ball;
    var dx = b.x - px, dy = b.y - py;
    var d = Math.sqrt(dx * dx + dy * dy);
    if (d > b.r + 34) return false; // generous touch area for fingers
    var nx = d ? dx / d : 0, ny = d ? dy / d : -1;
    // always give some lift; sideways component steers
    var lift = Math.max(0.35, -ny) + 0.55;
    b.vy = -560 - 120 * lift;
    b.vx = nx * 330 + b.vx * 0.2;
    b.vx = Math.max(-420, Math.min(420, b.vx));
    g.keepups++;
    g.score++;
    g.flash = 0.15;
    pop(b.x, b.y - b.r - 8, '+1');
    burst(px, py, 'rgba(246,240,225,.8)');
    if (g.keepups % 10 === 0 && !g.star) spawnStar();
    return true;
  }

  function hitStar(px, py) {
    var s = g.star;
    if (!s) return false;
    var dx = s.x - px, dy = s.y - py;
    if (Math.sqrt(dx * dx + dy * dy) > s.r + 22) return false;
    g.score += 5;
    pop(s.x, s.y, T[lang].star, '#ffd76a');
    burst(s.x, s.y, '#e4c77f');
    g.star = null;
    return true;
  }

  function pointer(e) {
    var rect = canvas.getBoundingClientRect();
    var px = (e.clientX - rect.left) * W / rect.width;
    var py = (e.clientY - rect.top) * H / rect.height;
    if (g.state === 'idle' || g.state === 'over') {
      if (g.state === 'over' && performance.now() - g.overAt < 500) return;
      start();
      return;
    }
    if (g.state === 'paused') { g.state = 'play'; g.last = performance.now(); requestAnimationFrame(loop); return; }
    if (hitStar(px, py)) return;
    hitBall(px, py);
  }
  canvas.addEventListener('pointerdown', function (e) { e.preventDefault(); canvas.focus({ preventScroll: true }); pointer(e); });

  // keyboard: arrows nudge the ball up and sideways, space/enter taps the centre of the ball
  canvas.tabIndex = 0;
  canvas.addEventListener('keydown', function (e) {
    var k = e.key;
    if ([' ', 'Enter', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown'].indexOf(k) === -1) return;
    e.preventDefault();
    if (g.state === 'idle' || (g.state === 'over' && performance.now() - g.overAt >= 500)) { start(); return; }
    if (g.state === 'paused') { g.state = 'play'; g.last = performance.now(); requestAnimationFrame(loop); return; }
    if (g.state !== 'play') return;
    var b = g.ball;
    if (k === 'ArrowLeft') { b.vx -= 160; b.vy = Math.min(b.vy, -380); g.keepups++; g.score++; pop(b.x, b.y - b.r - 8, '+1'); }
    else if (k === 'ArrowRight') { b.vx += 160; b.vy = Math.min(b.vy, -380); g.keepups++; g.score++; pop(b.x, b.y - b.r - 8, '+1'); }
    else { hitBall(b.x, b.y + b.r * 0.8); }
    if (g.star && (k === 'ArrowUp' || k === 's')) { /* stars are collected by touch/click only */ }
    if (g.keepups % 10 === 0 && !g.star) spawnStar();
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && g.state === 'play') { g.state = 'paused'; draw(); }
  });
  // pause when the game tab is hidden or the canvas scrolls out of view
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting && g.state === 'play') { g.state = 'paused'; draw(); }
    }).observe(canvas);
  }

  function loop(now) {
    if (g.state !== 'play') { draw(); return; }
    var dt = Math.min(0.033, (now - g.last) / 1000 || 0);
    g.last = now;
    update(dt);
    draw();
    if (g.state === 'play') requestAnimationFrame(loop);
  }

  function update(dt) {
    var b = g.ball;
    g.time -= dt;
    if (g.time <= 0) { g.time = 0; endRound(false); return; }
    b.vy += GRAV * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.rot += b.vx * dt * 0.01;
    if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.8; }
    if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * 0.8; }
    if (b.y < b.r + 64) { b.y = b.r + 64; b.vy = Math.abs(b.vy) * 0.6; }
    b.vx *= (1 - 0.25 * dt);
    if (b.y + b.r >= GROUND) {
      b.y = GROUND - b.r;
      // the ball bounces once on the ground? No: touching the grass ends the round.
      endRound(true);
      return;
    }
    if (g.star) { g.star.life -= dt; g.star.t += dt; if (g.star.life <= 0) g.star = null; }
    g.pops.forEach(function (p) { p.life -= dt * 1.2; p.y -= 40 * dt; });
    g.pops = g.pops.filter(function (p) { return p.life > 0; });
    g.parts.forEach(function (p) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; });
    g.parts = g.parts.filter(function (p) { return p.life > 0; });
    if (g.flash > 0) g.flash -= dt;
  }

  /* ---------- drawing ---------- */
  function drawPitch() {
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0b1f14'); sky.addColorStop(0.75, '#12301f'); sky.addColorStop(1, '#1b4332');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    // stands hint: bunting line
    ctx.strokeStyle = 'rgba(201,162,77,.35)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, 64); ctx.lineTo(W, 64); ctx.stroke();
    for (var i = 0; i < 14; i++) {
      var x = 8 + i * 31;
      ctx.fillStyle = i % 2 ? 'rgba(201,162,77,.55)' : 'rgba(246,240,225,.45)';
      ctx.beginPath(); ctx.moveTo(x, 64); ctx.lineTo(x + 20, 64); ctx.lineTo(x + 10, 80); ctx.closePath(); ctx.fill();
    }
    // grass stripes
    for (var s = 0; s < 6; s++) {
      ctx.fillStyle = s % 2 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.05)';
      ctx.fillRect(0, 90 + s * 78, W, 78);
    }
    // ground
    ctx.fillStyle = '#24563f'; ctx.fillRect(0, GROUND, W, H - GROUND);
    ctx.strokeStyle = 'rgba(246,240,225,.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, GROUND); ctx.lineTo(W, GROUND); ctx.stroke();
    // centre circle arc on the ground
    ctx.strokeStyle = 'rgba(246,240,225,.18)';
    ctx.beginPath(); ctx.ellipse(W / 2, GROUND + 4, 120, 22, 0, Math.PI, 2 * Math.PI); ctx.stroke();
  }

  function drawBall(b) {
    ctx.save();
    // shadow
    var sh = Math.max(0.12, 1 - (GROUND - b.y) / 500);
    ctx.fillStyle = 'rgba(0,0,0,' + (0.28 * sh).toFixed(3) + ')';
    ctx.beginPath(); ctx.ellipse(b.x, GROUND + 6, b.r * (0.6 + 0.4 * sh), 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(b.x, b.y); ctx.rotate(b.rot);
    ctx.beginPath(); ctx.arc(0, 0, b.r, 0, Math.PI * 2);
    ctx.fillStyle = '#f6f0e1'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#1b1915'; ctx.stroke();
    ctx.fillStyle = '#1b1915';
    function pent(cx, cy, r, rot) {
      ctx.beginPath();
      for (var i = 0; i < 5; i++) { var a = rot + i * Math.PI * 2 / 5 - Math.PI / 2; var x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.closePath(); ctx.fill();
    }
    pent(0, 0, b.r * 0.34, 0);
    for (var k = 0; k < 5; k++) {
      var a = k * Math.PI * 2 / 5 - Math.PI / 2;
      var px = Math.cos(a) * b.r * 0.78, py = Math.sin(a) * b.r * 0.78;
      ctx.strokeStyle = '#1b1915'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * b.r * 0.34, Math.sin(a) * b.r * 0.34); ctx.lineTo(px, py); ctx.stroke();
      pent(px, py, b.r * 0.2, a + Math.PI);
    }
    ctx.restore();
    if (g.flash > 0) {
      ctx.strokeStyle = 'rgba(228,199,127,' + (g.flash / 0.15 * 0.8).toFixed(2) + ')';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 8, 0, Math.PI * 2); ctx.stroke();
    }
  }

  function drawStar(s) {
    ctx.save();
    ctx.translate(s.x, s.y);
    var pulse = reduceMotion ? 1 : 1 + 0.08 * Math.sin(s.t * 6);
    ctx.scale(pulse, pulse);
    ctx.globalAlpha = s.life < 1 ? Math.max(0.2, s.life) : 1;
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var r = i % 2 ? s.r * 0.45 : s.r, a = -Math.PI / 2 + i * Math.PI / 5;
      var x = Math.cos(a) * r, y = Math.sin(a) * r;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = '#e4c77f'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#9a7830'; ctx.stroke();
    ctx.restore();
  }

  function hud() {
    var t = T[lang];
    ctx.fillStyle = 'rgba(7,21,13,.55)';
    ctx.fillRect(0, 0, W, 56);
    ctx.fillStyle = '#e4c77f';
    ctx.font = '600 13px Inter, system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left'; ctx.fillText(t.score.toUpperCase(), 16, 18);
    ctx.textAlign = 'center'; ctx.fillText(t.time.toUpperCase(), W / 2, 18);
    ctx.textAlign = 'right'; ctx.fillText(t.best.toUpperCase(), W - 16, 18);
    ctx.fillStyle = '#f6f0e1';
    ctx.font = '800 22px "Playfair Display", Georgia, serif';
    ctx.textAlign = 'left'; ctx.fillText(String(g.score), 16, 40);
    ctx.textAlign = 'center'; ctx.fillText(String(Math.ceil(g.time)), W / 2, 40);
    ctx.textAlign = 'right'; ctx.fillText(String(Math.max(best(), g.score)), W - 16, 40);
    // time bar
    ctx.fillStyle = 'rgba(246,240,225,.15)'; ctx.fillRect(0, 56, W, 4);
    ctx.fillStyle = g.time < 10 ? '#d9484f' : '#c9a24d'; ctx.fillRect(0, 56, W * g.time / ROUND_S, 4);
  }

  function panel(lines) {
    ctx.fillStyle = 'rgba(7,21,13,.78)';
    ctx.fillRect(24, 150, W - 48, 300);
    ctx.strokeStyle = 'rgba(201,162,77,.7)'; ctx.lineWidth = 1.5;
    ctx.strokeRect(24, 150, W - 48, 300);
    var y = 190;
    lines.forEach(function (ln) {
      ctx.fillStyle = ln.color || '#f6f0e1';
      ctx.font = ln.font;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (ln.wrap) {
        var words = ln.text.split(' '), line = '';
        words.forEach(function (w) {
          var test = line ? line + ' ' + w : w;
          if (ctx.measureText(test).width > W - 90 && line) { ctx.fillText(line, W / 2, y); y += ln.lh || 24; line = w; }
          else line = test;
        });
        ctx.fillText(line, W / 2, y); y += ln.lh || 24;
      } else { ctx.fillText(ln.text, W / 2, y); y += ln.lh || 34; }
    });
  }

  function button(label, y) {
    ctx.font = '700 15px Inter, system-ui, sans-serif';
    var w = Math.max(150, ctx.measureText(label.toUpperCase()).width + 48);
    var x = (W - w) / 2;
    var grd = ctx.createLinearGradient(x, y, x + w, y + 46);
    grd.addColorStop(0, '#e4c77f'); grd.addColorStop(1, '#c9a24d');
    ctx.fillStyle = grd;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, 46, 4); else ctx.rect(x, y, w, 46);
    ctx.fill();
    ctx.fillStyle = '#07150d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label.toUpperCase(), W / 2, y + 24);
  }

  function draw() {
    if (!ctx) return;
    var t = T[lang];
    drawPitch();
    if (g.state !== 'idle') drawBall(g.ball);
    if (g.star) drawStar(g.star);
    g.parts.forEach(function (p) { ctx.globalAlpha = Math.max(0, p.life / 0.6); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill(); });
    ctx.globalAlpha = 1;
    g.pops.forEach(function (p) { ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color; ctx.font = '800 20px "Playfair Display", Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText(p.text, p.x, p.y); });
    ctx.globalAlpha = 1;
    hud();

    if (g.state === 'idle') {
      // show a ball on the title screen
      drawBall({ x: W / 2, y: 500, r: 30, rot: 0.3 });
      panel([
        { text: t.title, font: '800 34px "Playfair Display", Georgia, serif', color: '#e4c77f', lh: 44 },
        { text: t.intro, font: '500 15px Inter, system-ui, sans-serif', wrap: true, lh: 22 }
      ]);
      button(t.start, 380);
    } else if (g.state === 'over') {
      var lines = [
        { text: g.groundHit ? t.ground : t.over, font: '700 20px Inter, system-ui, sans-serif', color: '#e4c77f', lh: 40 },
        { text: t.final, font: '500 14px Inter, system-ui, sans-serif', lh: 22 },
        { text: String(g.score), font: '800 60px "Playfair Display", Georgia, serif', lh: 64 }
      ];
      if (g.newBest) lines.push({ text: t.newBest, font: '600 15px Inter, system-ui, sans-serif', color: '#e4c77f', lh: 26 });
      else lines.push({ text: t.best + ': ' + best(), font: '500 15px Inter, system-ui, sans-serif', lh: 26 });
      panel(lines);
      button(t.again, 380);
    } else if (g.state === 'paused') {
      panel([{ text: t.paused, font: '800 34px "Playfair Display", Georgia, serif', color: '#e4c77f', lh: 60 },
        { text: t.resume, font: '500 16px Inter, system-ui, sans-serif' }]);
    }
  }

  window.addEventListener('resize', resize);
  document.addEventListener('grass:lang', function (e) { lang = e.detail === 'pl' ? 'pl' : 'en'; draw(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { draw(); });
  resize();

  // test hook (read-only state) for automated checks
  window.GrassKeepy = { state: function () { return { state: g.state, score: g.score, time: g.time, ball: { x: g.ball.x, y: g.ball.y }, star: g.star ? { x: g.star.x, y: g.star.y } : null, W: W, H: H }; } };
})();
