/* Grass British Pub – Chill Zone: table trivia with points + penalty shootout (vanilla JS, EN/PL) */
(function () {
  'use strict';

  var quizRoot = document.getElementById('quiz');
  var penRoot = document.getElementById('penalty');
  if (!quizRoot && !penRoot) return;

  var lang = document.documentElement.lang === 'pl' ? 'pl' : 'en';
  function L(v) { return v && typeof v === 'object' && !Array.isArray(v) ? (v[lang] || v.en) : v; }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ======================= TABLE TRIVIA ======================= */
  /* Facts checked against Wikipedia, FIFA, Premier League, Guinness and Lechia history sources (see NOTES.md).
   * cat: pl = Premier League, eng = England, wc = World Cup, lechia = Lechia Gdańsk, rules = rules/pub.
   * kids: true = also used in the easy Kids mode. */
  function Q(cat, kids, q, a, c) { return { cat: cat, kids: !!kids, q: q, a: a, c: c || 0 }; }
  var QUESTIONS = [
    /* --- original 15 --- */
    Q('rules', 1, { en: 'How many players does each team have on the pitch at the start of a football match?', pl: 'Ilu zawodników każdej drużyny jest na boisku na początku meczu piłkarskiego?' },
      [{ en: '11', pl: '11' }, { en: '10', pl: '10' }, { en: '9', pl: '9' }, { en: '12', pl: '12' }]),
    Q('wc', 0, { en: 'Which country hosted and won the first FIFA World Cup in 1930?', pl: 'Który kraj był gospodarzem i zwycięzcą pierwszych mistrzostw świata w 1930 roku?' },
      [{ en: 'Uruguay', pl: 'Urugwaj' }, { en: 'Brazil', pl: 'Brazylia' }, { en: 'Italy', pl: 'Włochy' }, { en: 'Argentina', pl: 'Argentyna' }]),
    Q('wc', 0, { en: 'Which country has won the men’s FIFA World Cup the most times?', pl: 'Który kraj najczęściej wygrywał mistrzostwa świata mężczyzn?' },
      [{ en: 'Brazil', pl: 'Brazylia' }, { en: 'Germany', pl: 'Niemcy' }, { en: 'Italy', pl: 'Włochy' }, { en: 'Argentina', pl: 'Argentyna' }]),
    Q('eng', 0, { en: 'England won the men’s FIFA World Cup in which year?', pl: 'W którym roku Anglia zdobyła mistrzostwo świata mężczyzn?' },
      [{ en: '1966', pl: '1966' }, { en: '1970', pl: '1970' }, { en: '1958', pl: '1958' }, { en: '1982', pl: '1982' }]),
    Q('pl', 0, { en: 'In which English city is Anfield, the home of Liverpool FC?', pl: 'W którym angielskim mieście znajduje się Anfield, stadion Liverpoolu?' },
      [{ en: 'Liverpool', pl: 'Liverpool' }, { en: 'Manchester', pl: 'Manchester' }, { en: 'London', pl: 'Londyn' }, { en: 'Leeds', pl: 'Leeds' }]),
    Q('pl', 0, { en: 'Which London club plays its home matches at Stamford Bridge?', pl: 'Który londyński klub rozgrywa mecze domowe na Stamford Bridge?' },
      [{ en: 'Chelsea', pl: 'Chelsea' }, { en: 'Arsenal', pl: 'Arsenal' }, { en: 'Tottenham Hotspur', pl: 'Tottenham Hotspur' }, { en: 'West Ham United', pl: 'West Ham United' }]),
    Q('rules', 1, { en: 'What is a hat-trick in football?', pl: 'Czym jest hat-trick w piłce nożnej?' },
      [{ en: 'Three goals scored by one player in one match', pl: 'Trzy gole jednego zawodnika w jednym meczu' }, { en: 'Three saves by the goalkeeper', pl: 'Trzy obrony bramkarza' }, { en: 'Three corners in a row', pl: 'Trzy rzuty rożne z rzędu' }, { en: 'Three yellow cards', pl: 'Trzy żółte kartki' }]),
    Q('rules', 1, { en: 'What does a referee show to send a player off?', pl: 'Co pokazuje sędzia, aby wykluczyć zawodnika z gry?' },
      [{ en: 'A red card', pl: 'Czerwoną kartkę' }, { en: 'A yellow card', pl: 'Żółtą kartkę' }, { en: 'A green card', pl: 'Zieloną kartkę' }, { en: 'A blue card', pl: 'Niebieską kartkę' }]),
    Q('rules', 1, { en: 'How long is a football match in normal time, not counting added time?', pl: 'Ile trwa mecz piłkarski w regulaminowym czasie, bez doliczonego czasu?' },
      [{ en: '90 minutes', pl: '90 minut' }, { en: '80 minutes', pl: '80 minut' }, { en: '60 minutes', pl: '60 minut' }, { en: '120 minutes', pl: '120 minut' }]),
    Q('rules', 0, { en: 'How many points does a team get for winning a league match?', pl: 'Ile punktów dostaje drużyna za wygrany mecz ligowy?' },
      [{ en: '3', pl: '3' }, { en: '2', pl: '2' }, { en: '1', pl: '1' }, { en: '4', pl: '4' }]),
    Q('rules', 0, { en: 'In which city is the Guinness brewery at St James’s Gate?', pl: 'W którym mieście znajduje się browar Guinness przy St James’s Gate?' },
      [{ en: 'Dublin', pl: 'Dublin' }, { en: 'Cork', pl: 'Cork' }, { en: 'Belfast', pl: 'Belfast' }, { en: 'Galway', pl: 'Galway' }]),
    Q('rules', 0, { en: 'In what year was the Guinness brewery founded?', pl: 'W którym roku powstał browar Guinness?' },
      [{ en: '1759', pl: '1759' }, { en: '1859', pl: '1859' }, { en: '1690', pl: '1690' }, { en: '1901', pl: '1901' }]),
    Q('rules', 0, { en: 'Who founded the Guinness brewery?', pl: 'Kto założył browar Guinness?' },
      [{ en: 'Arthur Guinness', pl: 'Arthur Guinness' }, { en: 'Benjamin Guinness', pl: 'Benjamin Guinness' }, { en: 'Jameson Joyce', pl: 'Jameson Joyce' }, { en: 'William Bass', pl: 'William Bass' }]),
    Q('rules', 1, { en: 'Which country is Scotch whisky made in?', pl: 'W którym kraju produkuje się szkocką whisky?' },
      [{ en: 'Scotland', pl: 'Szkocja' }, { en: 'Ireland', pl: 'Irlandia' }, { en: 'England', pl: 'Anglia' }, { en: 'Wales', pl: 'Walia' }]),
    Q('pl', 0, { en: 'Which English club is nicknamed the Red Devils?', pl: 'Który angielski klub ma przydomek „Czerwone Diabły”?' },
      [{ en: 'Manchester United', pl: 'Manchester United' }, { en: 'Liverpool', pl: 'Liverpool' }, { en: 'Arsenal', pl: 'Arsenal' }, { en: 'Everton', pl: 'Everton' }]),

    /* --- Premier League --- */
    Q('pl', 0, { en: 'Which club won the Premier League in the 2025–26 season?', pl: 'Który klub zdobył mistrzostwo Premier League w sezonie 2025–26?' },
      [{ en: 'Arsenal', pl: 'Arsenal' }, { en: 'Liverpool', pl: 'Liverpool' }, { en: 'Manchester City', pl: 'Manchester City' }, { en: 'Manchester United', pl: 'Manchester United' }]),
    Q('pl', 0, { en: 'Which club has won the most Premier League titles (since 1992–93)?', pl: 'Który klub zdobył najwięcej tytułów mistrza Premier League (od sezonu 1992–93)?' },
      [{ en: 'Manchester United', pl: 'Manchester United' }, { en: 'Manchester City', pl: 'Manchester City' }, { en: 'Chelsea', pl: 'Chelsea' }, { en: 'Arsenal', pl: 'Arsenal' }]),
    Q('pl', 0, { en: 'Which London club plays its home matches at the Emirates Stadium?', pl: 'Który londyński klub rozgrywa mecze domowe na Emirates Stadium?' },
      [{ en: 'Arsenal', pl: 'Arsenal' }, { en: 'Chelsea', pl: 'Chelsea' }, { en: 'Tottenham Hotspur', pl: 'Tottenham Hotspur' }, { en: 'Fulham', pl: 'Fulham' }]),
    Q('pl', 0, { en: 'Manchester United play their home matches at which stadium?', pl: 'Na którym stadionie Manchester United rozgrywa mecze domowe?' },
      [{ en: 'Old Trafford', pl: 'Old Trafford' }, { en: 'Anfield', pl: 'Anfield' }, { en: 'Etihad Stadium', pl: 'Etihad Stadium' }, { en: 'Stamford Bridge', pl: 'Stamford Bridge' }]),
    Q('pl', 1, { en: 'How many teams play in the Premier League?', pl: 'Ile drużyn gra w Premier League?' },
      [{ en: '20', pl: '20' }, { en: '18', pl: '18' }, { en: '22', pl: '22' }, { en: '16', pl: '16' }]),
    Q('pl', 0, { en: 'Which club is nicknamed the Magpies and plays at St James’ Park?', pl: 'Który klub ma przydomek „Sroki” i gra na St James’ Park?' },
      [{ en: 'Newcastle United', pl: 'Newcastle United' }, { en: 'Everton', pl: 'Everton' }, { en: 'Aston Villa', pl: 'Aston Villa' }, { en: 'Fulham', pl: 'Fulham' }]),

    /* --- England --- */
    Q('eng', 1, { en: 'What is the nickname of the England men’s national football team?', pl: 'Jaki przydomek nosi reprezentacja Anglii mężczyzn w piłce nożnej?' },
      [{ en: 'The Three Lions', pl: 'Trzy Lwy' }, { en: 'The Three Eagles', pl: 'Trzy Orły' }, { en: 'The Red Dragons', pl: 'Czerwone Smoki' }, { en: 'The Tartan Army', pl: 'Tartanowa Armia' }]),
    Q('eng', 0, { en: 'Which stadium is the home of the England national football team?', pl: 'Który stadion jest domem reprezentacji Anglii w piłce nożnej?' },
      [{ en: 'Wembley Stadium', pl: 'Stadion Wembley' }, { en: 'Old Trafford', pl: 'Old Trafford' }, { en: 'Anfield', pl: 'Anfield' }, { en: 'Villa Park', pl: 'Villa Park' }]),
    Q('eng', 0, { en: 'Which country did England beat in the 1966 World Cup final?', pl: 'Który kraj pokonała Anglia w finale mistrzostw świata w 1966 roku?' },
      [{ en: 'West Germany', pl: 'RFN' }, { en: 'Brazil', pl: 'Brazylia' }, { en: 'Argentina', pl: 'Argentyna' }, { en: 'Portugal', pl: 'Portugalia' }]),
    Q('eng', 0, { en: 'Who was England’s captain when they won the 1966 World Cup?', pl: 'Kto był kapitanem Anglii, gdy zdobyła mistrzostwo świata w 1966 roku?' },
      [{ en: 'Bobby Moore', pl: 'Bobby Moore' }, { en: 'Bobby Charlton', pl: 'Bobby Charlton' }, { en: 'Geoff Hurst', pl: 'Geoff Hurst' }, { en: 'Gordon Banks', pl: 'Gordon Banks' }]),

    /* --- World Cup --- */
    Q('wc', 0, { en: 'Which country won the 2026 FIFA World Cup?', pl: 'Który kraj wygrał mistrzostwa świata w 2026 roku?' },
      [{ en: 'Spain', pl: 'Hiszpania' }, { en: 'Argentina', pl: 'Argentyna' }, { en: 'France', pl: 'Francja' }, { en: 'England', pl: 'Anglia' }]),
    Q('wc', 0, { en: 'Which three countries co-hosted the 2026 FIFA World Cup?', pl: 'Które trzy kraje wspólnie były gospodarzami mistrzostw świata w 2026 roku?' },
      [{ en: 'USA, Canada and Mexico', pl: 'USA, Kanada i Meksyk' }, { en: 'Spain, Portugal and Morocco', pl: 'Hiszpania, Portugalia i Maroko' }, { en: 'Qatar, UAE and Saudi Arabia', pl: 'Katar, ZEA i Arabia Saudyjska' }, { en: 'Brazil, Argentina and Uruguay', pl: 'Brazylia, Argentyna i Urugwaj' }]),
    Q('wc', 0, { en: 'How many teams played at the 2026 FIFA World Cup, the first with an expanded format?', pl: 'Ile drużyn zagrało na mistrzostwach świata w 2026 roku, pierwszych w rozszerzonym formacie?' },
      [{ en: '48', pl: '48' }, { en: '32', pl: '32' }, { en: '24', pl: '24' }, { en: '64', pl: '64' }]),
    Q('wc', 0, { en: 'Which country won the 2022 FIFA World Cup in Qatar?', pl: 'Który kraj wygrał mistrzostwa świata w Katarze w 2022 roku?' },
      [{ en: 'Argentina', pl: 'Argentyna' }, { en: 'France', pl: 'Francja' }, { en: 'Brazil', pl: 'Brazylia' }, { en: 'Croatia', pl: 'Chorwacja' }]),

    /* --- Lechia Gdańsk --- */
    Q('lechia', 1, { en: 'What are the traditional colours of Lechia Gdańsk?', pl: 'Jakie są tradycyjne barwy Lechii Gdańsk?' },
      [{ en: 'White and green', pl: 'Biały i zielony' }, { en: 'Red and blue', pl: 'Czerwony i niebieski' }, { en: 'Black and yellow', pl: 'Czarny i żółty' }, { en: 'Orange and black', pl: 'Pomarańczowy i czarny' }]),
    Q('lechia', 0, { en: 'At which stadium does Lechia Gdańsk play its home matches?', pl: 'Na którym stadionie Lechia Gdańsk rozgrywa mecze domowe?' },
      [{ en: 'Polsat Plus Arena Gdańsk', pl: 'Polsat Plus Arena Gdańsk' }, { en: 'Stadion Narodowy', pl: 'Stadion Narodowy' }, { en: 'Stadion Śląski', pl: 'Stadion Śląski' }, { en: 'INEA Stadion', pl: 'INEA Stadion' }]),
    Q('lechia', 0, { en: 'In which year was Lechia Gdańsk founded?', pl: 'W którym roku założono Lechię Gdańsk?' },
      [{ en: '1945', pl: '1945' }, { en: '1920', pl: '1920' }, { en: '1960', pl: '1960' }, { en: '1983', pl: '1983' }]),
    Q('lechia', 0, { en: 'What is the nickname of Lechia Gdańsk’s fans and team, meaning “the White-and-Greens”?', pl: 'Jak brzmi przydomek Lechii Gdańsk nawiązujący do jej barw?' },
      [{ en: 'Biało-Zieloni', pl: 'Biało-Zieloni' }, { en: 'Kolejorz', pl: 'Kolejorz' }, { en: 'Wojskowi', pl: 'Wojskowi' }, { en: 'Niebiescy', pl: 'Niebiescy' }]),
    Q('lechia', 0, { en: 'In 1983 Lechia won the Polish Cup while playing in which division?', pl: 'W 1983 roku Lechia zdobyła Puchar Polski, grając na którym poziomie rozgrywek?' },
      [{ en: 'The third division', pl: 'Trzecia liga' }, { en: 'The top division', pl: 'Najwyższa liga' }, { en: 'The second division', pl: 'Druga liga' }, { en: 'The regional league', pl: 'Liga okręgowa' }]),

    /* --- kids / easy extras --- */
    Q('rules', 1, { en: 'What shape is a football?', pl: 'Jaki kształt ma piłka nożna?' },
      [{ en: 'Round like a ball', pl: 'Okrągły, jak kula' }, { en: 'Square', pl: 'Kwadratowy' }, { en: 'Triangle', pl: 'Trójkątny' }, { en: 'Flat like a disc', pl: 'Płaski, jak dysk' }]),
    Q('rules', 1, { en: 'Which player is allowed to handle the ball inside their own penalty area?', pl: 'Który zawodnik może łapać piłkę rękami we własnym polu karnym?' },
      [{ en: 'The goalkeeper', pl: 'Bramkarz' }, { en: 'The captain', pl: 'Kapitan' }, { en: 'Any defender', pl: 'Każdy obrońca' }, { en: 'The coach', pl: 'Trener' }]),
    Q('rules', 1, { en: 'What does the referee blow to start and stop play?', pl: 'W co dmucha sędzia, aby rozpocząć lub przerwać grę?' },
      [{ en: 'A whistle', pl: 'W gwizdek' }, { en: 'A trumpet', pl: 'W trąbkę' }, { en: 'A drum', pl: 'W bęben' }, { en: 'A flute', pl: 'W flet' }]),
    Q('rules', 1, { en: 'How many halves are there in a football match?', pl: 'Z ilu połów składa się mecz piłkarski?' },
      [{ en: '2', pl: '2' }, { en: '3', pl: '3' }, { en: '4', pl: '4' }, { en: '1', pl: '1' }]),
    Q('rules', 1, { en: 'What colour is the pitch in football?', pl: 'Jakiego koloru jest murawa na boisku piłkarskim?' },
      [{ en: 'Green', pl: 'Zielona' }, { en: 'Blue', pl: 'Niebieska' }, { en: 'Purple', pl: 'Fioletowa' }, { en: 'Pink', pl: 'Różowa' }]),
    Q('rules', 1, { en: 'In which country is London, home of many famous football clubs?', pl: 'W którym kraju leży Londyn, miasto wielu słynnych klubów piłkarskich?' },
      [{ en: 'England', pl: 'Anglia' }, { en: 'France', pl: 'Francja' }, { en: 'Spain', pl: 'Hiszpania' }, { en: 'Italy', pl: 'Włochy' }])
  ];
  var ROUND = 10;
  var SECS = { standard: 15, kids: 25 };
  var LB_KEY = 'grass-trivia-lb-v1';
  var BEST_KEY = 'grass-trivia-best-v1';
  var PLAYER_KEY = 'grass-player';

  var QT = {
    en: { start: 'Start trivia', intro: 'Table trivia: 10 random questions. Score points for correct answers, with bonuses for fast answers and streaks.',
      nick: 'Nickname', nickPh: 'e.g. Jack', table: 'Table no. (optional)', mode: 'Mode', standard: 'Standard', kids: 'Kids (easy)',
      question: 'Question', of: 'of', points: 'Points', streak: 'Streak', next: 'Next question', results: 'See results', again: 'Play again',
      share: 'Share my score', copied: 'Score copied!', your: 'Your points', correctN: 'correct answers', best: 'Personal best',
      correct: 'Correct!', wrong: 'Not quite.', answer: 'Answer:', timeUp: 'Time’s up!', speed: 'speed', streakB: 'streak',
      needName: 'Please enter a nickname.', change: 'Change player',
      lb: 'Leaderboard on this device', lbEmpty: 'No scores on this device yet.', clear: 'Clear leaderboard', confirmClear: 'Clear the trivia leaderboard on this device?',
      player: 'Player', tableH: 'Table', pts: 'pts',
      cats: { pl: 'Premier League', eng: 'England', wc: 'World Cup', lechia: 'Lechia Gdańsk', rules: 'Football & pub' },
      r1: 'Pub quiz champion! 🏆', r2: 'Great knowledge — a proper regular!', r3: 'Not bad! Come back for a rematch.', r4: 'Time for a pint and another go!',
      k1: 'Superstar! 🌟', k2: 'Brilliant playing!', k3: 'Good job! Try again for more points.', k4: 'Nice try! Have another go.',
      shareText: function (n, s, kids) { return n + ' scored ' + s + ' points in the Grass British Pub ' + (kids ? 'kids ' : '') + 'table trivia! 🍺⚽'; } },
    pl: { start: 'Zacznij quiz', intro: 'Quiz przy stoliku: 10 losowych pytań. Zdobywaj punkty za poprawne odpowiedzi, z bonusami za szybkość i serie.',
      nick: 'Ksywka', nickPh: 'np. Kuba', table: 'Nr stolika (opcjonalnie)', mode: 'Tryb', standard: 'Standardowy', kids: 'Dla dzieci (łatwy)',
      question: 'Pytanie', of: 'z', points: 'Punkty', streak: 'Seria', next: 'Następne pytanie', results: 'Zobacz wynik', again: 'Zagraj ponownie',
      share: 'Udostępnij wynik', copied: 'Wynik skopiowany!', your: 'Twoje punkty', correctN: 'poprawnych odpowiedzi', best: 'Rekord osobisty',
      correct: 'Dobrze!', wrong: 'Niestety nie.', answer: 'Odpowiedź:', timeUp: 'Czas minął!', speed: 'szybkość', streakB: 'seria',
      needName: 'Wpisz ksywkę.', change: 'Zmień gracza',
      lb: 'Ranking na tym urządzeniu', lbEmpty: 'Na tym urządzeniu nie ma jeszcze wyników.', clear: 'Wyczyść ranking', confirmClear: 'Wyczyścić ranking quizu na tym urządzeniu?',
      player: 'Gracz', tableH: 'Stolik', pts: 'pkt',
      cats: { pl: 'Premier League', eng: 'Anglia', wc: 'Mistrzostwa świata', lechia: 'Lechia Gdańsk', rules: 'Piłka i pub' },
      r1: 'Mistrz quizu pubowego! 🏆', r2: 'Świetna wiedza — prawdziwy stały bywalec!', r3: 'Nieźle! Wróć na rewanż.', r4: 'Czas na kufel i kolejną próbę!',
      k1: 'Supergwiazda! 🌟', k2: 'Świetna gra!', k3: 'Dobra robota! Zagraj jeszcze raz po więcej punktów.', k4: 'Niezła próba! Spróbuj ponownie.',
      shareText: function (n, s, kids) { return n + ' zdobywa ' + s + ' pkt w quizie przy stoliku' + (kids ? ' dla dzieci' : '') + ' w Grass British Pub! 🍺⚽'; } }
  };

  var quiz = { state: 'setup', mode: 'standard', name: '', table: '', round: [], i: 0, points: 0, correct: 0, streak: 0, bestStreak: 0,
    answered: null, timedOut: false, gained: null, order: [], qStart: 0, left: 0, timer: null, lastEntry: null };
  try {
    var savedPlayer = JSON.parse(localStorage.getItem(PLAYER_KEY) || 'null');
    if (savedPlayer) { quiz.name = savedPlayer.name || ''; quiz.table = savedPlayer.table || ''; }
    var savedMode = localStorage.getItem('grass-trivia-mode');
    if (savedMode === 'kids' || savedMode === 'standard') quiz.mode = savedMode;
  } catch (e) {}

  function readJSON(k, fb) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? fb : v; } catch (e) { return fb; } }
  function writeJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function leaderboard() { var l = readJSON(LB_KEY, []); return Array.isArray(l) ? l : []; }
  function personalBest(name, mode) {
    var b = readJSON(BEST_KEY, {}), key = String(name || '').trim().toLowerCase() + '|' + mode;
    if (b && typeof b === 'object' && key in b) return b[key] || 0;
    if (mode === 'standard') { try { var old = +localStorage.getItem('grass-quiz-best') || 0; if (old) return null; } catch (e) {} } // legacy best was "x/10"
    return 0;
  }
  function legacyBest() { try { return +localStorage.getItem('grass-quiz-best') || 0; } catch (e) { return 0; } }
  function saveBest(name, mode, pts) {
    var b = readJSON(BEST_KEY, {}); if (!b || typeof b !== 'object') b = {};
    var key = String(name || '').trim().toLowerCase() + '|' + mode;
    if (pts > (b[key] || 0)) { b[key] = pts; writeJSON(BEST_KEY, b); return true; }
    return false;
  }

  function stopTimer() { if (quiz.timer) { clearInterval(quiz.timer); quiz.timer = null; } }

  function startQuiz() {
    var pool = quiz.mode === 'kids' ? QUESTIONS.filter(function (q) { return q.kids; }) : QUESTIONS;
    quiz.round = shuffle(pool).slice(0, ROUND);
    quiz.i = 0; quiz.points = 0; quiz.correct = 0; quiz.streak = 0; quiz.bestStreak = 0;
    quiz.answered = null; quiz.timedOut = false; quiz.gained = null; quiz.lastEntry = null;
    quiz.state = 'question';
    renderQuiz();
  }

  function beginQuestionTimer() {
    stopTimer();
    quiz.qStart = Date.now();
    var total = SECS[quiz.mode] * 1000;
    quiz.left = total;
    quiz.timer = setInterval(function () {
      if (quiz.state !== 'question' || quiz.answered != null) { stopTimer(); return; }
      quiz.left = Math.max(0, total - (Date.now() - quiz.qStart));
      var bar = quizRoot.querySelector('.quiz-timer > span');
      if (bar) bar.style.width = (quiz.left / total * 100) + '%';
      var lbl = quizRoot.querySelector('.quiz-timer-label');
      if (lbl) lbl.textContent = Math.ceil(quiz.left / 1000) + ' s';
      var tw = quizRoot.querySelector('.quiz-timer');
      if (tw) tw.classList.toggle('is-low', quiz.left < total * 0.3);
      if (quiz.left <= 0) { stopTimer(); answer(null); }
    }, 200);
  }

  function answer(k) {
    if (quiz.answered != null || quiz.state !== 'question') return;
    stopTimer();
    var item = quiz.round[quiz.i];
    quiz.answered = k == null ? -1 : k;
    quiz.timedOut = k == null;
    var total = SECS[quiz.mode] * 1000;
    var leftMs = Math.max(0, total - (Date.now() - quiz.qStart));
    if (k === item.c) {
      quiz.correct++;
      quiz.streak++;
      quiz.bestStreak = Math.max(quiz.bestStreak, quiz.streak);
      var speed = Math.round(50 * leftMs / total);
      var streakB = Math.min(Math.max(quiz.streak - 1, 0), 5) * 10;
      quiz.gained = { base: 100, speed: speed, streak: streakB };
      quiz.points += 100 + speed + streakB;
    } else {
      quiz.streak = 0;
      quiz.gained = null;
    }
    renderQuiz(true);
    var nx = quizRoot.querySelector('.quiz-next'); if (nx) nx.focus({ preventScroll: true });
  }

  function finishQuiz() {
    quiz.state = 'done';
    var entry = { name: quiz.name, table: quiz.table, points: quiz.points, correct: quiz.correct, mode: quiz.mode, at: Date.now() };
    var lb = leaderboard();
    lb.push(entry);
    lb.sort(function (a, b) { return b.points - a.points || a.at - b.at; });
    writeJSON(LB_KEY, lb.slice(0, 50));
    quiz.lastEntry = entry;
    quiz.newBest = saveBest(quiz.name, quiz.mode, quiz.points);
    renderQuiz();
  }

  function leaderboardEl(highlight) {
    var t = QT[lang];
    var wrap = el('div', 'trivia-lb');
    wrap.appendChild(el('p', 'trivia-lb-title', t.lb));
    var lb = leaderboard().slice(0, 10);
    if (!lb.length) { wrap.appendChild(el('p', 'trivia-lb-empty', t.lbEmpty)); return wrap; }
    var ol = el('ol', 'trivia-lb-list');
    lb.forEach(function (e) {
      var li = el('li', highlight && e === highlight ? 'is-me' : (highlight && e.at === highlight.at && e.name === highlight.name ? 'is-me' : null));
      var who = el('span', 'trivia-lb-name', e.name + (e.table ? ' · ' + t.tableH + ' ' + e.table : ''));
      if (e.mode === 'kids') who.appendChild(el('span', 'trivia-kids-tag', ' ' + (lang === 'pl' ? '(dzieci)' : '(kids)')));
      li.appendChild(who);
      li.appendChild(el('b', null, e.points + ' ' + t.pts));
      ol.appendChild(li);
    });
    wrap.appendChild(ol);
    var clr = el('button', 'predict-clear', t.clear); clr.type = 'button';
    clr.addEventListener('click', function () { if (window.confirm(t.confirmClear)) { writeJSON(LB_KEY, []); renderQuiz(); } });
    wrap.appendChild(clr);
    return wrap;
  }

  function renderQuiz(keepTimer) {
    if (!quizRoot) return;
    var t = QT[lang];
    if (quiz.state !== 'question') stopTimer();
    quizRoot.textContent = '';

    if (quiz.state === 'setup') {
      quizRoot.appendChild(el('p', 'chill-intro', t.intro));
      var form = el('form', 'trivia-setup');
      form.noValidate = true;
      var nl = el('label', 'predict-field'); nl.appendChild(el('span', null, t.nick));
      var ni = el('input'); ni.type = 'text'; ni.maxLength = 20; ni.id = 'trivia-name'; ni.placeholder = t.nickPh; ni.autocomplete = 'nickname'; ni.value = quiz.name;
      nl.appendChild(ni);
      var tl = el('label', 'predict-field'); tl.appendChild(el('span', null, t.table));
      var ti = el('input'); ti.type = 'text'; ti.maxLength = 6; ti.id = 'trivia-table'; ti.inputMode = 'numeric'; ti.value = quiz.table;
      tl.appendChild(ti);
      form.appendChild(nl); form.appendChild(tl);
      var modes = el('div', 'trivia-modes');
      modes.setAttribute('role', 'radiogroup');
      modes.appendChild(el('span', 'trivia-modes-label', t.mode));
      ['standard', 'kids'].forEach(function (m) {
        var b = el('button', 'trivia-mode' + (quiz.mode === m ? ' is-active' : ''), t[m]); b.type = 'button';
        b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(quiz.mode === m));
        b.addEventListener('click', function () {
          quiz.name = ni.value; quiz.table = ti.value; quiz.mode = m;
          try { localStorage.setItem('grass-trivia-mode', m); } catch (e) {}
          renderQuiz();
        });
        modes.appendChild(b);
      });
      form.appendChild(modes);
      var err = el('p', 'predict-msg trivia-error'); err.setAttribute('role', 'alert');
      var b = el('button', 'btn btn-gold', t.start); b.type = 'submit';
      form.appendChild(b);
      form.appendChild(err);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var nm = ni.value.trim();
        if (!nm) { err.textContent = t.needName; ni.focus(); return; }
        quiz.name = nm; quiz.table = ti.value.trim();
        writeJSON(PLAYER_KEY, { name: quiz.name, table: quiz.table });
        startQuiz();
      });
      quizRoot.appendChild(form);
      var pb = quiz.name ? personalBest(quiz.name, quiz.mode) : 0;
      if (pb) quizRoot.appendChild(el('p', 'chill-best', t.best + ' (' + quiz.name + '): ' + pb + ' ' + t.pts));
      else if (pb === null && legacyBest()) quizRoot.appendChild(el('p', 'chill-best', t.best + ': ' + legacyBest() + '/10'));
      quizRoot.appendChild(leaderboardEl(null));
      return;
    }

    if (quiz.state === 'done') {
      var n = quiz.round.length, kids = quiz.mode === 'kids', c = quiz.correct;
      var msg = kids
        ? (c >= n - 1 ? t.k1 : c >= Math.ceil(n * 0.7) ? t.k2 : c >= Math.ceil(n * 0.4) ? t.k3 : t.k4)
        : (c >= n - 1 ? t.r1 : c >= Math.ceil(n * 0.7) ? t.r2 : c >= Math.ceil(n * 0.4) ? t.r3 : t.r4);
      quizRoot.appendChild(el('p', 'quiz-final-label', quiz.name + (quiz.table ? ' · ' + t.tableH + ' ' + quiz.table : '') + ' — ' + t.your));
      quizRoot.appendChild(el('p', 'quiz-final', String(quiz.points)));
      quizRoot.appendChild(el('p', 'trivia-correct-n', c + ' / ' + n + ' ' + t.correctN + (quiz.bestStreak > 1 ? ' · ' + t.streak + ': ' + quiz.bestStreak : '')));
      quizRoot.appendChild(el('p', 'chill-intro', msg));
      var pb2 = personalBest(quiz.name, quiz.mode);
      quizRoot.appendChild(el('p', 'chill-best', (quiz.newBest ? '★ ' : '') + t.best + ': ' + (pb2 || quiz.points) + ' ' + t.pts));
      var row = el('div', 'chill-actions');
      var again = el('button', 'btn btn-gold', t.again); again.type = 'button';
      again.addEventListener('click', startQuiz);
      var change = el('button', 'btn btn-outline-light', t.change); change.type = 'button';
      change.addEventListener('click', function () { quiz.state = 'setup'; renderQuiz(); });
      var share = el('button', 'btn btn-outline-light', t.share); share.type = 'button';
      share.addEventListener('click', function () {
        var text = t.shareText(quiz.name, quiz.points, kids);
        var url = location.origin + location.pathname + '#chill';
        if (navigator.share) {
          navigator.share({ title: 'Grass British Pub', text: text, url: url }).catch(function () {});
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text + ' ' + url).then(function () { share.textContent = t.copied; }, function () { window.prompt('', text + ' ' + url); });
        } else {
          window.prompt('', text + ' ' + url);
        }
      });
      row.appendChild(again); row.appendChild(change); row.appendChild(share);
      quizRoot.appendChild(row);
      quizRoot.appendChild(leaderboardEl(quiz.lastEntry));
      return;
    }

    var item = quiz.round[quiz.i];
    var head = el('div', 'quiz-head');
    head.appendChild(el('span', null, t.question + ' ' + (quiz.i + 1) + ' ' + t.of + ' ' + quiz.round.length));
    head.appendChild(el('span', 'trivia-cat', t.cats[item.cat] || ''));
    head.appendChild(el('span', null, t.points + ': ' + quiz.points));
    quizRoot.appendChild(head);
    var bar = el('div', 'quiz-progress');
    var fill = el('span'); fill.style.width = ((quiz.i + (quiz.answered != null ? 1 : 0)) / quiz.round.length * 100) + '%';
    bar.appendChild(fill);
    quizRoot.appendChild(bar);
    if (quiz.answered == null) {
      var timer = el('div', 'quiz-timer');
      timer.setAttribute('aria-hidden', 'true');
      var tf = el('span');
      var total = SECS[quiz.mode] * 1000;
      var left = keepTimer ? Math.max(0, total - (Date.now() - quiz.qStart)) : total;
      tf.style.width = (left / total * 100) + '%';
      timer.appendChild(tf);
      quizRoot.appendChild(timer);
      var tl2 = el('span', 'quiz-timer-label', Math.ceil(left / 1000) + ' s');
      tl2.setAttribute('aria-hidden', 'true');
      quizRoot.appendChild(tl2);
    }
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
      btn.addEventListener('click', function () { answer(k); });
      opts.appendChild(btn);
    });
    quizRoot.appendChild(opts);
    if (quiz.answered != null) {
      var ok = quiz.answered === item.c;
      var fb = el('p', 'quiz-feedback ' + (ok ? 'is-correct' : 'is-wrong'));
      fb.setAttribute('role', 'status');
      if (ok) {
        var g = quiz.gained;
        fb.textContent = t.correct + ' +' + (g.base + g.speed + g.streak) + ' (' + g.base + (g.speed ? ' + ' + g.speed + ' ' + t.speed : '') + (g.streak ? ' + ' + g.streak + ' ' + t.streakB : '') + ')';
      } else {
        fb.textContent = (quiz.timedOut ? t.timeUp + ' ' : t.wrong + ' ') + t.answer + ' ' + L(item.a[item.c]);
      }
      quizRoot.appendChild(fb);
      var last = quiz.i === quiz.round.length - 1;
      var next = el('button', 'btn btn-gold quiz-next', last ? t.results : t.next); next.type = 'button';
      next.addEventListener('click', function () {
        if (last) finishQuiz();
        else { quiz.i++; quiz.answered = null; quiz.timedOut = false; quiz.gained = null; renderQuiz(); }
      });
      quizRoot.appendChild(next);
    } else if (!keepTimer) {
      beginQuestionTimer();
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
