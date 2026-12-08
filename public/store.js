/* MathQuest — persistent state.
   The only file that touches localStorage. Swap load()/save() for an API
   call later and nothing else in the app has to change. */
(function (MQ) {
  'use strict';

  const KEY = 'mathquest.v2';
  const OLD_KEY = 'mathquest.v1';

  const DEFAULT_SKINS = ['classic'];

  function defaults() {
    return {
      version: 2,
      schoolCompleted: {},
      xp: 0,
      coins: 0,
      level: 1,
      streak: 0,
      lastPlayed: null,
      grade: 1,
      unlockedGrades: [1],
      starsByGrade: {},          // { '1': 3, '2': 2 }
      clearedGrades: [],         // grade numbers finished with >= 1 star
      skins: DEFAULT_SKINS.slice(),
      skin: 'classic',
      lang: null,                // null = follow the app's language setting
      sound: true,
      music: false,
      statsByGrade: {},          // { '1': { attempts: [], total: 0 } }
      achievements: [],          // unlocked ids
      dailyDate: null,
      dailyStars: 0,
      dailyDays: 0,              // how many daily challenges ever played
      missionsFinished: 0,
      bestCombo: 0,
      crew: [],                  // players added by hand, for the league
      activePlayer: null,        // whose turn it is in the league
      solo: null,                // { weeklyXp, prevWeeklyXp, best, bestGrade, weekStart, missions }
      weeklyXp: 0
    };
  }

  const Store = {
    data: null,

    load() {
      const base = defaults();
      let raw = null;
      try { raw = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { raw = null; }
      if (!raw) {
        // First run on v2: carry over what v1 had, so nobody loses their XP.
        try { raw = JSON.parse(localStorage.getItem(OLD_KEY) || 'null'); } catch (e) { raw = null; }
        if (raw) {
          raw = {
            xp: raw.xp || 0, grade: raw.grade || 1, streak: raw.streak || 0,
            lastPlayed: raw.lastPlayed || null
          };
        }
      }
      this.data = Object.assign(base, raw || {});
      // keep list-shaped fields sane
      if (!Array.isArray(this.data.skins)) this.data.skins = DEFAULT_SKINS.slice();
      if (!Array.isArray(this.data.achievements)) this.data.achievements = [];
      if (!Array.isArray(this.data.unlockedGrades) || !this.data.unlockedGrades.length) this.data.unlockedGrades = [1];
      if (!Array.isArray(this.data.clearedGrades)) this.data.clearedGrades = [];
      if (!Array.isArray(this.data.crew)) this.data.crew = [];
      this.data.level = MQ.progress.levelOf(this.data.xp);
      return this.data;
    },

    save() {
      try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* private mode */ }
    },

    get(k) { return this.data[k]; },
    set(k, v) { this.data[k] = v; this.save(); },

    add(key, amount) {
      this.data[key] = (this.data[key] || 0) + amount;
      this.save();
      return this.data[key];
    },

    /* Wipe everything (profile → Reset). */
    reset() {
      try {
        localStorage.removeItem(KEY);
        localStorage.removeItem(OLD_KEY);
      } catch (e) { /* ignore */ }
      this.data = defaults();
      this.save();
      return this.data;
    },

    /* Keep only the last 8 results for a grade — that's all the adaptive
       difficulty needs, and it keeps localStorage tiny. */
    recordResult(grade, correct) {
      const g = String(grade);
      if (!this.data.statsByGrade[g]) this.data.statsByGrade[g] = { attempts: [], total: 0 };
      const s = this.data.statsByGrade[g];
      s.attempts.push(correct ? 1 : 0);
      if (s.attempts.length > 8) s.attempts = s.attempts.slice(-8);
      s.total++;
      this.save();
    },

    accuracy(grade) {
      const s = this.data.statsByGrade[String(grade)];
      if (!s || !s.attempts.length) return null;
      const sum = s.attempts.reduce(function (a, b) { return a + b; }, 0);
      return sum / s.attempts.length;
    }
  };

  MQ.store = Store;
})(window.MQ = window.MQ || {});
