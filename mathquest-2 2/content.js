/* MathQuest — question generators for grades 1–8.
   Each generator takes a difficulty (0 easy, 1 normal, 2 hard) and a random
   source, and returns:
     { key, text, answer, hint: [steps], explain: [steps], params }
   `hint` teaches the method. `explain` is the same walkthrough shown after a
   wrong answer, so a child who misses sees exactly how it works.
   A seeded random source is passed in for the daily challenge, so the same
   child gets the same questions all day. */
(function (MQ) {
  'use strict';

  const T = function (key, vars) { return MQ.i18n.t(key, vars); };
  const TN = function (key, vars) { return MQ.i18n.tNested(key, vars); };
  const fmt = function (n) { return MQ.i18n.num(n); };

  function makeRng(seed) {
    /* mulberry32 — small, fast, good enough for question shuffling */
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function Rng(seed) {
    const r = seed === undefined ? Math.random : makeRng(seed);
    return {
      rand(min, max) { return Math.floor(r() * (max - min + 1)) + min; },
      pick(list) { return list[Math.floor(r() * list.length)]; },
      chance(p) { return r() < p; }
    };
  }

  /* ---------- number vocabulary, shared by hints ---------- */
  const ONE = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  const TEEN = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen',
                'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty',
                'seventy', 'eighty', 'ninety'];
  function word(n) {
    if (n < 10) return ONE[n];
    if (n < 20) return TEEN[n - 10];
    const t = Math.floor(n / 10), o = n % 10;
    return TENS[t] + (o ? '-' + ONE[o] : '');
  }
  function tensWord(n) { return word(Math.round(n / 10)) + ' tens'; }

  /* Words only read naturally in English; the Romanian dictionary swaps the
     sentence templates, so hints fall back to digits there. */
  function lang() { return MQ.i18n.lang; }
  function W(n) { return lang() === 'en' ? word(n) : String(n); }
  function TW(n) { return lang() === 'en' ? tensWord(n) : String(n) + ' zeci'; }

  /* ================= GRADE 1 — to 20 ================= */
  function grade1(d, r) {
    if (r.chance(0.5)) {
      const cap = d === 0 ? 10 : d === 2 ? 20 : 20;
      const a = r.rand(1, cap - 1);
      const b = r.rand(1, cap - a);
      const big = Math.max(a, b), small = Math.min(a, b);
      const answer = a + b;
      let hint;
      if (big < 10 && answer > 10) {
        const need = 10 - big;
        hint = [
          'Make a ten first. ' + big + ' needs ' + need + ' more to reach 10.',
          'Take those ' + need + ' from ' + small + ', which leaves ' + (small - need) + '.',
          'Now add 10 + ' + (small - need) + ' = ' + answer + '.'
        ];
      } else {
        hint = [
          'Start at the bigger number, ' + big + '.',
          'Count up ' + small + ' more, one at a time. Fingers help!',
          'You land on ' + answer + '.'
        ];
      }
      return { key: a + '+' + b, text: a + ' + ' + b + ' = ?', answer: answer, hint: hint, explain: hint };
    }
    const cap = d === 0 ? 10 : 20;
    const a = r.rand(2, cap);
    const b = r.rand(1, a - 1);
    if (a - b > cap) return grade1(d, r);
    const answer = a - b;
    const hint = (a - b <= 3)
      ? [
          a + ' and ' + b + ' are close together.',
          'Start at ' + b + ' and count up until you reach ' + a + '.',
          'You took ' + answer + ' steps, so ' + a + ' − ' + b + ' = ' + answer + '.'
        ]
      : [
          'Start at ' + a + '.',
          'Count back ' + b + ' steps, one at a time.',
          'You land on ' + answer + '.'
        ];
    return { key: a + '-' + b, text: a + ' − ' + b + ' = ?', answer: answer, hint: hint, explain: hint };
  }

  /* ================= GRADE 2 — to 100 ================= */
  function grade2(d, r) {
    const top = d === 0 ? 50 : 99;
    if (r.chance(0.5)) {
      if (r.chance(0.5)) {
        const a = r.rand(1, 8) * 10 + r.rand(0, 9);
        const b = r.rand(1, Math.max(1, Math.floor(top / 10) - 1)) * 10 + r.rand(0, Math.max(0, 9 - (a % 10)));
        const au = a % 10, bu = b % 10, sum = a + b;
        const hint = [
          'Split each number into tens and ones: ' + a + ' is ' + Math.floor(a / 10) + ' tens and ' + au + ' ones.',
          'Add the tens: ' + Math.floor(a / 10) + ' + ' + Math.floor(b / 10) + ' = ' + (Math.floor(a / 10) + Math.floor(b / 10)) + ' tens.',
          'Add the ones: ' + au + ' + ' + bu + ' = ' + (au + bu) + '.',
          'Together that is ' + TW(sum - (au + bu)) + ' and ' + (au + bu) + ' ones, so the answer is ' + sum + '.'
        ];
        return { key: a + '+' + b, text: a + ' + ' + b + ' = ?', answer: sum, hint: hint, explain: hint };
      }
      const a = r.rand(11, 88);
      const bMax = Math.max(12, top - a);
      const b = r.rand(11, bMax);
      const bu = b % 10;
      if (bu === 0 || a + b > top) return grade2(d, r);
      const need = 10 - (a % 10), rest = bu - need;
      const hint = [
        'Split ' + b + ' into ' + need + ' and ' + rest + '.',
        'Add the ' + need + ' first to jump up to ' + (a + need) + '.',
        'Then add the last ' + rest + ': ' + (a + need) + ' + ' + rest + ' = ' + (a + b) + '.'
      ];
      return { key: a + '+' + b, text: a + ' + ' + b + ' = ?', answer: a + b, hint: hint, explain: hint };
    }
    if (r.chance(0.5)) {
      const t = r.rand(2, 9), o = r.rand(1, 9);
      const a = t * 10 + o;
      const bt = r.rand(1, Math.max(1, t - 1)), bo = r.rand(0, o);
      const b = bt * 10 + bo;
      if (b === 0) return grade2(d, r);
      const ao = a % 10, answer = a - b;
      const hint = [
        'Break ' + b + ' into ' + bt + ' tens and ' + bo + ' ones.',
        'Take ' + bt + ' tens away from ' + a + ': ' + ao + ' ones stay behind.',
        'Then take ' + bo + ' ones away: ' + ao + ' − ' + bo + ' = ' + (ao - bo) + '.',
        'So the answer is ' + TW(answer - (ao - bo)) + ' and ' + (ao - bo) + ' ones = ' + answer + '.'
      ];
      return { key: a + '-' + b, text: a + ' − ' + b + ' = ?', answer: answer, hint: hint, explain: hint };
    }
    const a = r.rand(32, top);
    const b = r.rand(2, a - 1);
    const ao = a % 10;
    if (ao === 0) return grade2(d, r);
    const jump = Math.min(ao, b), rest = b - jump;
    if (rest === 0) return grade2(d, r);
    const hint = [
      'Split ' + b + ' into ' + jump + ' and ' + rest + '.',
      'Take the ' + jump + ' first: ' + a + ' − ' + jump + ' lands on ' + (a - jump) + '.',
      'Now take the last ' + rest + ': ' + (a - jump) + ' − ' + rest + ' = ' + (a - b) + '.'
    ];
    return { key: a + '-' + b, text: a + ' − ' + b + ' = ?', answer: a - b, hint: hint, explain: hint };
  }

  /* ================= GRADE 3 — tables and division ================= */
  function grade3(d, r) {
    if (r.chance(0.6)) {
      const loCap = d === 0 ? 5 : 10;
      const a = r.rand(2, loCap), b = r.rand(1, 10);
      const lo = Math.min(a, b), hi = Math.max(a, b);
      const answer = a * b;
      let steps;
      if (lo === 2) {
        steps = ['Doubling ' + hi + ' once gives ' + (hi * 2) + '.'];
      } else if (lo === 5) {
        steps = [
          hi + ' × 10 = ' + (hi * 10) + ', and ×5 is half of that.',
          'Half of ' + (hi * 10) + ' is ' + (hi * 5) + '.'
        ];
      } else if (lo === 10) {
        steps = ['Multiplying by 10 puts a zero on the end of ' + hi + ' → ' + (hi * 10) + '.'];
      } else {
        steps = [
          'Start from the easy fact: ' + (lo - 1) + ' × ' + hi + ' = ' + ((lo - 1) * hi) + '.',
          'Add one more ' + hi + ': ' + ((lo - 1) * hi) + ' + ' + hi + ' = ' + answer + '.'
        ];
      }
      return {
        key: a + 'x' + b, text: a + ' × ' + b + ' = ?', answer: answer,
        hint: steps.slice(), explain: steps.concat(['So ' + a + ' × ' + b + ' = ' + answer + '.'])
      };
    }
    const b = r.rand(2, 10), answer = r.rand(1, 10), product = b * answer;
    const hint = [
      'Division is a multiplication fact turned around.',
      'Ask yourself: ' + b + ' times what makes ' + product + '?',
      b + ' × ' + answer + ' = ' + product + ', so the answer is ' + answer + '.'
    ];
    return { key: product + '/' + b, text: product + ' ÷ ' + b + ' = ?', answer: answer, hint: hint, explain: hint };
  }

  /* ================= GRADE 4 — 2-digit × 1-digit, division ================= */
  function grade4(d, r) {
    if (r.chance(0.5)) {
      const a = d === 0 ? r.rand(11, 25) : d === 2 ? r.rand(21, 49) : r.rand(11, 49);
      const b = r.rand(2, 9);
      const tens = Math.floor(a / 10), ones = a % 10;
      const hint = [
        'Split ' + a + ' into ' + tens + ' tens and ' + ones + ' ones.',
        'Multiply the tens: ' + tens + ' × ' + b + ' = ' + (tens * b) + '.',
        'Multiply the ones: ' + ones + ' × ' + b + ' = ' + (ones * b) + '.',
        'Add the parts: ' + (tens * b) + ' + ' + (ones * b) + ' = ' + (a * b) + '.'
      ];
      return { key: a + 'x' + b, text: a + ' × ' + b + ' = ?', answer: a * b, hint: hint, explain: hint };
    }
    const b = r.rand(2, 9);
    const q = r.rand(2, 9) * 10 + r.rand(1, 9);
    const a = b * q, bh = Math.floor(b / 2);
    let hint;
    if (b % 2 === 0 && bh >= 2) {
      hint = [
        'Halving one number and doubling the other keeps the answer the same.',
        'So ' + a + ' ÷ ' + b + ' is the same as ' + (a * 2) + ' ÷ ' + (b * 2) + '.',
        'Work out ' + (a * 2) + ' ÷ ' + (b * 2) + ' = ' + q + '.',
        'The answer is ' + q + '.'
      ];
    } else {
      hint = [
        'Ask yourself: ' + b + ' times what makes ' + a + '?',
        'The tens part: ' + b + ' × ' + (Math.floor(q / 10) * 10) + '... try ' + b + ' × ' + Math.floor(q / 10) + '0 = ' + (b * Math.floor(q / 10) * 10) + '.',
        'There is ' + (a - b * Math.floor(q / 10) * 10) + ' left, and ' + b + ' × ' + (q % 10) + ' = ' + (b * (q % 10)) + '.',
        'Add the two parts: ' + (Math.floor(q / 10) * 10) + ' + ' + (q % 10) + ' = ' + q + '.'
      ];
    }
    return { key: a + '/' + b, text: a + ' ÷ ' + b + ' = ?', answer: q, hint: hint, explain: hint };
  }

  /* ================= GRADE 5 — decimals ================= */
  function grade5(d, r) {
    const kind = r.rand(1, 3);
    const lo = d === 0 ? 11 : 11, hi = d === 2 ? 99 : 89;
    if (kind === 1) {
      const a = r.rand(lo, hi) / 10, b = r.rand(lo, hi) / 10;
      const au = Math.round(a * 10) % 10, bu = Math.round(b * 10) % 10;
      const su = au + bu;
      const answer = Math.round((a + b) * 10) / 10;
      const hint = [
        'Line up the decimal points, then work in tenths.',
        'Tenths: ' + au + ' + ' + bu + ' = ' + su + '.',
        'Ones: ' + Math.floor(a) + ' + ' + Math.floor(b) + ' = ' + (Math.floor(a) + Math.floor(b)) + '.',
        'Put the point back in: ' + (Math.floor(a) + Math.floor(b)) + ' ones and ' + su + ' tenths = ' + fmt(answer) + '.'
      ];
      return { key: a + '+' + b, text: fmt(a) + ' + ' + fmt(b) + ' = ?', answer: answer, hint: hint, explain: hint };
    }
    if (kind === 2) {
      const hi2 = d === 2 ? 99 : 89;
      const a = r.rand(21, hi2) / 10, b = r.rand(11, hi2 - 10) / 10;
      if (a <= b) return grade5(d, r);
      const au = Math.round(a * 10) % 10, bu = Math.round(b * 10) % 10;
      if (au < bu) return grade5(d, r);
      const answer = Math.round((a - b) * 10) / 10;
      const hint = [
        'Line up the decimal points.',
        'Tenths: ' + au + ' − ' + bu + ' = ' + (au - bu) + '.',
        'Ones: ' + Math.floor(a) + ' − ' + Math.floor(b) + ' = ' + (Math.floor(a) - Math.floor(b)) + '.',
        'Write the point back in between them: ' + fmt(answer) + '.'
      ];
      return { key: a + '-' + b, text: fmt(a) + ' − ' + fmt(b) + ' = ?', answer: answer, hint: hint, explain: hint };
    }
    const a = r.rand(lo, hi) / 10, b = r.rand(2, d === 0 ? 5 : 9);
    const au = Math.round(a * 10) % 10;
    const answer = Math.round(a * b * 10) / 10;
    const hint = [
      'A decimal times a whole number works like normal multiplication.',
      'Ignore the point: ' + Math.floor(a) + ' ones and ' + au + ' tenths, each times ' + b + '.',
      'Ones: ' + Math.floor(a) + ' × ' + b + ' = ' + (Math.floor(a) * b) + '. Tenths: ' + au + ' × ' + b + ' = ' + (au * b) + '.',
      'That is ' + (Math.floor(a) * b) + ' ones and ' + (au * b) + ' tenths → put the point back in: ' + fmt(answer) + '.'
    ];
    return { key: a + 'x' + b, text: fmt(a) + ' × ' + b + ' = ?', answer: answer, hint: hint, explain: hint };
  }

  /* ================= GRADE 6 — percents and unit price ================= */
  function grade6(d, r) {
    if (r.chance(0.6)) {
      const p = r.pick(d === 0 ? [10, 50] : [10, 20, 25, 50, 75]);
      const base = r.pick(d === 2 ? [60, 80, 120, 240, 360, 480, 640]
                                  : [20, 40, 60, 80, 100, 120, 160, 200, 240, 300, 400]);
      const answer = base * p / 100;
      let steps;
      if (p === 10) {
        steps = ['10% means one tenth.', 'Divide ' + base + ' by 10.', base + ' ÷ 10 = ' + answer + '.'];
      } else if (p === 20) {
        steps = ['20% is two lots of 10%.', '10% of ' + base + ' is ' + (base / 10) + '.', 'Double it: ' + (base / 10) + ' × 2 = ' + answer + '.'];
      } else if (p === 25) {
        steps = ['25% is one quarter.', 'Half of ' + base + ' is ' + (base / 2) + '.', 'Half again: ' + (base / 2) + ' ÷ 2 = ' + answer + '.'];
      } else if (p === 50) {
        steps = ['50% is one half.', 'Split ' + base + ' into two equal parts.', 'Each part is ' + answer + '.'];
      } else {
        steps = ['75% is three quarters.', 'One quarter: ' + base + ' ÷ 4 = ' + (base / 4) + '.', 'Three of those: ' + (base / 4) + ' × 3 = ' + answer + '.'];
      }
      return {
        key: 'p' + p + 'of' + base,
        text: TN('q.whatIsPercent', { a: p, b: base }),
        answer: answer, hint: steps.slice(), explain: steps.concat(['So ' + p + '% of ' + base + ' is ' + answer + '.'])
      };
    }
    const items = r.rand(2, 6);
    const each = r.rand(2, 9) * 25 / 100;
    const total = Math.round(items * each * 100) / 100;
    const quarters = Math.round(total * 4);
    const hint = [
      'Every notebook costs the same, so share the total equally.',
      'Divide ' + fmt(total) + ' by ' + items + '.',
      'Think in 25-bani steps: ' + fmt(total) + ' is ' + quarters + ' quarters.',
      'Share ' + quarters + ' quarters between ' + items + ' — that is ' + Math.round(each * 4) + ' quarters each = ' + fmt(each) + '.'
    ];
    return {
      key: 'unit' + items + 'x' + each,
      text: TN('q.unitPrice', { a: items, b: fmt(total) }),
      answer: each, hint: hint, explain: hint
    };
  }

  /* ================= GRADE 7 — negative numbers ================= */
  function grade7(d, r) {
    const cap = d === 0 ? 8 : d === 2 ? 20 : 15;
    const kind = r.pick(['add', 'sub', 'mul', 'mul']);
    if (kind === 'add') {
      const a = -r.rand(2, cap), b = r.rand(2, cap);
      const answer = a + b;
      const hint = (b > -a)
        ? [
            'Start at ' + a + ' and move ' + b + ' steps to the right.',
            'It takes ' + (-a) + ' steps to reach 0.',
            'You have ' + (b + a) + ' steps left after that, so you land on ' + answer + '.'
          ]
        : [
            'Start at ' + a + ' and move ' + b + ' steps to the right.',
            'You do not reach zero this time.',
            'So you stop at ' + answer + ', still on the negative side.'
          ];
      return { key: a + '+' + b, text: a + ' + ' + b + ' = ?', answer: answer, hint: hint, explain: hint };
    }
    if (kind === 'sub') {
      const a = r.rand(2, cap);
      const b = r.rand(2, cap) * (r.chance(0.5) ? -1 : 1);
      const answer = a - b;
      const hint = (b < 0)
        ? [
            'You are taking away a negative number, ' + b + '.',
            'Subtracting a negative is the same as adding: ' + a + ' + ' + (-b) + '.',
            'On the number line you move right, landing on ' + answer + '.'
          ]
        : [
            'Start at ' + a + ' and move ' + b + ' steps to the left.',
            'You pass zero and keep going, because ' + b + ' is bigger than ' + a + '.',
            'The answer is negative: ' + answer + '.'
          ];
      return { key: a + '-' + b, text: a + ' − (' + b + ') = ?', answer: answer, hint: hint, explain: hint };
    }
    const a = r.rand(2, d === 2 ? 15 : 12) * (r.chance(0.5) ? -1 : 1);
    const b = r.rand(2, d === 2 ? 15 : 12) * (r.chance(0.5) ? -1 : 1);
    const minusCount = (a < 0 ? 1 : 0) + (b < 0 ? 1 : 0);
    const hint = [
      'Ignore the signs first: ' + Math.abs(a) + ' × ' + Math.abs(b) + ' = ' + Math.abs(a * b) + '.',
      'Now the sign. Count the minus signs: ' + minusCount + '.',
      minusCount % 2 === 1
        ? 'An odd number of minus signs makes the answer negative: ' + (a * b) + '.'
        : 'Two minus signs cancel out, so the answer is positive: ' + (a * b) + '.'
    ];
    return { key: a + 'x' + b, text: a + ' × ' + b + ' = ?', answer: a * b, hint: hint, explain: hint };
  }

  /* ================= GRADE 8 — equations, squares, roots ================= */
  function grade8(d, r) {
    const kind = r.pick(['eq', 'eq', 'square', 'root']);
    if (kind === 'eq') {
      const a = r.rand(2, d === 0 ? 5 : 9);
      const x = r.rand(1, d === 2 ? 15 : 12);
      const b = r.rand(1, d === 0 ? 10 : 20);
      const add = r.chance(0.7);
      const c = add ? a * x + b : a * x - b;
      if (c <= 0) return grade8(d, r);
      const sign = add ? '+' : '−';
      const hint = [
        'You want x on its own. First undo the ' + (add ? '+ ' + b : '− ' + b) + '.',
        add ? 'Take ' + b + ' from both sides: ' + a + 'x = ' + (c - b) + '.'
            : 'Add ' + b + ' to both sides: ' + a + 'x = ' + (c + b) + '.',
        'Divide both sides by ' + a + ': x = ' + x + '.',
        'Check it: ' + a + ' × ' + x + ' ' + sign + ' ' + b + ' = ' + c + '. ✓'
      ];
      return {
        key: a + 'x' + (add ? '+' : '-') + b + '=' + c,
        text: TN('q.findX', { a: a, sign: sign, b: b, c: c }),
        answer: x, hint: hint.slice(0, 3), explain: hint
      };
    }
    if (kind === 'square') {
      const a = r.rand(2, d === 2 ? 20 : 15);
      const answer = a * a;
      const hint = [
        'The little 2 means multiply the number by itself.',
        'So this is ' + a + ' × ' + a + '.',
        a > 10
          ? 'Split it: 10 × ' + a + ' = ' + (10 * a) + ', then ' + (a - 10) + ' × ' + a + ' = ' + ((a - 10) * a) + '. Add them: ' + answer + '.'
          : 'Break it up if it helps: ' + a + ' × 10 = ' + (a * 10) + ', adjust, and you get ' + answer + '.'
      ];
      return { key: 'sq' + a, text: TN('q.square', { a: a }), answer: answer, hint: hint, explain: hint };
    }
    const a = r.rand(2, d === 2 ? 25 : 20);
    const hint = [
      'A square root asks: which number times itself makes ' + (a * a) + '?',
      'You know ' + a + '² = ' + (a * a) + '.',
      'So the answer is ' + a + '.'
    ];
    return { key: 'root' + a * a, text: TN('q.root', { a: a * a }), answer: a, hint: hint, explain: hint };
  }

  const GENERATORS = { 1: grade1, 2: grade2, 3: grade3, 4: grade4, 5: grade5, 6: grade6, 7: grade7, 8: grade8 };

  MQ.content = {
    Rng: Rng,
    makeRng: makeRng,
    has(grade) { return typeof GENERATORS[grade] === 'function'; },

    /* difficulty: 0 easy, 1 normal, 2 hard */
    make(grade, difficulty, seed) {
      const gen = GENERATORS[grade];
      if (!gen) return null;
      const r = Rng(seed);
      const d = Math.max(0, Math.min(2, difficulty === undefined ? 1 : difficulty));
      let q = null;
      for (let i = 0; i < 30 && !q; i++) q = gen(d, r);
      if (!q) q = gen(1, Rng(seed));
      q.difficulty = d;
      return q;
    }
  };
})(window.MQ = window.MQ || {});
