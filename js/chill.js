/* Grass British Pub – Chill Zone: pub quiz + penalty shootout (vanilla JS, EN/PL) */
(function () {
  'use strict';

  var quizRoot = document.getElementById('quiz');
  var penRoot = document.getElementById('penalty');
  if (!quizRoot && !penRoot) return;

  var lang = document.documentElement.lang === 'pl' ? 'pl' : 'en';
  function L(v) { return v && typeof v === 'object' && !Array.isArray(v) ? (v[lang] || v.en) : v; }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ======================= QUIZ ======================= */
  /* Facts checked against Wikipedia / FIFA / Guinness / Scotch Whisky Association pages (see NOTES.md). */
  var QUESTIONS = [
    { q: { en: 'How many players does each team have on the pitch at the start of a football match?', pl: 'Ilu zawodników każdej drużyny jest na boisku na początku meczu piłkarskiego?' },
      a: [{ en: '11', pl: '11' }, { en: '10', pl: '10' }, { en: '9', pl: '9' }, { en: '12', pl: '12' }], c: 0 },
    { q: { en: 'Which country hosted and won the first FIFA World Cup in 1930?', pl: 'Który kraj był gospodarzem i zwycięzcą pierwszych mistrzostw świata w 1930 roku?' },
      a: [{ en: 'Uruguay', pl: 'Urugwaj' }, { en: 'Brazil', pl: 'Brazylia' }, { en: 'Italy', pl: 'Włochy' }, { en: 'Argentina', pl: 'Argentyna' }], c: 0 },
    { q: { en: 'Which country has won the men’s FIFA World Cup the most times?', pl: 'Który kraj najczęściej wygrywał mistrzostwa świata mężczyzn?' },
      a: [{ en: 'Brazil', pl: 'Brazylia' }, { en: 'Germany', pl: 'Niemcy' }, { en: 'Italy', pl: 'Włochy' }, { en: 'Argentina', pl: 'Argentyna' }], c: 0 },
    { q: { en: 'England won the men’s FIFA World Cup in which year?', pl: 'W którym roku Anglia zdobyła mistrzostwo świata mężczyzn?' },
      a: [{ en: '1966', pl: '1966' }, { en: '1970', pl: '1970' }, { en: '1958', pl: '1958' }, { en: '1982', pl: '1982' }], c: 0 },
    { q: { en: 'In which English city is Anfield, the home of Liverpool FC?', pl: 'W którym angielskim mieście znajduje się Anfield, stadion Liverpoolu?' },
      a: [{ en: 'Liverpool', pl: 'Liverpool' }, { en: 'Manchester', pl: 'Manchester' }, { en: 'London', pl: 'Londyn' }, { en: 'Leeds', pl: 'Leeds' }], c: 0 },
    { q: { en: 'Which London club plays its home matches at Stamford Bridge?', pl: 'Który londyński klub rozgrywa mecze domowe na Stamford Bridge?' },
      a: [{ en: 'Chelsea', pl: 'Chelsea' }, { en: 'Arsenal', pl: 'Arsenal' }, { en: 'Tottenham Hotspur', pl: 'Tottenham Hotspur' }, { en: 'West Ham United', pl: 'West Ham United' }], c: 0 },
    { q: { en: 'What is a hat-trick in football?', pl: 'Czym jest hat-trick w piłce nożnej?' },
      a: [{ en: 'Three goals scored by one player in one match', pl: 'Trzy gole jednego zawodnika w jednym meczu' }, { en: 'Three saves by the goalkeeper', pl: 'Trzy obrony bramkarza' }, { en: 'Three corners in a row', pl: 'Trzy rzuty rożne z rzędu' }, { en: 'Three yellow cards', pl: 'Trzy żółte kartki' }], c: 0 },
    { q: { en: 'What does a referee show to send a player off?', pl: 'Co pokazuje sędzia, aby wykluczyć zawodnika z gry?' },
      a: [{ en: 'A red card', pl: 'Czerwoną kartkę' }, { en: 'A yellow card', pl: 'Żółtą kartkę' }, { en: 'A green card', pl: 'Zieloną kartkę' }, { en: 'A blue card', pl: 'Niebieską kartkę' }], c: 0 },
    { q: { en: 'How long is a football match in normal time, not counting added time?', pl: 'Ile trwa mecz piłkarski w regulaminowym czasie, bez doliczonego czasu?' },
      a: [{ en: '90 minutes', pl: '90 minut' }, { en: '80 minutes', pl: '80 minut' }, { en: '60 minutes', pl: '60 minut' }, { en: '120 minutes', pl: '120 minut' }], c: 0 },
    { q: { en: 'How many points does a team get for winning a league match?', pl: 'Ile punktów dostaje drużyna za wygrany mecz ligowy?' },
      a: [{ en: '3', pl: '3' }, { en: '2', pl: '2' }, { en: '1', pl: '1' }, { en: '4', pl: '4' }], c: 0 },
    { q: { en: 'In which city is the Guinness brewery at St James’s Gate?', pl: 'W którym mieście znajduje się browar Guinness przy St James’s Gate?' },
      a: [{ en: 'Dublin', pl: 'Dublin' }, { en: 'Cork', pl: 'Cork' }, { en: 'Belfast', pl: 'Belfast' }, { en: 'Galway', pl: 'Galway' }], c: 0 },
    { q: { en: 'In what year was the Guinness brewery founded?', pl: 'W którym roku powstał browar Guinness?' },
      a: [{ en: '1759', pl: '1759' }, { en: '1859', pl: '1859' }, { en: '1690', pl: '1690' }, { en: '1901', pl: '1901' }], c: 0 },
    { q: { en: 'Who founded the Guinness brewery?', pl: 'Kto założył browar Guinness?' },
      a: [{ en: 'Arthur Guinness', pl: 'Arthur Guinness' }, { en: 'Benjamin Guinness', pl: 'Benjamin Guinness' }, { en: 'Jameson Joyce', pl: 'Jameson Joyce' }, { en: 'William Bass', pl: 'William Bass' }], c: 0 },
    { q: { en: 'Which country is Scotch whisky made in?', pl: 'W którym kraju produkuje się szkocką whisky?' },
      a: [{ en: 'Scotland', pl: 'Szkocja' }, { en: 'Ireland', pl: 'Irlandia' }, { en: 'England', pl: 'Anglia' }, { en: 'Wales', pl: 'Walia' }], c: 0 },
    { q: { en: 'Which English club is nicknamed the Red Devils?', pl: 'Który angielski klub ma przydomek „Czerwone Diabły”?' },
      a: [{ en: 'Manchester United', pl: 'Manchester United' }, { en: 'Liverpool', pl: 'Liverpool' }, { en: 'Arsenal', pl: 'Arsenal' }, { en: 'Everton', pl: 'Everton' }], c: 0 }
  ];
  var ROUND = 10;

  var QT = {
    en: { start: 'Start the quiz', intro: 'Answer ' + ROUND + ' random questions about football and British pub culture.',
      question: 'Question', of: 'of', score: 'Score', correct: 'Correct!', wrong: 'Not quite.', answer: 'Answer:', next: 'Next question',
      results: 'See results', again: 'Play again', share: 'Share my score', copied: 'Score copied!',
      your: 'Your score', best: 'Best score',
      r1: 'Pub quiz champion! 🏆', r2: 'Great knowledge — a proper regular!', r3: 'Not bad! Come back for a rematch.', r4: 'Time for a pint and another go!',
      shareText: function (s, n) { return 'I scored ' + s + '/' + n + ' in the Grass British Pub quiz! 🍺⚽'; } },
    pl: { start: 'Rozpocznij quiz', intro: 'Odpowiedz na ' + ROUND + ' losowych pytań o piłkę nożną i brytyjską kulturę pubową.',
      question: 'Pytanie', of: 'z', score: 'Wynik', correct: 'Dobrze!', wrong: 'Niestety nie.', answer: 'Odpowiedź:', next: 'Następne pytanie',
      results: 'Zobacz wynik', again: 'Zagraj ponownie', share: 'Udostępnij wynik', copied: 'Wynik skopiowany!',
      your: 'Twój wynik', best: 'Najlepszy wynik',
      r1: 'Mistrz quizu pubowego! 🏆', r2: 'Świetna wiedza — prawdziwy stały bywalec!', r3: 'Nieźle! Wróć na rewanż.', r4: 'Czas na kufel i kolejną próbę!',
      shareText: function (s, n) { return 'Mój wynik w quizie Grass British Pub: ' + s + '/' + n + '! 🍺⚽'; } }
  };

  var quiz = { state: 'intro', round: [], i: 0, score: 0, answered: null, order: [] };

  function bestScore() { try { return +localStorage.getItem('grass-quiz-best') || 0; } catch (e) { return 0; } }

  function startQuiz() {
    quiz.round = shuffle(QUESTIONS).slice(0, ROUND);
    quiz.i = 0; quiz.score = 0; quiz.state = 'question';
    renderQuiz();
  }

  function renderQuiz() {
    if (!quizRoot) return;
    var t = QT[lang];
    quizRoot.textContent = '';
    if (quiz.state === 'intro') {
      quizRoot.appendChild(el('p', 'chill-intro', t.intro));
      var b = el('button', 'btn btn-gold', t.start); b.type = 'button';
      b.addEventListener('click', startQuiz);
      quizRoot.appendChild(b);
      if (bestScore()) quizRoot.appendChild(el('p', 'chill-best', t.best + ': ' + bestScore() + '/' + ROUND));
      return;
    }
    if (quiz.state === 'done') {
      var s = quiz.score, n = quiz.round.length;
      var msg = s >= n - 1 ? t.r1 : s >= Math.ceil(n * 0.7) ? t.r2 : s >= Math.ceil(n * 0.4) ? t.r3 : t.r4;
      quizRoot.appendChild(el('p', 'quiz-final-label', t.your));
      quizRoot.appendChild(el('p', 'quiz-final', s + ' / ' + n));
      quizRoot.appendChild(el('p', 'chill-intro', msg));
      quizRoot.appendChild(el('p', 'chill-best', t.best + ': ' + bestScore() + '/' + ROUND));
      var row = el('div', 'chill-actions');
      var again = el('button', 'btn btn-gold', t.again); again.type = 'button';
      again.addEventListener('click', startQuiz);
      var share = el('button', 'btn btn-outline-light', t.share); share.type = 'button';
      share.addEventListener('click', function () {
        var text = t.shareText(s, n);
        var url = location.origin + location.pathname + '#chill';
        if (navigator.share) {
          navigator.share({ title: 'Grass British Pub', text: text, url: url }).catch(function () {});
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text + ' ' + url).then(function () { share.textContent = t.copied; }, function () { window.prompt('', text + ' ' + url); });
        } else {
          window.prompt('', text + ' ' + url);
        }
      });
      row.appendChild(again); row.appendChild(share);
      quizRoot.appendChild(row);
      return;
    }
    var item = quiz.round[quiz.i];
    var head = el('div', 'quiz-head');
    head.appendChild(el('span', null, t.question + ' ' + (quiz.i + 1) + ' ' + t.of + ' ' + quiz.round.length));
    head.appendChild(el('span', null, t.score + ': ' + quiz.score));
    quizRoot.appendChild(head);
    var bar = el('div', 'quiz-progress');
    var fill = el('span'); fill.style.width = ((quiz.i + (quiz.answered != null ? 1 : 0)) / quiz.round.length * 100) + '%';
    bar.appendChild(fill);
    quizRoot.appendChild(bar);
    quizRoot.appendChild(el('p', 'quiz-q', L(item.q)));
    var opts = el('div', 'quiz-options');
    if (!quiz.order || quiz.orderFor !== quiz.i || quiz.orderRound !== quiz.round) {
      quiz.order = shuffle(item.a.map(function (_, k) { return k; }));
      quiz.orderFor = quiz.i; quiz.orderRound = quiz.round;
    }
    quiz.order.forEach(function (k) {
      var btn = el('button', 'quiz-option', L(item.a[k]));
      btn.type = 'button';
      if (quiz.answered != null) {
        btn.disabled = true;
        if (k === item.c) btn.classList.add('is-correct');
        else if (k === quiz.answered) btn.classList.add('is-wrong');
      }
      btn.addEventListener('click', function () {
        if (quiz.answered != null) return;
        quiz.answered = k;
        if (k === item.c) quiz.score++;
        renderQuiz();
        var nx = quizRoot.querySelector('.quiz-next'); if (nx) nx.focus({ preventScroll: true });
      });
      opts.appendChild(btn);
    });
    quizRoot.appendChild(opts);
    if (quiz.answered != null) {
      var fb = el('p', 'quiz-feedback ' + (quiz.answered === item.c ? 'is-correct' : 'is-wrong'));
      fb.setAttribute('role', 'status');
      fb.textContent = (quiz.answered === item.c ? t.correct : t.wrong + ' ' + t.answer + ' ' + L(item.a[item.c]));
      quizRoot.appendChild(fb);
      var last = quiz.i === quiz.round.length - 1;
      var next = el('button', 'btn btn-gold quiz-next', last ? t.results : t.next); next.type = 'button';
      next.addEventListener('click', function () {
        if (last) {
          quiz.state = 'done';
          try { if (quiz.score > bestScore()) localStorage.setItem('grass-quiz-best', String(quiz.score)); } catch (e) {}
        } else { quiz.i++; quiz.answered = null; }
        renderQuiz();
      });
      quizRoot.appendChild(next);
    }
  }

  /* ======================= PENALTY SHOOTOUT ======================= */
  var PT = {
    en: { intro: 'Pick a corner to shoot. The keeper dives — score as many as you can in 5 kicks!', start: 'Start',
      kick: 'Kick', of: 'of', goals: 'Goals', left: 'Left', centre: 'Centre', right: 'Right',
      goal: 'GOAL! ⚽', saved: 'Saved by the keeper!', result: 'You scored', again: 'Play again', best: 'Best',
      hint: 'Choose where to shoot:' },
    pl: { intro: 'Wybierz róg, w który strzelasz. Bramkarz rzuca się — strzel jak najwięcej goli w 5 próbach!', start: 'Start',
      kick: 'Strzał', of: 'z', goals: 'Gole', left: 'Lewy', centre: 'Środek', right: 'Prawy',
      goal: 'GOL! ⚽', saved: 'Bramkarz obronił!', result: 'Twoje gole:', again: 'Zagraj ponownie', best: 'Rekord',
      hint: 'Wybierz, gdzie strzelasz:' }
  };
  var pen = { state: 'intro', kick: 0, goals: 0, shot: null, dive: null, log: [] };
  var KICKS = 5;
  function bestPen() { try { return +localStorage.getItem('grass-penalty-best') || 0; } catch (e) { return 0; } }

  function renderPenalty() {
    if (!penRoot) return;
    var t = PT[lang];
    penRoot.textContent = '';
    var pitch = el('div', 'pen-goal');
    pitch.setAttribute('aria-hidden', 'true');
    var keeper = el('div', 'pen-keeper', '🧤');
    var ball = el('div', 'pen-ball', '⚽');
    if (pen.dive) keeper.classList.add('dive-' + pen.dive);
    if (pen.shot) ball.classList.add('shot-' + pen.shot);
    pitch.appendChild(keeper); pitch.appendChild(ball);
    ['left', 'centre', 'right'].forEach(function (z) { pitch.appendChild(el('span', 'pen-zone zone-' + z)); });

    if (pen.state === 'intro') {
      penRoot.appendChild(el('p', 'chill-intro', t.intro));
      penRoot.appendChild(pitch);
      var s = el('button', 'btn btn-gold', t.start); s.type = 'button';
      s.addEventListener('click', function () { pen = { state: 'play', kick: 0, goals: 0, shot: null, dive: null, log: [] }; renderPenalty(); });
      penRoot.appendChild(s);
      if (bestPen()) penRoot.appendChild(el('p', 'chill-best', t.best + ': ' + bestPen() + '/' + KICKS));
      return;
    }

    var head = el('div', 'quiz-head');
    head.appendChild(el('span', null, t.kick + ' ' + Math.min(pen.kick + (pen.state === 'play' ? 1 : 0), KICKS) + ' ' + t.of + ' ' + KICKS));
    head.appendChild(el('span', null, t.goals + ': ' + pen.goals));
    penRoot.appendChild(head);
    penRoot.appendChild(pitch);

    var msg = el('p', 'pen-msg');
    msg.setAttribute('role', 'status');
    if (pen.shot) {
      var scored = pen.shot !== pen.dive;
      msg.textContent = scored ? t.goal : t.saved;
      msg.classList.add(scored ? 'is-correct' : 'is-wrong');
    } else if (pen.state === 'play') {
      msg.textContent = t.hint;
    }
    penRoot.appendChild(msg);

    if (pen.state === 'done') {
      penRoot.appendChild(el('p', 'quiz-final', t.result + ' ' + pen.goals + ' / ' + KICKS));
      penRoot.appendChild(el('p', 'chill-best', t.best + ': ' + bestPen() + '/' + KICKS));
      var again = el('button', 'btn btn-gold', t.again); again.type = 'button';
      again.addEventListener('click', function () { pen = { state: 'play', kick: 0, goals: 0, shot: null, dive: null, log: [] }; renderPenalty(); });
      penRoot.appendChild(again);
      return;
    }

    var row = el('div', 'pen-buttons');
    ['left', 'centre', 'right'].forEach(function (z) {
      var b = el('button', 'btn btn-outline-light', t[z]); b.type = 'button';
      b.disabled = pen.busy;
      b.addEventListener('click', function () { shoot(z); });
      row.appendChild(b);
    });
    penRoot.appendChild(row);

    var log = el('div', 'pen-log');
    for (var i = 0; i < KICKS; i++) {
      var dot = el('span', 'pen-dot' + (pen.log[i] === true ? ' is-goal' : pen.log[i] === false ? ' is-miss' : ''));
      log.appendChild(dot);
    }
    penRoot.appendChild(log);
  }

  function shoot(zone) {
    if (pen.state !== 'play' || pen.busy) return;
    var zones = ['left', 'centre', 'right'];
    pen.shot = zone;
    pen.dive = zones[Math.floor(Math.random() * zones.length)];
    var scored = pen.shot !== pen.dive;
    if (scored) pen.goals++;
    pen.log.push(scored);
    pen.kick++;
    pen.busy = true;
    renderPenalty();
    setTimeout(function () {
      pen.busy = false;
      pen.shot = null; pen.dive = null;
      if (pen.kick >= KICKS) {
        pen.state = 'done';
        try { if (pen.goals > bestPen()) localStorage.setItem('grass-penalty-best', String(pen.goals)); } catch (e) {}
      }
      renderPenalty();
    }, 1500);
  }

  /* ======================= tabs ======================= */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-chill-tab]'));
  function selectTab(tab) {
    tabs.forEach(function (b) {
      var on = b === tab;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      var p = document.getElementById(b.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
    });
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (next) { e.preventDefault(); selectTab(next); next.focus(); }
    });
  });

  document.addEventListener('grass:lang', function (e) {
    lang = e.detail === 'pl' ? 'pl' : 'en';
    renderQuiz();
    renderPenalty();
  });

  renderQuiz();
  renderPenalty();
})();
