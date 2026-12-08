/* MathQuest — gamification rules: XP, coins, levels, ranks, stars,
   adaptive difficulty, the daily challenge and achievements. */
(function (MQ) {
  'use strict';

  const RANKS = ['Cadet', 'Navigator', 'Pilot', 'Captain', 'Commander', 'Admiral'];
  const RANKS_RO = ['Cadet', 'Navigator', 'Pilot', 'Căpitan', 'Comandor', 'Amiral'];
  const QUESTIONS = 10;
  const DAILY_QUESTIONS = 5;

  function dayKey(d) {
    const t = d || new Date();
    const m = String(t.getMonth() + 1).padStart(2, '0');
    const day = String(t.getDate()).padStart(2, '0');
    return t.getFullYear() + '-' + m + '-' + day;
  }
  function yesterdayKey() {
    const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d);
  }
  /* Seed for today's challenge: same date → same five questions. */
  function seedFromDate(key) {
    let h = 2166136261;
    for (let i = 0; i < key.length; i++) {
      h ^= key.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  MQ.progress = {
    RANKS: RANKS,
    QUESTIONS: QUESTIONS,
    DAILY_QUESTIONS: DAILY_QUESTIONS,

    rankOf(level) {
      const list = MQ.i18n.lang === 'ro' ? RANKS_RO : RANKS;
      return list[Math.min(level, list.length) - 1];
    },
    levelOf(xp) { return Math.floor(xp / 100) + 1; },
    xpIntoLevel(xp) { return xp % 100; },

    /* XP: base 8 + grade×2, plus 2 per consecutive correct (cap +10).
       A hint or a second try halves the whole amount. A boss question doubles. */
    xpFor(grade, comboBefore, half, boss) {
      let full = 8 + grade * 2 + Math.min(comboBefore * 2, 10);
      if (half) full = Math.ceil(full / 2);
      if (boss) full *= 2;
      return full;
    },

    /* Coins: a smaller, steadier trickle so the shop needs a few sessions. */
    coinsFor(grade, comboBefore, boss) {
      let c = 3 + Math.floor(grade / 2) + Math.min(Math.floor(comboBefore / 3), 2);
      if (boss) c += 3;
      return c;
    },

    starsFor(correct, total) {
      if (correct === total) return 3;
      if (correct >= total * 0.8) return 2;
      if (correct >= total * 0.5) return 1;
      return 0;
    },

    dayKey: dayKey,
    yesterdayKey: yesterdayKey,

    currentStreak(data) {
      return (data.lastPlayed === dayKey() || data.lastPlayed === yesterdayKey()) ? data.streak : 0;
    },

    markPlayedToday(data) {
      const today = dayKey();
      if (data.lastPlayed === today) return { changed: false, streak: data.streak };
      data.streak = (data.lastPlayed === yesterdayKey()) ? data.streak + 1 : 1;
      data.lastPlayed = today;
      return { changed: true, streak: data.streak };
    },

    /* ---------- adaptive difficulty ----------
       Looks at the last 8 answers for the grade. Strong run → harder numbers,
       rough run → easier ones, otherwise stay put. Returns 0, 1 or 2. */
    difficultyFor(grade) {
      const acc = MQ.store.accuracy(grade);
      if (acc === null) return 1;
      const s = MQ.store.data.statsByGrade[String(grade)];
      if (!s || s.attempts.length < 4) return 1;
      if (acc >= 0.8) return 2;
      if (acc <= 0.4) return 0;
      return 1;
    },

    difficultyLabel(d) {
      if (MQ.i18n.lang === 'ro') return ['Ușor', 'Potrivit', 'Provocator'][d] || 'Potrivit';
      return ['Gentle', 'Steady', 'Challenging'][d] || 'Steady';
    },

    /* ---------- daily challenge ---------- */
    dailyDone(data) { return data.dailyDate === dayKey(); },

    dailySeed() { return seedFromDate('mq-daily-' + dayKey()); },

    /* ---------- planet mastery test ----------
       A short test at the end of a planet's road. Pass it to light the planet
       up as cleared; the test gets harder every time it is retaken. */
    TEST_QUESTIONS: 5,
    TEST_PASS: 4,

    testAttempts(grade) {
      const t = MQ.store.data.tests && MQ.store.data.tests[String(grade)];
      return t ? t.attempts : 0;
    },

    /* Difficulty of the mastery test: rises with every failed attempt. */
    testDifficulty(grade) {
      const tries = this.testAttempts(grade);
      return Math.min(2, 1 + Math.floor(tries / 2));
    },

    passedTest(grade) {
      const t = MQ.store.data.tests && MQ.store.data.tests[String(grade)];
      return !!(t && t.passed);
    },

    recordTest(grade, correct, total) {
      const data = MQ.store.data;
      if (!data.tests) data.tests = {};
      const key = String(grade);
      if (!data.tests[key]) data.tests[key] = { attempts: 0, best: 0, passed: false };
      data.tests[key].attempts++;
      data.tests[key].best = Math.max(data.tests[key].best, correct);
      const passed = correct >= this.TEST_PASS;
      if (passed) data.tests[key].passed = true;
      MQ.store.save();
      return { passed: passed, correct: correct, total: total };
    },

    /* ---------- grade unlocking ----------
       Grade 1 is open. Grade N opens when grade N−1 has been passed at least
       once — stars still grade the mission, the test opens the next planet. */
    isUnlocked(grade) {
      if (grade <= 1) return true;
      const prev = grade - 1;
      if (this.passedTest(prev)) return true;
      const stars = MQ.store.data.starsByGrade[String(prev)];
      /* a two-star mission also counts, so a stuck child is never walled in */
      return (stars || 0) >= 2;
    },

    planetState(grade) {
      if (!this.isUnlocked(grade)) return 'locked';
      return this.passedTest(grade) ? 'cleared' : 'open';
    },

    /* ---------- achievements ---------- */
    ACHIEVEMENTS: [
      'first_flight', 'perfect_10', 'combo_5', 'combo_10', 'level_5', 'level_10',
      'streak_3', 'streak_7', 'no_hints', 'all_grades', 'rich', 'daily_5'
    ],

    /* Returns the ids unlocked *by this event*, so the UI can celebrate once. */
    checkAchievements(event) {
      const d = MQ.store.data;
      const have = {};
      d.achievements.forEach(function (id) { have[id] = true; });
      const newly = [];
      const want = {
        first_flight: d.missionsFinished >= 1,
        perfect_10: event && event.perfect,
        combo_5: (event && event.bestCombo >= 5) || d.bestCombo >= 5,
        combo_10: (event && event.bestCombo >= 10) || d.bestCombo >= 10,
        level_5: MQ.progress.levelOf(d.xp) >= 5,
        level_10: MQ.progress.levelOf(d.xp) >= 10,
        streak_3: MQ.progress.currentStreak(d) >= 3,
        streak_7: MQ.progress.currentStreak(d) >= 7,
        no_hints: event && event.noHints,
        all_grades: [1, 2, 3, 4, 5, 6, 7, 8].every(function (g) {
          return (d.starsByGrade[String(g)] || 0) >= 1;
        }),
        rich: d.coins >= 500,
        daily_5: d.dailyDays >= 5
      };
      Object.keys(want).forEach(function (id) {
        if (want[id] && !have[id]) {
          d.achievements.push(id);
          newly.push(id);
        }
      });
      if (newly.length) MQ.store.save();
      return newly;
    },

    achTitle(id) { return MQ.i18n.tNested('ach.' + id + '.t'); },
    achDesc(id) { return MQ.i18n.tNested('ach.' + id + '.d'); }
  };
})(window.MQ = window.MQ || {});
