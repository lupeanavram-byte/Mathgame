/* MathQuest — screens, router and gameplay.
   Screens are plain sections in index.html that get filled in and shown one
   at a time. Nothing here talks to localStorage directly: that's store.js. */
(function (MQ) {
  'use strict';

  const $ = function (sel) { return document.querySelector(sel); };
  const $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  const el = function (tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const T = function (k, v) { return MQ.i18n.t(k, v); };
  const TN = function (k, v) { return MQ.i18n.tNested(k, v); };
  const fmt = function (n) { return MQ.i18n.num(n); };
  const num = function (v) { return parseFloat(String(v).replace(',', '.')); };

  /* ================= state ================= */
  const data = MQ.store.load();
  let mission = null;
  let timers = [];
  let screen = 'map';

  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  function boot() {
    const saved = data.lang;
    MQ.i18n.set(saved || detectLang());
    MQ.audio.setSound(data.sound);
    MQ.audio.setMusic(data.music);
    applyLang();
    renderTop();
    renderMap();
    renderShop();
    renderProfile();
    renderDaily();
    show('map');
    document.documentElement.dataset.ready = '1';
  }

  function detectLang() {
    const nav = (navigator.language || 'en').toLowerCase();
    return nav.indexOf('ro') === 0 ? 'ro' : 'en';
  }

  /* ================= chrome ================= */
  const RANK_KEY = { 1: 'Cadet', 2: 'Navigator', 3: 'Pilot', 4: 'Captain', 5: 'Commander', 6: 'Admiral' };

  function renderTop() {
    const level = MQ.progress.levelOf(data.xp);
    $('#rankName').textContent = MQ.progress.rankOf(level);
    $('#levelNum').textContent = level;
    $('#xpTotal').textContent = data.xp;
    const into = MQ.progress.xpIntoLevel(data.xp);
    $('#levelFill').style.width = into + '%';
    $('#levelBar').setAttribute('aria-valuenow', into);
    $('#coinsTop').textContent = data.coins;
    const streak = MQ.progress.currentStreak(data);
    $('#streak').textContent = '🔥 ' + streak;
    $('#streak').setAttribute('aria-label', 'Daily streak: ' + streak);
    $('#avatarTop').innerHTML = MQ.skins.svg(data.skin, 34);
  }

  function show(name) {
    clearTimers();
    screen = name;
    $$('.screen').forEach(function (s) { s.hidden = (s.id !== 'screen-' + name); });
    $$('.tabbar button').forEach(function (b) {
      b.setAttribute('aria-current', String(b.dataset.screen === name));
    });
    window.scrollTo(0, 0);
    const target = $('#screen-' + name + ' h1');
    if (target) target.focus({ preventScroll: true });
  }

  function applyLang() {
    MQ.i18n.set(data.lang || detectLang());
    document.documentElement.lang = MQ.i18n.lang;
    $$('[data-t]').forEach(function (n) { n.textContent = T(n.dataset.t); });
    $('#appTitle').textContent = T('appName');
    renderTop();
    renderMap();
    renderShop();
    renderProfile();
    renderDaily();
  }

  function setLang(lang) {
    data.lang = lang;
    MQ.store.save();
    applyLang();
    MQ.audio.play('tap');
  }

  /* ================= galaxy map ================= */
  function renderMap() {
    const wrap = $('#planets');
    wrap.innerHTML = '';
    for (let g = 1; g <= 8; g++) {
      const unlocked = MQ.progress.isUnlocked(g);
      const stars = data.starsByGrade[String(g)] || 0;
      const card = el('button', 'planet' + (unlocked ? '' : ' locked') + (data.grade === g ? ' selected' : ''));
      card.type = 'button';
      card.dataset.grade = g;
      card.setAttribute('aria-label', T('grade') + ' ' + g + ' — ' + TN('gradeDesc.' + g));
      card.innerHTML =
        '<span class="planet-orb" aria-hidden="true"><span class="planet-ring"></span></span>' +
        '<span class="planet-num">' + g + '</span>' +
        '<span class="planet-name">' + TN('grades.' + g) + '</span>' +
        '<span class="planet-stars" aria-label="' + stars + ' of 3 stars">' +
          '★★★'.slice(0, stars).split('').join('') +
          '<i>' + '★★★'.slice(stars).split('').join('') + '</i>' +
        '</span>' +
        (unlocked ? '' : '<span class="planet-lock" aria-hidden="true">🔒</span>');
      if (!unlocked) {
        card.setAttribute('aria-disabled', 'true');
        card.addEventListener('click', function () {
          const need = g - 1;
          flash(T('unlockAt', { n: need }));
          MQ.audio.play('wrong');
        });
      } else {
        card.addEventListener('click', function () {
          data.grade = g;
          MQ.store.save();
          MQ.audio.play('tap');
          renderMap();
          flash(T('grade') + ' ' + g + ' · ' + TN('gradeDesc.' + g));
        });
      }
      wrap.appendChild(card);
    }
    /* start button reflects the selected grade */
    const g = data.grade;
    const acc = MQ.store.accuracy(g);
    $('#mapGradeLine').textContent =
      T('grade') + ' ' + g + ' · ' + TN('gradeDesc.' + g) +
      (acc === null ? '' : ' · ' + MQ.progress.difficultyLabel(MQ.progress.difficultyFor(g)));
    $('#startBtn').disabled = !MQ.progress.isUnlocked(g);
    $('#startBtn').innerHTML = '<span aria-hidden="true">🚀</span> ' + T('startMission') +
      ' <span class="arrow" aria-hidden="true">→</span>';

    /* the mastery test for the planet in front of you */
    const cleared = MQ.progress.passedTest(g);
    const testBtn = $('#testBtn');
    testBtn.hidden = !MQ.progress.isUnlocked(g);
    testBtn.className = 'btn ' + (cleared ? 'ghost' : 'test');
    testBtn.innerHTML = cleared
      ? '✅ ' + T('planetCleared') + ' · ' + T('retakeTest')
      : '🧪 ' + T('testTitle') + ' <span class="arrow" aria-hidden="true">→</span>';
    const t = MQ.store.data.tests && MQ.store.data.tests[String(g)];
    $('#testLine').textContent = cleared
      ? T('testPassedLine')
      : (t && t.attempts ? T('testBestLine', { a: t.best, b: MQ.progress.TEST_QUESTIONS })
                         : T('testSub'));
  }

  let flashTimer = null;
  function flash(msg) {
    const n = $('#mapFlash');
    n.textContent = msg;
    n.classList.add('on');
    if (flashTimer) clearTimeout(flashTimer);
    flashTimer = setTimeout(function () { n.classList.remove('on'); }, 2600);
  }

  /* ================= mission ================= */  function startMission(opts) {
    opts = opts || {};
    const grade = opts.grade === undefined ? data.grade : opts.grade;
    const daily = !!opts.daily;
    const testing = !!opts.test;
    const total = testing ? MQ.progress.TEST_QUESTIONS
                : daily ? MQ.progress.DAILY_QUESTIONS
                : MQ.progress.QUESTIONS;
    const seed = daily ? MQ.progress.dailySeed() : undefined;

    mission = {
      grade: grade,
      daily: daily,
      test: testing,
      total: total,
      index: -1,
      correct: 0,
      xpEarned: 0,
      coinsEarned: 0,
      combo: 0,
      bestCombo: 0,
      tries: 0,
      hintUsed: false,
      anyHint: false,
      answers: [],
      q: null,
      lastKey: null,
      startLevel: MQ.progress.levelOf(data.xp),
      startXp: data.xp,
      startTime: Date.now(),
      state: 'answering',
      difficulty: testing ? MQ.progress.testDifficulty(grade)
                : daily ? 1
                : MQ.progress.difficultyFor(grade),
      seed: seed
    };
    if (!daily) {
      const res = MQ.progress.markPlayedToday(data);
      MQ.store.save();
      if (res.changed) MQ.audio.play('unlock');
    }
    renderTop();
    show('mission');
    nextQuestion();
  }

  function nextQuestion() {
    const m = mission;
    m.index++;
    if (m.index >= m.total) { finishMission(); return; }
    const boss = (m.index === m.total - 1 && !m.daily && !m.test);
    let q;
    let guard = 0;
    do {
      const sub = m.seed === undefined ? undefined : (m.seed + m.index * 7919);
      q = MQ.content.make(m.grade, m.difficulty, sub);
      guard++;
    } while (q && q.key === m.lastKey && guard < 30);
    m.q = q;
    m.lastKey = q.key;
    m.tries = 0;
    m.hintUsed = false;
    m.boss = boss;
    m.state = 'answering';

    $('#qCount').textContent = T('questionOf', { a: m.index + 1, b: m.total });
    $('#question').textContent = q.text;
    $('#bossBadge').hidden = !boss;
    if (boss) $('#bossBadge').textContent = '👑 ' + T('bossRound');
    const input = $('#answer');
    input.value = '';
    input.readOnly = false;
    input.className = '';
    input.inputMode = (q.answer === Math.round(q.answer)) ? 'numeric' : 'decimal';
    input.setAttribute('aria-describedby', 'feedback');
    setFeedback('', '');
    $('#hint').hidden = true;
    $('#hintList').innerHTML = '';
    $('#explain').hidden = true;
    $('#explainList').innerHTML = '';
    $('#hintBtn').disabled = false;
    $('#checkBtn').textContent = T('check');
    $('#signBtn').hidden = (m.grade < 7);
    $('#comboWrap').hidden = m.combo === 0;
    $('#combo').textContent = m.combo;
    renderProgress();
    input.focus({ preventScroll: true });
  }

  function renderProgress() {
    const m = mission;
    const done = Math.min(m.index + (m.state === 'answering' ? 0 : 1), m.total);
    const pct = done / m.total;
    $('#track').style.setProperty('--p', pct);
    $('#track').setAttribute('aria-valuenow', done);
    $('#track').setAttribute('aria-valuemax', m.total);
    $('#qDots').innerHTML = Array.from({ length: m.total }, function (_, i) {
      const cls = i < done ? 'dot done' : (i === m.index ? 'dot now' : 'dot');
      return '<span class="' + cls + '"></span>';
    }).join('');
  }

  function setFeedback(text, kind) {
    const f = $('#feedback');
    f.textContent = text;
    f.className = 'feedback' + (kind ? ' ' + kind : '');
  }

  function shake() {
    const input = $('#answer');
    input.classList.remove('shake');
    void input.offsetWidth;
    input.classList.add('shake');
  }

  function onSubmit(e) {
    if (e) e.preventDefault();
    MQ.audio.unlock();
    const m = mission;
    if (!m || m.state === 'locked') return;
    if (m.state === 'revealed') { nextQuestion(); return; }

    const input = $('#answer');
    const value = num(input.value);
    if (input.value.trim() === '' || isNaN(value)) {
      setFeedback(T('typeNumber'), '');
      input.focus({ preventScroll: true });
      return;
    }

    const right = Math.abs(value - m.q.answer) < 1e-9;
    m.answers.push({
      text: m.q.text, given: input.value.trim(), answer: m.q.answer,
      correct: right, explain: m.q.explain || m.q.hint, usedHint: m.hintUsed
    });
    MQ.store.recordResult(m.grade, right);

    if (right) {
      const half = (m.hintUsed || m.tries > 0);
      const gained = MQ.progress.xpFor(m.grade, m.combo, half, m.boss);
      const coins = MQ.progress.coinsFor(m.grade, m.combo, m.boss);
      m.combo++;
      m.bestCombo = Math.max(m.bestCombo, m.combo);
      m.correct++;
      m.xpEarned += gained;
      m.coinsEarned += coins;
      data.xp += gained;
      data.coins += coins;
      data.bestCombo = Math.max(data.bestCombo, m.bestCombo);
      data.level = MQ.progress.levelOf(data.xp);
      MQ.store.save();

      m.state = 'locked';
      input.readOnly = true;
      input.className = 'is-ok';
      $('#hintBtn').disabled = true;
      setFeedback('+' + gained + ' XP   +' + coins + ' 🪙', 'ok');
      $('#comboWrap').hidden = false;
      $('#combo').textContent = m.combo;
      $('#comboWrap').classList.remove('pop');
      void $('#comboWrap').offsetWidth;
      $('#comboWrap').classList.add('pop');
      MQ.audio.play('correct');
      later(function () { MQ.audio.play('coin'); }, 180);
      renderTop();
      renderProgress();
      later(nextQuestion, 1150);
      return;
    }

    m.tries++;
    input.className = 'is-oops';
    shake();
    MQ.audio.play('wrong');
    if (m.tries < 2) {
      setFeedback(T('notQuite'), 'oops');
      input.select();
      input.focus({ preventScroll: true });
      setTimeout(function () { input.classList.remove('is-oops'); }, 900);
    } else {
      m.combo = 0;
      m.state = 'revealed';
      data.bestCombo = Math.max(data.bestCombo, 0);
      MQ.store.save();
      input.value = fmt(m.q.answer);
      input.readOnly = true;
      $('#hintBtn').disabled = true;
      $('#comboWrap').hidden = true;
      setFeedback(T('theAnswerIs', { a: fmt(m.q.answer) }), 'oops');
      showExplain();
      $('#checkBtn').textContent = T('next') + ' ➜';
      renderProgress();
    }
  }

  function showHint() {
    const m = mission;
    if (!m || m.state !== 'answering') return;
    m.hintUsed = true;
    m.anyHint = true;
    MQ.audio.play('tap');
    renderSteps($('#hintList'), m.q.hint);
    $('#hint').hidden = false;
    $('#answer').focus({ preventScroll: true });
  }

  function showExplain() {
    const m = mission;
    renderSteps($('#explainList'), m.q.explain || m.q.hint);
    $('#explain').hidden = false;
  }

  function renderSteps(target, steps) {
    target.innerHTML = '';
    steps.forEach(function (s, i) {
      const li = el('li');
      li.innerHTML = '<span class="step-n">' + (i + 1) + '</span><span>' + escapeHtml(s) + '</span>';
      target.appendChild(li);
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function toggleSign() {
    const input = $('#answer');
    if (input.readOnly) return;
    input.value = input.value.charAt(0) === '-' ? input.value.slice(1) : '-' + input.value;
    MQ.audio.play('tap');
    input.focus({ preventScroll: true });
  }

  function askLeave() {
    if (!mission) { show('map'); return; }
    openModal(T('leaveSure'), T('keepFlying'), function () { closeModal(); },
      T('leaveIt'), function () {
        closeModal();
        mission = null;
        show('map');
      });
  }

  /* ================= results ================= */
  function finishMission() {
    const m = mission;
    const seconds = Math.max(1, Math.round((Date.now() - m.startTime) / 1000));
    const stars = MQ.progress.starsFor(m.correct, m.total);
    const levelNow = MQ.progress.levelOf(data.xp);

    data.missionsFinished++;
    if (!m.daily) {
      const prev = data.starsByGrade[String(m.grade)] || 0;
      data.starsByGrade[String(m.grade)] = Math.max(prev, stars);
      if (stars >= 1 && data.clearedGrades.indexOf(m.grade) === -1) data.clearedGrades.push(m.grade);
    } else {
      data.dailyDate = MQ.progress.dayKey();
      data.dailyStars = stars;
      data.dailyDays++;
    }
    MQ.store.save();

    const newly = MQ.progress.checkAchievements({
      perfect: m.correct === m.total && m.total === MQ.progress.QUESTIONS,
      bestCombo: m.bestCombo,
      noHints: !m.anyHint && m.correct >= 8
    });

    /* ---- results screen ---- */
    $('#resStars').innerHTML = [0, 1, 2].map(function (i) {
      return '<span class="star' + (i < stars ? ' on' : '') + '" aria-hidden="true">★</span>';
    }).join('');
    $('#resStars').setAttribute('aria-label', stars + ' of 3 stars');
    $('#resTitle').textContent =
      m.daily ? T('dailyTitle') :
      stars === 3 ? T('flawless') :
      stars === 2 ? T('great') : T('good');
    $('#resCheer').textContent = m.daily ? T('dailyStars', { n: stars }) : T('keepGoing');
    $('#resScore').textContent = m.correct + '/' + m.total;
    $('#resTime').textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    $('#resStreak').textContent = MQ.progress.currentStreak(data);
    $('#resXp').textContent = '+' + m.xpEarned;
    $('#resCoins').textContent = '+' + m.coinsEarned;
    $('#resCombo').textContent = m.bestCombo;

    const up = $('#levelUp');
    up.hidden = (levelNow <= m.startLevel);
    if (!up.hidden) up.textContent = '🎉 ' + T('levelUp', { n: levelNow, r: MQ.progress.rankOf(levelNow) });

    const achWrap = $('#resAch');
    achWrap.innerHTML = '';
    achWrap.hidden = newly.length === 0;
    newly.forEach(function (id) {
      const row = el('div', 'ach-pop');
      row.innerHTML = '<span class="ach-ico" aria-hidden="true">🏅</span>' +
        '<span><strong>' + escapeHtml(MQ.progress.achTitle(id)) + '</strong>' +
        '<em>' + escapeHtml(MQ.progress.achDesc(id)) + '</em></span>';
      achWrap.appendChild(row);
    });

    /* ---- review list ---- */
    const missed = m.answers.filter(function (a) { return !a.correct; });
    const review = $('#review');
    const reviewWrap = $('#reviewWrap');
    review.innerHTML = '';
    reviewWrap.hidden = false;
    reviewWrap.querySelector('h2').textContent = T('reviewThese');
    if (!missed.length) {
      review.innerHTML = '<p class="muted">' + T('allCorrect') + '</p>';
    } else {
      missed.forEach(function (a) {
        const card = el('details', 'review-card');
        card.innerHTML =
          '<summary><span class="rc-q">' + escapeHtml(a.text) + '</span>' +
          '<span class="rc-a"><s>' + escapeHtml(a.given) + '</s> → <b>' + fmt(a.answer) + '</b></span></summary>' +
          '<ol class="steps"></ol>';
        const list = card.querySelector('ol');
        a.explain.forEach(function (s, i) {
          const li = el('li');
          li.innerHTML = '<span class="step-n">' + (i + 1) + '</span><span>' + escapeHtml(s) + '</span>';
          list.appendChild(li);
        });
        review.appendChild(card);
      });
    }

    $('#againBtn').textContent = T('flyAgain');
    $('#againBtn').hidden = m.daily;
    $('#backBtn').textContent = T('backToMap');

    if (stars > 0) { MQ.audio.play('star'); }
    if (!up.hidden) later(function () { MQ.audio.play('levelup'); }, 400);
    show('results');
    renderTop();

    const nextGrade = m.grade + 1;
    const unlockedNew = !m.daily && stars >= 1 && nextGrade <= 8 &&
      (data.starsByGrade[String(m.grade)] || 0) >= 1 && MQ.progress.isUnlocked(nextGrade);
    $('#nextHint').hidden = !unlockedNew;
    if (unlockedNew) {
      $('#nextHint').textContent = '🔓 ' + T('grade') + ' ' + nextGrade + ' — ' + TN('grades.' + nextGrade) + ' · ' + TN('gradeDesc.' + nextGrade);
      /* a next-mission button appears once the next grade is open */
      $('#nextBtn').hidden = false;
      $('#nextBtn').textContent = T('grade') + ' ' + nextGrade + ' →';
      $('#nextBtn').onclick = function () {
        data.grade = nextGrade; MQ.store.save(); startMission({ grade: nextGrade });
      };
    } else {
      $('#nextBtn').hidden = true;
    }
  }

  /* ================= league screen ================= */
  function renderLeague() {
    MQ.leagues.rollover();
    const rows = MQ.leagues.table();
    const wrap = $('#leagueTable');
    wrap.innerHTML = '';

    rows.forEach(function (r) {
      const row = el('div', 'lb-row' + (r.id === data.activePlayer ? ' me' : '') + (r.rank <= 3 ? ' podium' : ''));
      const medal = r.rank === 1 ? '🥇' : r.rank === 2 ? '🥈' : r.rank === 3 ? '🥉' : r.rank;
      row.innerHTML =
        '<span class="lb-rank">' + medal + '</span>' +
        '<span class="lb-name">' + escapeHtml(r.name) +
          (r.id === data.activePlayer ? ' <em class="you-tag">' + T('playingNow') + '</em>' : '') + '</span>' +
        '<span class="lb-xp">' + r.weeklyXp + ' <small>XP</small></span>';
      if (r.id !== 'solo') {
        const del = el('button', 'lb-del');
        del.type = 'button';
        del.setAttribute('aria-label', T('removePlayer') + ' ' + r.name);
        del.textContent = '✕';
        del.onclick = function () {
          MQ.leagues.removePlayer(r.id);
          renderLeague();
        };
        row.appendChild(del);
      }
      row.onclick = function (e) {
        if (e.target.classList.contains('lb-del')) return;
        if (r.id !== 'solo' && MQ.leagues.select(r.id)) {
          MQ.audio.play('tap');
          renderLeague();
          renderTop();
        }
      };
      wrap.appendChild(row);
    });

    $('#leagueDays').textContent = T('daysLeft', { n: MQ.leagues.daysLeft() });
    $('#leagueName').textContent = T('leagueName.' + MQ.leagues.leagueName(1).toLowerCase());
    $('#leagueEmpty').hidden = data.crew.length > 0;
    $('#soloCard').hidden = false;
    const s = data.solo || { weeklyXp: 0, best: 0, missions: 0 };
    $('#soloXp').textContent = s.weeklyXp;
    $('#soloBest').textContent = s.best;
    $('#soloMissions').textContent = s.missions || 0;
    const active = MQ.leagues.active();
    $('#whoLine').textContent = active
      ? T('playingAs', { n: active.name })
      : T('playingSolo');
  }

  /* ================= daily ================= */
  function renderDaily() {
    const done = MQ.progress.dailyDone(data);
    $('#dailyStatus').textContent = done ? T('dailyDone') : T('dailySub');
    $('#dailyPlay').textContent = done ? T('playDaily') + ' (↻)' : T('playDaily');
    $('#dailyStreak').textContent = MQ.progress.currentStreak(data);
    $('#dailyStarsShown').textContent = done ? '★'.repeat(data.dailyStars) : '☆☆☆';
    $('#dailyNote').textContent = done ? T('tomorrow') : '';
    $('#dailyAvatar').innerHTML = MQ.skins.svg(data.skin, 130);
  }

  /* ================= shop ================= */
  function renderShop() {
    $('#coinBalance').textContent = data.coins;
    const grid = $('#shopGrid');
    grid.innerHTML = '';
    MQ.skins.list.forEach(function (s) {
      const owned = MQ.skins.owned(s.id);
      const worn = data.skin === s.id;
      const card = el('div', 'shop-card' + (worn ? ' worn' : ''));
      card.innerHTML =
        '<div class="shop-preview">' + MQ.skins.svg(s.id, 96) + '</div>' +
        '<p class="shop-name">' + escapeHtml(MQ.skins.name(s.id)) + '</p>';
      const btn = el('button', 'btn small' + (worn ? ' ghost' : ' primary'));
      btn.type = 'button';
      if (worn) {
        btn.textContent = T('equipped');
        btn.disabled = true;
      } else if (owned) {
        btn.textContent = T('equip');
        btn.onclick = function () { MQ.skins.wear(s.id); renderTop(); renderShop(); renderProfile(); renderDaily(); };
      } else {
        const afford = data.coins >= s.cost;
        btn.textContent = afford ? T('buy') + ' · ' + s.cost + ' 🪙' : '🪙 ' + s.cost;
        btn.disabled = !afford;
        if (!afford) btn.title = T('notEnough', { n: s.cost - data.coins });
        btn.onclick = function () {
          const r = MQ.skins.income(s.id, s.cost);
          if (r.ok) {
            renderTop(); renderShop(); renderProfile(); renderDaily();
            toast(T('bought', { n: MQ.skins.name(s.id) }));
          } else if (r.reason === 'coins') {
            toast(T('notEnough', { n: r.short }));
            MQ.audio.play('wrong');
          }
        };
      }
      card.appendChild(btn);
      grid.appendChild(card);
    });
  }

  /* ================= profile ================= */
  function renderProfile() {
    const level = MQ.progress.levelOf(data.xp);
    $('#pfAvatar').innerHTML = MQ.skins.svg(data.skin, 150);
    $('#pfRank').textContent = MQ.progress.rankOf(level);
    $('#pfLevel').textContent = level;
    const into = MQ.progress.xpIntoLevel(data.xp);
    $('#pfBar').style.width = into + '%';
    $('#pfBar').setAttribute('aria-valuenow', into);
    $('#pfXp').textContent = data.xp;
    $('#pfCoins').textContent = data.coins;
    $('#pfStreak').textContent = MQ.progress.currentStreak(data);

    const grid = $('#achGrid');
    grid.innerHTML = '';
    MQ.progress.ACHIEVEMENTS.forEach(function (id) {
      const got = data.achievements.indexOf(id) !== -1;
      const card = el('div', 'ach' + (got ? ' on' : ''));
      card.setAttribute('title', MQ.progress.achDesc(id));
      card.innerHTML =
        '<span class="ach-icon" aria-hidden="true">' + (got ? '🏅' : '🔒') + '</span>' +
        '<span class="ach-text"><strong>' + escapeHtml(MQ.progress.achTitle(id)) + '</strong>' +
        '<em>' + escapeHtml(MQ.progress.achDesc(id)) + '</em></span>';
      grid.appendChild(card);
    });
    const gotCount = data.achievements.length;
    $('#achCount').textContent = T('unlockedOf', { a: gotCount, b: MQ.progress.ACHIEVEMENTS.length });

    /* settings */
    $$('.lang-btn').forEach(function (b) {
      b.setAttribute('aria-pressed', String(MQ.i18n.lang === b.dataset.lang));
    });
    setSwitch('#soundSwitch', data.sound);
    setSwitch('#musicSwitch', data.music);
  }

  function setSwitch(sel, on) {
    const n = $(sel);
    n.setAttribute('aria-checked', String(!!on));
    n.querySelector('.sw-label').textContent = on ? T('on') : T('off');
  }

  /* ================= modal + toast ================= */
  let modalOk = null, modalCancel = null;
  function openModal(text, okLabel, onOk, cancelLabel, onCancel) {
    $('#modalText').textContent = text;
    $('#modalOk').textContent = okLabel;
    $('#modalCancel').textContent = cancelLabel;
    modalOk = onOk; modalCancel = onCancel;
    $('#modal').hidden = false;
    $('#modalOk').focus();
  }
  function closeModal() { $('#modal').hidden = true; modalOk = modalCancel = null; }

  let toastTimer = null;
  function toast(msg) {
    const n = $('#toast');
    n.textContent = msg;
    n.classList.add('on');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { n.classList.remove('on'); }, 2400);
  }

  /* ================= wiring ================= */
  function wire() {
    MQ.wireSchool(renderTop);
    $('#startBtn').addEventListener('click', function () { startMission({ grade: data.grade }); });
    $('#answerForm').addEventListener('submit', onSubmit);
    $('#hintBtn').addEventListener('click', showHint);
    $('#signBtn').addEventListener('click', toggleSign);
    $('#quitBtn').addEventListener('click', askLeave);
    $('#againBtn').addEventListener('click', function () { startMission({ grade: mission ? mission.grade : data.grade }); });
    $('#backBtn').addEventListener('click', function () { mission = null; renderMap(); show('map'); });
    $('#dailyPlay').addEventListener('click', function () { startMission({ daily: true, grade: data.grade }); });
    $$('.tabbar button').forEach(function (b) {
      b.addEventListener('click', function () {
        MQ.audio.play('tap');
        if (b.dataset.screen === 'daily') renderDaily();
        if (b.dataset.screen === 'shop') renderShop();
        if (b.dataset.screen === 'profile') renderProfile();
        show(b.dataset.screen);
      });
    });
    $$('.lang-btn').forEach(function (b) {
      b.addEventListener('click', function () { setLang(b.dataset.lang); });
    });
    $('#soundSwitch').addEventListener('click', function () {
      data.sound = !data.sound; MQ.store.save();
      MQ.audio.setSound(data.sound);
      setSwitch('#soundSwitch', data.sound);
      if (data.sound) MQ.audio.play('tap');
    });
    $('#musicSwitch').addEventListener('click', function () {
      data.music = !data.music; MQ.store.save();
      MQ.audio.setMusic(data.music);
      setSwitch('#musicSwitch', data.music);
    });
    $('#resetBtn').addEventListener('click', function () {
      openModal(T('resetSure'), T('resetYes'), function () {
        MQ.store.reset();
        MQ.audio.setMusic(false);
        closeModal();
        window.location.reload();
      }, T('cancel'), closeModal);
    });
    $('#modalOk').addEventListener('click', function () { if (modalOk) modalOk(); });
    $('#modalCancel').addEventListener('click', function () { if (modalCancel) modalCancel(); });
    $('#answer').addEventListener('animationend', function (e) { e.target.classList.remove('shake'); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('#modal').hidden) closeModal();
    });
    /* first real tap unlocks audio on iOS */
    document.addEventListener('pointerdown', function once() {
      MQ.audio.unlock();
      document.removeEventListener('pointerdown', once);
    });
  }

  MQ.app = { boot: boot, show: show, startMission: startMission };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { wire(); boot(); });
  } else {
    wire(); boot();
  }
})(window.MQ = window.MQ || {});
