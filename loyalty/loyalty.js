(() => {
  'use strict';

  const STORAGE_KEY = 'grass-loyalty-demo-v1';
  const MAX_STAMPS = 10;
  const DEMO_NIP = '000-000-00-00';

  const I18N = {
    en: {
      back_site: 'Grass Site',
      demo_badge: 'DEMO PREVIEW',
      eyebrow: 'WALLET LOYALTY · RECEIPT SCAN',
      hero_title: "Grass Regulars' Pass",
      hero_sub: 'Scan your bar receipt at the table. Stamps add up automatically — no app download, no till slowdown.',
      card_strip_label: "Regulars' Stamp Card",
      reward_unlocked_title: 'Sample Reward Unlocked!',
      reward_unlocked_desc: 'Show this one-time code to the bartender to redeem your sample free house pint.',
      one_time_code: 'ONE-TIME BAR CODE',
      btn_redeemed: 'Bartender Redeemed · Start New Card',
      sample_reward_note: 'Sample reward: Free house pint on stamp 10 — reward set by pub',
      meta_member: 'MEMBER PASS',
      meta_nip: 'VENUE CHECK',
      wallet_ready: 'Apple Wallet & Google Wallet ready',
      reset_demo: 'Reset Demo',
      cta_scan: 'Scan Bar Receipt',
      cta_push: 'Preview Matchday / Walk-By Alert',
      history_title: 'Scanned Receipts',
      history_sub: 'Each fiscal receipt number can only be claimed once.',
      invite_title: 'Invite a Mate',
      invite_sub: 'Share your pass code. When a mate scans their first Grass receipt, you both earn +1 bonus stamp (demo).',
      btn_copy: 'Copy',
      btn_copied: 'Copied!',
      btn_sim_ref: "Simulate Mate's First Scan (+1 Stamp)",
      review_title: 'Enjoyed Your Pint?',
      review_sub: 'Leave an honest review for Grass British Pub on Google Maps. Direct link — never gated or incentivised.',
      btn_google_review: 'Rate us on Google',
      how_eyebrow: 'BUILT FOR MATCHDAYS',
      how_title: 'How It Works at a Busy Bar',
      step1_title: 'Zero till slowdown',
      step1_body: 'Staff hand out the normal fiscal receipt (paragon) as usual. No POS integration and no scanning queues at the taps.',
      step2_title: 'Guest scans at the table',
      step2_body: 'Guests open their Grass Wallet pass and snap the receipt photo in 3 seconds. Stamps pop onto the card automatically.',
      step3_title: 'Anti-fraud by default',
      step3_body: 'Production OCR checks Venue NIP, unique receipt number, date/time window, and minimum spend — duplicate receipts and other bars are auto-blocked.',
      footer_disclaimer: 'Interactive loyalty demo. Sample receipts, DEMO NIP 000-000-00-00, and sample reward terms are placeholders for preview purposes.',
      scanner_eyebrow: 'PARAGON FISKALNY CHECK',
      scanner_title: 'Scan Bar Receipt',
      camera_label: '1. Snap a Real Receipt Photo',
      camera_hint: 'Uses phone camera',
      camera_cta: 'Take Receipt Photo or Upload',
      camera_sub: 'Snap any bar receipt to preview the scan animation',
      manual_id_label: 'Optional Receipt No.',
      manual_stamps_label: 'Stamps',
      sim_label: '2. 1-Tap Demo Receipt Simulator',
      sim_hint: 'Test valid & fraud cases',
      sim_valid1_meta: '2x Draught · Today 20:14 · Grass Demo NIP',
      sim_valid2_meta: 'Matchday Round · Today 21:05 · Grass Demo NIP',
      sim_badge_block: 'Anti-Fraud',
      sim_badge_nip: 'Wrong NIP',
      sim_dup_meta: 'Re-scans an already claimed receipt number',
      sim_wrong_meta: 'NIP 999-999-99-99 does not match Grass',
      sim_fill_10: 'Fast-forward to 10/10 (Test Reward Code)',
      ocr_title: 'How production paragon fiskalny check works:',
      ocr_body: 'Verifies Venue NIP + Unique Receipt No. + Date/Time + Minimum Spend (set by pub). Every claimed receipt ID is locked in the ledger.',
      push_now: 'now',
      free_tag: 'FREE',
      progress_remaining: (n) => n === 1 ? '1 stamp to your sample reward' : n + ' stamps to your sample reward',
      progress_ready: '10 / 10 — Sample reward ready at the bar!',
      scan_step1: 'Reading fiscal receipt...',
      scan_step2: 'Checking Venue NIP (DEMO 000-000-00-00)...',
      scan_step3: 'Verifying unique receipt number...',
      verified_title: (stamps) => stamps === 1 ? 'Receipt Verified · +1 Stamp Added' : 'Receipt Verified · +' + stamps + ' Stamps Added',
      verified_desc: (id) => 'Receipt ' + id + ' matched Grass Demo NIP and was locked against duplicate scans.',
      dup_title: 'Duplicate Receipt Blocked',
      dup_desc: (id) => 'Receipt ' + id + ' already claimed — each fiscal receipt can only be stamped once.',
      nip_title: 'Wrong Venue Blocked',
      nip_desc: (id) => 'Receipt ' + id + ' (NIP 999-999-99-99) does not match Grass British Pub.',
      already_claimed_badge: 'Claimed · tap to test block',
      stamp_plus: (n) => n === 1 ? '+1 stamp' : '+' + n + ' stamps',
      blocked_badge: 'Blocked',
      redeemed_badge: 'Redeemed',
      referral_badge: '+1 bonus',
      push_remaining: (n) => 'Premier League kick-off in 30 mins on Szeroka — ' + n + (n === 1 ? ' stamp' : ' stamps') + ' away from your sample free pint!',
      push_ready: 'Premier League kick-off in 30 mins on Szeroka — your sample free pint is unlocked and waiting at the bar!',
      dup_btn_title: (id) => 'Try Duplicate Scan (' + id + ')',
      sim_ref_item: 'Mate Referral · GRASS-MATE',
      photo_item: 'Camera Photo Receipt (Demo)',
      redeem_item: 'Bartender Reward Redemption',
    },
    pl: {
      back_site: 'Strona Grass',
      demo_badge: 'WERSJA DEMO',
      eyebrow: 'KARTA W PORTFELU · SKAN PARAGONU',
      hero_title: 'Karta Stałego Gościa Grass',
      hero_sub: 'Zeskanuj paragon przy stoliku. Pieczątki naliczają się same — bez aplikacji i bez spowalniania baru.',
      card_strip_label: 'Karta Pieczątkowa',
      reward_unlocked_title: 'Przykładowa nagroda odblokowana!',
      reward_unlocked_desc: 'Pokaż ten jednorazowy kod barmanowi, aby odebrać przykładowe darmowe piwo z kija.',
      one_time_code: 'JEDNORAZOWY KOD BAROWY',
      btn_redeemed: 'Barman zatwierdził · Nowa karta',
      sample_reward_note: 'Przykładowa nagroda: Darmowe piwo przy 10. pieczątce — zasady ustala pub',
      meta_member: 'NUMER KARTY',
      meta_nip: 'WERYFIKACJA LOKALU',
      wallet_ready: 'Gotowe na Apple Wallet i Google Wallet',
      reset_demo: 'Resetuj demo',
      cta_scan: 'Zeskanuj paragon',
      cta_push: 'Podgląd powiadomienia meczowego',
      history_title: 'Zeskanowane paragony',
      history_sub: 'Każdy numer paragonu fiskalnego można wykorzystać tylko raz.',
      invite_title: 'Zaproś znajomego',
      invite_sub: 'Udostępnij swój kod. Gdy znajomy zeskanuje pierwszy paragon w Grass, oboje dostajecie +1 pieczątkę (demo).',
      btn_copy: 'Kopiuj',
      btn_copied: 'Skopiowano!',
      btn_sim_ref: 'Symuluj pierwszy skan znajomego (+1)',
      review_title: 'Smakowało piwo?',
      review_sub: 'Zostaw szczerą opinię o Grass British Pub w Mapach Google. Bezpośredni link — bez zachęt i blokad.',
      btn_google_review: 'Oceń nas w Google',
      how_eyebrow: 'STWORZONE NA DNI MECZOWE',
      how_title: 'Jak to działa w pełnym barze',
      step1_title: 'Zero spowalniania kasy',
      step1_body: 'Barmani wydają zwykły paragon fiskalny jak zawsze. Bez integracji z POS i bez kolejek przy kranach.',
      step2_title: 'Gość skanuje przy stoliku',
      step2_body: 'Gość otwiera kartę Grass w portfelu i robi zdjęcie paragonu w 3 sekundy. Pieczątki wskakują automatycznie.',
      step3_title: 'Ochrona przed nadużyciami',
      step3_body: 'Produkcyjny OCR sprawdza NIP lokalu, unikalny numer paragonu, datę/godzinę i próg kwoty — duplikaty i inne bary są blokowane.',
      footer_disclaimer: 'Interaktywna wersja demo. Przykładowe paragony, DEMO NIP 000-000-00-00 i opis nagrody służą wyłącznie do podglądu.',
      scanner_eyebrow: 'WERYFIKACJA PARAGONU FISKALNEGO',
      scanner_title: 'Zeskanuj paragon z baru',
      camera_label: '1. Zrób zdjęcie prawdziwego paragonu',
      camera_hint: 'Używa aparatu w telefonie',
      camera_cta: 'Zrób zdjęcie lub wybierz z galerii',
      camera_sub: 'Zrób zdjęcie dowolnego paragonu, aby przetestować skaner',
      manual_id_label: 'Opcjonalny nr paragonu',
      manual_stamps_label: 'Pieczątki',
      sim_label: '2. Symulator paragonów (1 kliknięcie)',
      sim_hint: 'Przetestuj poprawne i blokady',
      sim_valid1_meta: '2x Piwo z kija · Dziś 20:14 · Demo NIP Grass',
      sim_valid2_meta: 'Kolejka meczowa · Dziś 21:05 · Demo NIP Grass',
      sim_badge_block: 'Anty-duplikat',
      sim_badge_nip: 'Inny NIP',
      sim_dup_meta: 'Ponowny skan już użytego numeru paragonu',
      sim_wrong_meta: 'NIP 999-999-99-99 nie pasuje do Grass',
      sim_fill_10: 'Przeskocz do 10/10 (Test kodu nagrody)',
      ocr_title: 'Jak działa weryfikacja paragonu fiskalnego na produkcji:',
      ocr_body: 'Sprawdza NIP lokalu + unikalny numer paragonu + datę/godzinę + minimalną kwotę (ustalaną przez pub). Każdy numer paragonu jest blokowany po użyciu.',
      push_now: 'teraz',
      free_tag: 'GRATIS',
      progress_remaining: (n) => {
        if (n === 1) return 'Jeszcze 1 pieczątka do przykładowej nagrody';
        if (n >= 2 && n <= 4) return 'Jeszcze ' + n + ' pieczątki do przykładowej nagrody';
        return 'Jeszcze ' + n + ' pieczątek do przykładowej nagrody';
      },
      progress_ready: '10 / 10 — Przykładowa nagroda gotowa przy barze!',
      scan_step1: 'Odczyt paragonu fiskalnego...',
      scan_step2: 'Sprawdzanie NIP lokalu (DEMO 000-000-00-00)...',
      scan_step3: 'Weryfikacja unikalnego numeru paragonu...',
      verified_title: (stamps) => stamps === 1 ? 'Paragon zweryfikowany · +1 pieczątka' : 'Paragon zweryfikowany · +' + stamps + ' pieczątki',
      verified_desc: (id) => 'Paragon ' + id + ' zgadza się z Demo NIP Grass i został zapisany przeciw duplikatom.',
      dup_title: 'Duplikat paragonu zablokowany',
      dup_desc: (id) => 'Paragon ' + id + ' został już wykorzystany — każdy paragon fiskalny można zeskanować tylko raz.',
      nip_title: 'Inny lokal zablokowany',
      nip_desc: (id) => 'Paragon ' + id + ' (NIP 999-999-99-99) nie należy do Grass British Pub.',
      already_claimed_badge: 'Użyty · kliknij test blokady',
      stamp_plus: (n) => n === 1 ? '+1 pieczątka' : '+' + n + ' pieczątki',
      blocked_badge: 'Zablokowano',
      redeemed_badge: 'Odebrano',
      referral_badge: '+1 bonus',
      push_remaining: (n) => 'Start Premier League za 30 min na Szerokiej — brakuje Ci tylko ' + n + ' do przykładowego darmowego piwa!',
      push_ready: 'Start Premier League za 30 min na Szerokiej — Twoja przykładowa nagroda czeka już przy barze!',
      dup_btn_title: (id) => 'Test duplikatu (' + id + ')',
      sim_ref_item: 'Polecenie znajomego · GRASS-MATE',
      photo_item: 'Zdjęcie paragonu z aparatu (Demo)',
      redeem_item: 'Odbiór nagrody przy barze',
    }
  };

  function defaultState() {
    return {
      stamps: 3,
      rewardCode: null,
      claimedIds: ['#04688', '#04715', '#04790'],
      history: [
        { id: '#04790', detail: '1x Draught (Sample)', time: 'Yesterday 21:40', stamps: 1, status: 'verified' },
        { id: '#04715', detail: '1x Draught (Sample)', time: 'Sat 19:22', stamps: 1, status: 'verified' },
        { id: '#04688', detail: '1x Draught (Sample)', time: 'Thu 20:05', stamps: 1, status: 'verified' },
      ]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      if (typeof parsed.stamps !== 'number' || !Array.isArray(parsed.claimedIds)) return defaultState();
      return parsed;
    } catch (e) {
      return defaultState();
    }
  }

  let state = loadState();
  let lang = document.documentElement.lang === 'pl' ? 'pl' : 'en';
  let isScanning = false;
  let pushTimer = null;

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function t(key) {
    return I18N[lang][key] !== undefined ? I18N[lang][key] : (I18N.en[key] || key);
  }

  function genCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = 'GRS-';
    for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  function nowLabel() {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return (lang === 'pl' ? 'Dziś ' : 'Today ') + hh + ':' + mm;
  }

  function pintSvg() {
    return '<svg class="stamp-pint" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 3h13l-1.35 16.2A2 2 0 0 1 15.16 21H8.84a2 2 0 0 1-1.99-1.8L5.5 3zm2.18 2 .25 3h8.14l.25-3H7.68z"/></svg>';
  }

  const $grid = document.getElementById('stamp-grid');
  const $progressFill = document.getElementById('progress-fill');
  const $progressHeadline = document.getElementById('progress-headline');
  const $countBadge = document.getElementById('card-count-badge');
  const $walletCard = document.getElementById('wallet-card');
  const $rewardBanner = document.getElementById('reward-banner');
  const $rewardCode = document.getElementById('reward-code');
  const $historyList = document.getElementById('history-list');
  const $historyCount = document.getElementById('history-count');
  const $modal = document.getElementById('scanner-modal');
  const $scanStage = document.getElementById('scan-stage');
  const $scanPreviewImg = document.getElementById('scan-preview-img');
  const $thermalPreview = document.getElementById('thermal-preview');
  const $scanLaser = document.getElementById('scan-laser');
  const $scanStatusText = document.getElementById('scan-status-text');
  const $scanResult = document.getElementById('scan-result');
  const $resultIcon = document.getElementById('result-icon');
  const $resultTitle = document.getElementById('result-title');
  const $resultDesc = document.getElementById('result-desc');
  const $pushToast = document.getElementById('push-toast');
  const $pushBody = document.getElementById('push-body');

  function renderI18n() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (typeof val === 'string') el.textContent = val;
    });
    document.querySelectorAll('.lang-switch button').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
    });
  }

  function renderPass(popFromIndex) {
    if (popFromIndex === undefined) popFromIndex = -1;
    $grid.innerHTML = '';
    for (let i = 0; i < MAX_STAMPS; i++) {
      const filled = i < state.stamps;
      const isFinal = i === MAX_STAMPS - 1;
      const slot = document.createElement('div');
      slot.className = 'stamp-slot'
        + (filled ? ' is-filled' : '')
        + (isFinal ? ' is-final' : '')
        + (popFromIndex >= 0 && i >= popFromIndex && i < state.stamps ? ' is-pop' : '');
      slot.setAttribute('role', 'listitem');
      slot.setAttribute('aria-label', 'Stamp ' + (i + 1) + (filled ? ' earned' : ''));
      const labelHtml = (isFinal && !filled)
        ? '<span class="stamp-free-tag">' + t('free_tag') + '</span>'
        : '<span class="stamp-num">' + (i + 1) + '</span>';
      slot.innerHTML = pintSvg() + labelHtml;
      $grid.appendChild(slot);
    }

    const pct = Math.min(100, (state.stamps / MAX_STAMPS) * 100);
    $progressFill.style.width = pct + '%';
    $countBadge.textContent = state.stamps + ' / ' + MAX_STAMPS;

    const remaining = Math.max(0, MAX_STAMPS - state.stamps);
    if (remaining === 0) {
      if (!state.rewardCode) {
        state.rewardCode = genCode();
        saveState();
      }
      $walletCard.classList.add('is-unlocked');
      $rewardBanner.hidden = false;
      $rewardCode.textContent = state.rewardCode;
      $progressHeadline.textContent = t('progress_ready');
    } else {
      $walletCard.classList.remove('is-unlocked');
      $rewardBanner.hidden = true;
      $progressHeadline.textContent = t('progress_remaining')(remaining);
    }

    renderSimBadges();
  }

  function renderSimBadges() {
    const b1 = document.getElementById('sim-badge-valid1');
    const b2 = document.getElementById('sim-badge-valid2');
    const dupTitle = document.getElementById('sim-dup-title');

    if (state.claimedIds.includes('#04821')) {
      b1.textContent = t('already_claimed_badge');
      b1.className = 'sim-badge sim-badge-red';
    } else {
      b1.textContent = t('stamp_plus')(1);
      b1.className = 'sim-badge sim-badge-green';
    }

    if (state.claimedIds.includes('#04903')) {
      b2.textContent = t('already_claimed_badge');
      b2.className = 'sim-badge sim-badge-red';
    } else {
      b2.textContent = t('stamp_plus')(2);
      b2.className = 'sim-badge sim-badge-green';
    }

    const dupTarget = state.claimedIds.includes('#04821') ? '#04821' : '#04790';
    dupTitle.textContent = t('dup_btn_title')(dupTarget);
  }

  function escapeHtml(str) {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(str).replace(/[&<>"']/g, (c) => map[c]);
  }

  function renderHistory() {
    $historyCount.textContent = String(state.history.length);
    $historyList.innerHTML = '';
    state.history.slice(0, 10).forEach((item) => {
      const li = document.createElement('li');
      li.className = 'history-item' + (item.status === 'blocked' ? ' is-blocked' : '');
      let badgeText = t('stamp_plus')(item.stamps || 1);
      if (item.status === 'blocked') badgeText = t('blocked_badge');
      if (item.status === 'redeemed') badgeText = t('redeemed_badge');
      if (item.status === 'referral') badgeText = t('referral_badge');

      li.innerHTML =
        '<div class="history-left">' +
          '<span class="history-id">' + escapeHtml(item.id) + '</span>' +
          '<span class="history-meta">' + escapeHtml(item.detail) + ' · ' + escapeHtml(item.time) + '</span>' +
        '</div>' +
        '<span class="history-badge">' + escapeHtml(badgeText) + '</span>';
      $historyList.appendChild(li);
    });
  }

  function openModal() {
    $modal.hidden = false;
    document.body.style.overflow = 'hidden';
    $scanResult.hidden = true;
    $scanStage.hidden = true;
  }

  function closeModal() {
    if (isScanning) return;
    $modal.hidden = true;
    document.body.style.overflow = '';
  }

  function showResult(ok, title, desc) {
    $scanResult.hidden = false;
    $scanResult.className = 'scan-result ' + (ok ? 'is-ok' : 'is-error');
    $resultIcon.textContent = ok ? '✓' : '!';
    $resultTitle.textContent = title;
    $resultDesc.textContent = desc;
  }

  function runScan(opts) {
    if (isScanning) return;
    isScanning = true;
    $scanResult.hidden = true;
    $scanStage.hidden = false;
    $scanLaser.classList.remove('is-paused');
    const dotStart = document.querySelector('.status-dot');
    if (dotStart) dotStart.classList.remove('is-done');

    if (opts.photoUrl) {
      $scanPreviewImg.src = opts.photoUrl;
      $scanPreviewImg.hidden = false;
      $thermalPreview.hidden = true;
    } else {
      $scanPreviewImg.hidden = true;
      $thermalPreview.hidden = false;
      document.getElementById('thermal-venue').textContent = opts.venueName;
      document.getElementById('thermal-nip').textContent = 'DEMO NIP ' + opts.nip;
      document.getElementById('thermal-items').textContent = opts.itemsLabel;
      document.getElementById('thermal-id').textContent = 'PARAGON ' + opts.receiptId;
      document.getElementById('thermal-time').textContent = nowLabel();
    }

    $scanStatusText.textContent = t('scan_step1');
    setTimeout(() => { $scanStatusText.textContent = t('scan_step2'); }, 380);
    setTimeout(() => { $scanStatusText.textContent = t('scan_step3'); }, 780);

    setTimeout(() => {
      $scanLaser.classList.add('is-paused');
      const dot = document.querySelector('.status-dot');
      if (dot) dot.classList.add('is-done');
      isScanning = false;

      if (opts.nip !== DEMO_NIP) {
        state.history.unshift({
          id: 'PARAGON ' + opts.receiptId,
          detail: opts.venueName + ' · NIP mismatch',
          time: nowLabel(),
          stamps: 0,
          status: 'blocked'
        });
        saveState();
        renderHistory();
        $scanStatusText.textContent = t('nip_title');
        showResult(false, t('nip_title'), t('nip_desc')(opts.receiptId));
        return;
      }

      if (state.claimedIds.includes(opts.receiptId)) {
        state.history.unshift({
          id: 'PARAGON ' + opts.receiptId,
          detail: 'Duplicate attempt blocked',
          time: nowLabel(),
          stamps: 0,
          status: 'blocked'
        });
        saveState();
        renderHistory();
        $scanStatusText.textContent = t('dup_title');
        showResult(false, t('dup_title'), t('dup_desc')(opts.receiptId));
        return;
      }

      const prevStamps = state.stamps;
      state.claimedIds.push(opts.receiptId);
      state.stamps = Math.min(MAX_STAMPS, state.stamps + opts.stampsToAdd);
      if (state.stamps >= MAX_STAMPS && !state.rewardCode) {
        state.rewardCode = genCode();
      }
      state.history.unshift({
        id: 'PARAGON ' + opts.receiptId,
        detail: opts.itemsLabel,
        time: nowLabel(),
        stamps: opts.stampsToAdd,
        status: 'verified'
      });
      saveState();
      renderPass(prevStamps);
      renderHistory();
      $scanStatusText.textContent = t('verified_title')(opts.stampsToAdd);
      showResult(true, t('verified_title')(opts.stampsToAdd), t('verified_desc')(opts.receiptId));
    }, 1250);
  }

  function showPushPreview() {
    const remaining = Math.max(0, MAX_STAMPS - state.stamps);
    $pushBody.textContent = remaining === 0 ? t('push_ready') : t('push_remaining')(remaining);
    $pushToast.hidden = false;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => { $pushToast.hidden = true; }, 6200);
  }

  document.querySelectorAll('.lang-switch button').forEach((btn) => {
    btn.addEventListener('click', () => {
      lang = btn.dataset.lang === 'pl' ? 'pl' : 'en';
      try { localStorage.setItem('grass-lang', lang); } catch (e) {}
      renderI18n();
      renderPass();
      renderHistory();
    });
  });

  document.getElementById('btn-open-scanner').addEventListener('click', openModal);
  document.getElementById('btn-close-scanner').addEventListener('click', closeModal);
  $modal.addEventListener('click', (e) => {
    if (e.target === $modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$modal.hidden) closeModal();
  });

  const $fileInput = document.getElementById('receipt-file-input');
  $fileInput.addEventListener('change', () => {
    const file = $fileInput.files && $fileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const manualRaw = document.getElementById('manual-receipt-id').value.trim();
      const autoNum = '#' + String(Math.floor(5000 + Math.random() * 4800)).padStart(5, '0');
      const receiptId = manualRaw ? (manualRaw.startsWith('#') ? manualRaw : '#' + manualRaw) : autoNum;
      const stampsToAdd = parseInt(document.getElementById('manual-stamps').value, 10) || 1;
      runScan({
        receiptId: receiptId,
        venueName: 'GRASS BRITISH PUB',
        nip: DEMO_NIP,
        itemsLabel: t('photo_item'),
        stampsToAdd: stampsToAdd,
        photoUrl: String(reader.result)
      });
      $fileInput.value = '';
    };
    reader.readAsDataURL(file);
  });

  document.querySelectorAll('.sim-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.sim;
      if (mode === 'valid1') {
        runScan({
          receiptId: '#04821',
          venueName: 'GRASS BRITISH PUB',
          nip: DEMO_NIP,
          itemsLabel: '2x Draught (Sample)',
          stampsToAdd: 1
        });
      } else if (mode === 'valid2') {
        runScan({
          receiptId: '#04903',
          venueName: 'GRASS BRITISH PUB',
          nip: DEMO_NIP,
          itemsLabel: 'Matchday Round (Sample)',
          stampsToAdd: 2
        });
      } else if (mode === 'duplicate') {
        const dupId = state.claimedIds.includes('#04821') ? '#04821' : '#04790';
        runScan({
          receiptId: dupId,
          venueName: 'GRASS BRITISH PUB',
          nip: DEMO_NIP,
          itemsLabel: '2x Draught (Repeat Scan)',
          stampsToAdd: 1
        });
      } else if (mode === 'wrongVenue') {
        runScan({
          receiptId: '#99104',
          venueName: 'OTHER BAR GDAŃSK',
          nip: '999-999-99-99',
          itemsLabel: '2x Lager (Other Bar)',
          stampsToAdd: 1
        });
      }
    });
  });

  document.getElementById('btn-fill-reward').addEventListener('click', () => {
    if (isScanning) return;
    const prev = state.stamps;
    state.stamps = MAX_STAMPS;
    state.rewardCode = state.rewardCode || genCode();
    state.history.unshift({
      id: 'DEMO FAST-FORWARD',
      detail: 'Reward unlock test',
      time: nowLabel(),
      stamps: Math.max(0, MAX_STAMPS - prev),
      status: 'verified'
    });
    saveState();
    renderPass(prev);
    renderHistory();
    closeModal();
    $walletCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  document.getElementById('btn-redeem').addEventListener('click', () => {
    const code = state.rewardCode || 'GRS-DEMO';
    state.stamps = 0;
    state.rewardCode = null;
    state.history.unshift({
      id: 'CODE ' + code,
      detail: t('redeem_item'),
      time: nowLabel(),
      stamps: 0,
      status: 'redeemed'
    });
    saveState();
    renderPass();
    renderHistory();
  });

  document.getElementById('btn-reset-demo').addEventListener('click', () => {
    state = defaultState();
    saveState();
    renderPass();
    renderHistory();
  });

  document.getElementById('btn-preview-push').addEventListener('click', showPushPreview);
  document.getElementById('push-close').addEventListener('click', () => {
    $pushToast.hidden = true;
    clearTimeout(pushTimer);
  });

  const $copyBtn = document.getElementById('btn-copy-code');
  $copyBtn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('GRASS-MATE'); } catch (e) {}
    $copyBtn.textContent = t('btn_copied');
    setTimeout(() => { $copyBtn.textContent = t('btn_copy'); }, 1800);
  });

  document.getElementById('btn-sim-referral').addEventListener('click', () => {
    const prev = state.stamps;
    state.stamps = Math.min(MAX_STAMPS, state.stamps + 1);
    if (state.stamps >= MAX_STAMPS && !state.rewardCode) state.rewardCode = genCode();
    state.history.unshift({
      id: 'REFERRAL',
      detail: t('sim_ref_item'),
      time: nowLabel(),
      stamps: 1,
      status: 'referral'
    });
    saveState();
    renderPass(prev);
    renderHistory();
    $walletCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  renderI18n();
  renderPass();
  renderHistory();
})();
