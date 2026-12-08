/* MathQuest — leaderboard.
   Two boards, both entirely on this device:
     · Solo records — the child's own bests (no names needed)
     · Crew league  — players you add yourself, ranked weekly
   Nothing is uploaded anywhere: the promise from day one is that a child's
   scores never leave the phone. */
(function (MQ) {
  'use strict';

  const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

  function weekStart(now) {
    /* Monday 00:00 of the current week, as a date key. */
    const d = now ? new Date(now) : new Date();
    const day = (d.getDay() + 6) % 7;          // 0 = Monday
    d.setDate(d.getDate() - day);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }

  const Leagues = {
    /* ---------- crew management ---------- */
    crew() { return MQ.store.data.crew || []; },

    addPlayer(name) {
      const clean = String(name || '').trim().slice(0, 14);
      if (!clean) return { ok: false, reason: 'empty' };
      const crew = this.crew();
      if (crew.length >= 8) return { ok: false, reason: 'full' };
      const id = 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
      crew.push({ id: id, name: clean, weeklyXp: 0, best: 0, coins: 0, missions: 0, weekStart: weekStart() });
      MQ.store.save();
      return { ok: true, id: id };
    },

    removePlayer(id) {
      const crew = this.crew();
      const i = crew.findIndex(function (p) { return p.id === id; });
      if (i === -1) return false;
      crew.splice(i, 1);
      if (MQ.store.data.activePlayer === id) MQ.store.data.activePlayer = null;
      MQ.store.save();
      return true;
    },

    rename(id, name) {
      const clean = String(name || '').trim().slice(0, 14);
      if (!clean) return false;
      const p = this.byId(id);
      if (!p) return false;
      p.name = clean;
      MQ.store.save();
      return true;
    },

    byId(id) {
      const crew = this.crew();
      for (let i = 0; i < crew.length; i++) if (crew[i].id === id) return crew[i];
      return null;
    },

    active() { return this.byId(MQ.store.data.activePlayer); },

    select(id) {
      if (!this.byId(id)) return false;
      MQ.store.data.activePlayer = id;
      MQ.store.save();
      return true;
    },

    /* ---------- weekly rollover ---------- */
    rollover() {
      const ws = weekStart();
      let changed = false;
      this.crew().forEach(function (p) {
        if (p.weekStart !== ws) {
          p.prevWeeklyXp = p.weeklyXp;
          p.weeklyXp = 0;
          p.weekStart = ws;
          changed = true;
        }
      });
      if (MQ.store.data.solo && MQ.store.data.solo.weekStart !== ws) {
        MQ.store.data.solo.prevWeeklyXp = MQ.store.data.solo.weeklyXp;
        MQ.store.data.solo.weeklyXp = 0;
        MQ.store.data.solo.weekStart = ws;
        changed = true;
      }
      if (changed) MQ.store.save();
      return changed;
    },

    /* ---------- recording a finished mission ---------- */
    record(opts) {
      const data = MQ.store.data;
      if (!data.solo) {
        data.solo = { weeklyXp: 0, prevWeeklyXp: 0, best: 0, bestGrade: 0, weekStart: weekStart(), missions: 0 };
      }
      /* always record the solo line */
      data.solo.weeklyXp += opts.xp;
      data.solo.missions++;
      if (opts.xp > data.solo.best) {
        data.solo.best = opts.xp;
        data.solo.bestGrade = opts.grade;
        opts.newRecord = true;
      }
      data.weeklyXp = data.solo.weeklyXp;

      /* and the crew line, for whoever is playing */
      const p = this.active();
      if (p) {
        p.weeklyXp += opts.xp;
        p.missions++;
        if (opts.xp > p.best) { p.best = opts.xp; p.bestGrade = opts.grade; }
      }
      MQ.store.save();
      return opts.newRecord === true;
    },

    /* ---------- the ranked table ---------- */
    soloRow() {
      const data = MQ.store.data;
      const s = data.solo || { weeklyXp: 0, best: 0, missions: 0 };
      return { id: 'solo', name: MQ.i18n.t('you'), weeklyXp: s.weeklyXp, best: s.best, me: true };
    },

    table() {
      this.rollover();
      const rows = this.crew().map(function (p) {
        return { id: p.id, name: p.name, weeklyXp: p.weeklyXp, best: p.best || 0, me: false };
      });
      if (!rows.length) rows.push(this.soloRow());
      rows.sort(function (a, b) { return b.weeklyXp - a.weeklyXp || b.best - a.best; });
      rows.forEach(function (r, i) { r.rank = i + 1; });
      return rows;
    },

    /* Leagues of 5, Duolingo-style: the top three move up next week. */
    leagueName(rank) {
      const names = ['Bronze', 'Silver', 'Gold', 'Diamond'];
      const idx = Math.floor((rank - 1) / 5);
      return names[Math.min(idx, names.length - 1)];
    },

    daysLeft() {
      const ws = weekStart();
      const end = ws + WEEK_MS;
      const left = Math.ceil((end - Date.now()) / (24 * 60 * 60 * 1000));
      return Math.max(0, left);
    }
  };

  MQ.leagues = Leagues;
})(window.MQ = window.MQ || {});
