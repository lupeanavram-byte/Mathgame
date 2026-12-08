/* MathQuest — sound.
   Everything is synthesised with WebAudio, so there are no audio files to
   download and the app stays a handful of small text files.
   Off until the player turns it on (autoplay rules forbid anything else). */
(function (MQ) {
  'use strict';

  let ctx = null;
  let musicNodes = null;
  let enabled = true;
  let musicOn = false;

  function context() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { ctx = null; }
    return ctx;
  }

  /* iOS keeps the audio context suspended until a real user gesture. */
  function resume() {
    const c = context();
    if (c && c.state === 'suspended') c.resume().catch(function () {});
  }

  function tone(freq, startAt, duration, type, peak) {
    const c = context();
    if (!c || !enabled) return;
    const t0 = c.currentTime + startAt;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(peak || 0.18, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  const SFX = {
    correct: function () {
      tone(523.25, 0, 0.16, 'triangle', 0.16);
      tone(659.25, 0.07, 0.16, 'triangle', 0.15);
      tone(783.99, 0.14, 0.26, 'triangle', 0.14);
    },
    wrong: function () {
      tone(196, 0, 0.22, 'sine', 0.14);
      tone(155, 0.06, 0.28, 'sine', 0.12);
    },
    tap: function () { tone(880, 0, 0.07, 'triangle', 0.07); },
    coin: function () {
      tone(1046.5, 0, 0.10, 'square', 0.08);
      tone(1568, 0.06, 0.18, 'square', 0.06);
    },
    star: function () {
      [659.25, 830.61, 987.77].forEach(function (f, i) {
        tone(f, i * 0.09, 0.5, 'sine', 0.10);
      });
    },
    levelup: function () {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        tone(f, i * 0.12, 0.44, 'triangle', 0.13);
      });
    },
    unlock: function () {
      tone(440, 0, 0.3, 'sawtooth', 0.07);
      tone(660, 0.1, 0.4, 'sine', 0.10);
    }
  };

  function play(name) {
    if (!enabled) return;
    resume();
    const fn = SFX[name];
    if (fn) fn();
  }

  /* Slow ambient pad: three detuned oscillators through a gentle tremolo. */
  function startMusic() {
    const c = context();
    if (!c || musicNodes) return;
    resume();
    const master = c.createGain();
    master.gain.value = 0.035;
    const lfo = c.createOscillator();
    const lfoGain = c.createGain();
    lfo.frequency.value = 0.08;
    lfoGain.gain.value = 0.018;
    lfo.connect(lfoGain).connect(master.gain);
    lfo.start();
    const oscs = [110, 164.81, 220].map(function (f, i) {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = i === 2 ? 'triangle' : 'sine';
      o.frequency.value = f;
      o.detune.value = (i - 1) * 6;
      g.gain.value = 0.5;
      o.connect(g).connect(master);
      o.start();
      return o;
    });
    master.connect(c.destination);
    musicNodes = { master: master, oscs: oscs, lfo: lfo };
  }

  function stopMusic() {
    if (!musicNodes) return;
    try {
      musicNodes.oscs.forEach(function (o) { o.stop(); });
      musicNodes.lfo.stop();
    } catch (e) { /* already stopped */ }
    musicNodes = null;
  }

  MQ.audio = {
    setSound(on) { enabled = !!on; if (on) resume(); },
    setMusic(on) {
      musicOn = !!on;
      if (musicOn) startMusic(); else stopMusic();
    },
    play: play,
    /* Called from any tap so iOS unlocks the audio context. */
    unlock: resume,
    isMusicOn() { return musicOn; }
  };
})(window.MQ = window.MQ || {});
