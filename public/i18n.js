/* MathQuest — language strings. EN + RO.
   Add a language by copying EN and translating the values. */
(function (MQ) {
  'use strict';

  const EN = {
    appName: 'MathQuest',
    tagline: 'Choose your grade, explorer.',
    grade: 'Grade',
    grades: {
      1: 'Add & subtract',
      2: 'Bigger numbers',
      3: 'Times & divide',
      4: 'Multiply & divide',
      5: 'Decimals',
      6: 'Percents',
      7: 'Negatives',
      8: 'Equations'
    },
    gradeDesc: {
      1: 'Addition & subtraction up to 20',
      2: 'Addition & subtraction up to 100',
      3: 'Times tables (2–10) and division facts',
      4: '2-digit × 1-digit, division without remainders',
      5: 'Decimals: add, subtract, multiply',
      6: 'Percents and unit price problems',
      7: 'Negative numbers: add, subtract, multiply',
      8: 'Linear equations, squares, square roots'
    },
    startMission: 'Start mission',
    locked: 'Locked',
    unlockAt: 'Finish grade {n} with 2 stars to unlock',
    passed: 'Cleared',
    questionsCount: '10 questions',
    earnXp: 'Earn XP',
    hintWhenNeeded: 'A hint when you need it',
    privacyLine: 'Just you and the stars. No ads. No accounts.',
    madeFor: 'Made for curious minds.',
    // nav
    map: 'Map', shop: 'Shop', profile: 'Profile', daily: 'Daily', league: 'League',
    // mastery test
    testTitle: 'Planet test',
    testSub: 'Five questions. Get 4 right to clear this planet.',
    testBestLine: 'Best so far: {a} of {b}. Give it another go!',
    testPassedLine: 'Planet cleared! You can retake the test any time.',
    planetCleared: 'Planet cleared',
    retakeTest: 'Retake test',
    testIntro: 'Ready for the planet test?',
    testResult: 'You got {a} of {b}.',
    testPassed: 'Passed! This planet is yours.',
    testFailed: 'Not yet — you need {n} right. Try again whenever you like.',
    // league
    leagueTitle: 'Crew league',
    leagueSub: 'Everyone plays on this device. Nothing leaves it.',
    leagueEmpty: 'Add the players in your house, then take turns.',
    leaguePrivacy: 'Scores stay on this phone. No accounts, no strangers.',
    playerName: 'Add a player',
    add: 'Add',
    removePlayer: 'Remove',
    playingNow: 'playing',
    playingAs: 'Now playing: {n}',
    playingSolo: 'Playing on your own',
    daysLeft: '{n} days left this week',
    leagueName: { bronze: 'Bronze league', silver: 'Silver league', gold: 'Gold league', diamond: 'Diamond league' },
    yourRecord: 'Your record',
    thisWeek: 'This week',
    bestMission: 'Best mission',
    missionsPlayed: 'Missions played',
    you: 'You',
    // mission
    questionOf: 'Question {a} of {b}',
    combo: 'Combo',
    check: 'Check',
    hint: 'Hint',
    next: 'Next',
    typeNumber: 'Type a number, then tap Check.',
    notQuite: 'Not quite, try again.',
    theAnswerIs: 'The answer is {a}. You will get the next one!',
    hintWasUsed: 'Hint used',
    bossRound: 'Boss round!',
    bossIntro: 'Last question — worth double XP!',
    howItWorks: 'How it works',
    leave: 'Leave mission',
    leaveSure: 'Leave this mission? Your XP is already saved.',
    keepFlying: 'Keep flying',
    leaveIt: 'Leave',
    // results
    missionComplete: 'Mission complete!',
    flawless: 'Flawless flight!',
    great: 'Great flying, explorer!',
    good: 'Nice work, cadet!',
    keepGoing: 'Every mission makes you stronger.',
    score: 'Score',
    time: 'Time',
    streakLabel: 'Streak',
    xpEarned: 'XP earned',
    coinsEarned: 'Coins',
    bestCombo: 'Best combo',
    levelUp: 'Level up! You reached Level {n}: {r}!',
    newAchievement: 'Achievement unlocked',
    reviewThese: 'Flight log: review these',
    allCorrect: 'Every answer was correct. Nothing to review!',
    flyAgain: 'Fly again',
    backToMap: 'Back to map',
    // shop
    shopTitle: 'Astronaut shop',
    shopSub: 'Spend your coins on new suits.',
    yourCoins: 'Your coins',
    buy: 'Buy',
    equip: 'Wear',
    equipped: 'Wearing',
    notEnough: 'Need {n} more coins',
    bought: '{n} added to your wardrobe!',
    skinName: { classic: 'Classic', solar: 'Solar Flare', nebula: 'Nebula',
                emerald: 'Emerald', deep: 'Deep Space', gold: 'Gold Star' },
    // profile
    profileTitle: 'Your journey',
    level: 'Level',
    coins: 'Coins',
    achievements: 'Achievements',
    unlockedOf: '{a} of {b} unlocked',
    settings: 'Settings',
    language: 'Language',
    sound: 'Sound effects',
    music: 'Background music',
    on: 'On',
    off: 'Off',
    resetProgress: 'Reset all progress',
    resetSure: 'Erase all XP, coins and unlocks? This cannot be undone.',
    resetYes: 'Erase everything',
    cancel: 'Cancel',
    // daily
    dailyTitle: 'Daily challenge',
    dailySub: 'Five questions, once a day. Keep the streak alive!',
    dailyDone: 'Done for today! Come back tomorrow.',
    dailyStars: 'You earned {n} of 3 stars today.',
    playDaily: 'Play today’s challenge',
    dailyStreak: 'Day streak',
    tomorrow: 'A new challenge arrives tomorrow.',
    // achievements
    ach: {
      first_flight: { t: 'First Flight', d: 'Finish your first mission' },
      perfect_10: { t: 'Perfect Ten', d: 'Get all 10 right in one mission' },
      combo_5: { t: 'On a Roll', d: 'Reach a 5-answer combo' },
      combo_10: { t: 'Unstoppable', d: 'Reach a 10-answer combo' },
      level_5: { t: 'Pilot', d: 'Reach level 5' },
      level_10: { t: 'Space Veteran', d: 'Reach level 10' },
      streak_3: { t: 'Three in a Row', d: 'Play 3 days in a row' },
      streak_7: { t: 'Week of Wonder', d: 'Play 7 days in a row' },
      no_hints: { t: 'Own Brain', d: 'Finish a mission with no hints' },
      all_grades: { t: 'Galaxy Explorer', d: 'Clear every grade once' },
      rich: { t: 'Coin Collector', d: 'Hold 500 coins at once' },
      daily_5: { t: 'Daily Devotee', d: 'Play 5 daily challenges' }
    },
    // questions
    q: {
      unitPrice: '{a} notebooks cost {b} lei. How much is one notebook?',
      whatIsPercent: 'What is {a}% of {b}?',
      findX: '{a}x {sign} {b} = {c}   – what is x?',
      square: '{a}² = ?',
      root: '√{a} = ?'
    },
    // explanations — one line each, keyed by generator method
    exp: {
      answerIs: 'The answer is {a}.',
      checkStep: 'Check it'
    }
  };

  const RO = {
    appName: 'MathQuest',
    tagline: 'Alege clasa, exploratorule.',
    grade: 'Clasa',
    grades: {
      1: 'Adunare & scădere',
      2: 'Numere mai mari',
      3: 'Înmulțire & împărțire',
      4: 'Înmulțire & împărțire',
      5: 'Zecimale',
      6: 'Procente',
      7: 'Numere negative',
      8: 'Ecuații'
    },
    gradeDesc: {
      1: 'Adunare și scădere până la 20',
      2: 'Adunare și scădere până la 100',
      3: 'Tabla înmulțirii (2–10) și împărțiri simple',
      4: 'Înmulțire 2 cifre × 1 cifră, împărțire fără rest',
      5: 'Zecimale: adunare, scădere, înmulțire',
      6: 'Procente și prețul unitar',
      7: 'Numere negative: adunare, scădere, înmulțire',
      8: 'Ecuații liniare, pătrate, rădăcini pătrate'
    },
    startMission: 'Începe misiunea',
    locked: 'Blocat',
    unlockAt: 'Termină clasa {n} cu 2 stele pentru a debloca',
    passed: 'Reușit',
    questionsCount: '10 întrebări',
    earnXp: 'Câștigă XP',
    hintWhenNeeded: 'Un indiciu când ai nevoie',
    privacyLine: 'Doar tu și stelele. Fără reclame. Fără cont.',
    madeFor: 'Făcut pentru minți curioase.',
    map: 'Hartă', shop: 'Magazin', profile: 'Profil', daily: 'Zilnic', league: 'Ligă',
    testTitle: 'Testul planetei',
    testSub: 'Cinci întrebări. Răspunde corect la 4 pentru a trece planeta.',
    testBestLine: 'Cel mai bun rezultat: {a} din {b}. Mai încearcă!',
    testPassedLine: 'Planetă trecută! Poți reface testul oricând.',
    planetCleared: 'Planetă trecută',
    retakeTest: 'Refă testul',
    testIntro: 'Ești gata pentru testul planetei?',
    testResult: 'Ai răspuns corect la {a} din {b}.',
    testPassed: 'Trecut! Planeta este a ta.',
    testFailed: 'Încă nu — ai nevoie de {n} corecte. Mai încearcă oricând.',
    leagueTitle: 'Liga echipajului',
    leagueSub: 'Toți joacă pe acest dispozitiv. Nimic nu pleacă de aici.',
    leagueEmpty: 'Adaugă jucătorii din casă, apoi jucați pe rând.',
    leaguePrivacy: 'Scorurile rămân pe acest telefon. Fără conturi, fără străini.',
    playerName: 'Adaugă un jucător',
    add: 'Adaugă',
    removePlayer: 'Șterge',
    playingNow: 'joacă',
    playingAs: 'Joacă acum: {n}',
    playingSolo: 'Joci singur',
    daysLeft: '{n} zile rămase săptămâna aceasta',
    leagueName: { bronze: 'Liga Bronz', silver: 'Liga Argint', gold: 'Liga Aur', diamond: 'Liga Diamant' },
    yourRecord: 'Recordul tău',
    thisWeek: 'Săptămâna aceasta',
    bestMission: 'Cea mai bună misiune',
    missionsPlayed: 'Misiuni jucate',
    you: 'Tu',
    questionOf: 'Întrebarea {a} din {b}',
    combo: 'Serie',
    check: 'Verifică',
    hint: 'Indiciu',
    next: 'Următoarea',
    typeNumber: 'Scrie un număr, apoi apasă Verifică.',
    notQuite: 'Aproape! Mai încearcă.',
    theAnswerIs: 'Răspunsul este {a}. Următoarea va fi mai bună!',
    hintWasUsed: 'Indiciu folosit',
    bossRound: 'Runda șefului!',
    bossIntro: 'Ultima întrebare — valorează XP dublu!',
    howItWorks: 'Cum se rezolvă',
    leave: 'Ieși din misiune',
    leaveSure: 'Ieși din misiune? XP-ul este deja salvat.',
    keepFlying: 'Continuă zborul',
    leaveIt: 'Ieși',
    missionComplete: 'Misiune îndeplinită!',
    flawless: 'Zbor perfect!',
    great: 'Zbor excelent, exploratorule!',
    good: 'Bravo, cadete!',
    keepGoing: 'Fiecare misiune te face mai puternic.',
    score: 'Scor',
    time: 'Timp',
    streakLabel: 'Serie',
    xpEarned: 'XP câștigat',
    coinsEarned: 'Monede',
    bestCombo: 'Cea mai bună serie',
    levelUp: 'Ai urcat la nivelul {n}: {r}!',
    newAchievement: 'Realizare deblocată',
    reviewThese: 'Jurnal de zbor: verifică acestea',
    allCorrect: 'Toate răspunsurile au fost corecte. Nimic de verificat!',
    flyAgain: 'Zboară din nou',
    backToMap: 'Înapoi la hartă',
    shopTitle: 'Magazinul astronautului',
    shopSub: 'Cheltuie monedele pe costume noi.',
    yourCoins: 'Monedele tale',
    buy: 'Cumpără',
    equip: 'Îmbracă',
    equipped: 'Purtat',
    notEnough: 'Mai ai nevoie de {n} monede',
    bought: '{n} a ajuns în garderobă!',
    skinName: { classic: 'Clasic', solar: 'Flacără solară', nebula: 'Nebuloasă',
                emerald: 'Smarald', deep: 'Spațiu profund', gold: 'Stea de aur' },
    profileTitle: 'Călătoria ta',
    level: 'Nivel',
    coins: 'Monede',
    achievements: 'Realizări',
    unlockedOf: '{a} din {b} deblocate',
    settings: 'Setări',
    language: 'Limbă',
    sound: 'Efecte sonore',
    music: 'Muzică de fundal',
    on: 'Pornit',
    off: 'Oprit',
    resetProgress: 'Șterge tot progresul',
    resetSure: 'Ștergi tot XP-ul, monedele și deblocările? Nu se poate anula.',
    resetYes: 'Șterge tot',
    cancel: 'Anulează',
    dailyTitle: 'Provocarea zilei',
    dailySub: 'Cinci întrebări, o dată pe zi. Ține seria vie!',
    dailyDone: 'Gata pentru azi! Revino mâine.',
    dailyStars: 'Ai câștigat {n} din 3 stele azi.',
    playDaily: 'Joacă provocarea de azi',
    dailyStreak: 'Zile la rând',
    tomorrow: 'O provocare nouă vine mâine.',
    ach: {
      first_flight: { t: 'Primul zbor', d: 'Termină prima misiune' },
      perfect_10: { t: 'Zece perfect', d: 'Răspunde corect la toate 10' },
      combo_5: { t: 'Pe val', d: 'Ajunge la o serie de 5' },
      combo_10: { t: 'De neoprit', d: 'Ajunge la o serie de 10' },
      level_5: { t: 'Pilot', d: 'Ajunge la nivelul 5' },
      level_10: { t: 'Veteran spațial', d: 'Ajunge la nivelul 10' },
      streak_3: { t: 'Trei la rând', d: 'Joacă 3 zile la rând' },
      streak_7: { t: 'O săptămână minunată', d: 'Joacă 7 zile la rând' },
      no_hints: { t: 'Mintea mea', d: 'Termină o misiune fără indicii' },
      all_grades: { t: 'Explorator galactic', d: 'Termină fiecare clasă o dată' },
      rich: { t: 'Colecționar', d: 'Adună 500 de monede' },
      daily_5: { t: 'Credincios zilnic', d: 'Joacă 5 provocări zilnice' }
    },
    q: {
      unitPrice: '{a} caiete costă {b} lei. Cât costă un caiet?',
      whatIsPercent: 'Cât este {a}% din {b}?',
      findX: '{a}x {sign} {b} = {c}   – cât este x?',
      square: '{a}² = ?',
      root: '√{a} = ?'
    },
    exp: {
      answerIs: 'Răspunsul este {a}.',
      checkStep: 'Verifică'
    }
  };

  const DICT = { en: EN, ro: RO };

  MQ.i18n = {
    lang: 'en',
    set(lang) { this.lang = DICT[lang] ? lang : 'en'; },
    dict() { return DICT[this.lang] || EN; },
    /* t('questionOf', {a:1,b:10}) */
    t(key, vars) {
      let out = this.dict()[key];
      if (out === undefined) out = EN[key];
      if (out === undefined) return key;
      if (typeof out === 'string' && vars) {
        out = out.replace(/\{(\w+)\}/g, function (m, k) {
          return (vars[k] !== undefined) ? vars[k] : m;
        });
      }
      return out;
    },
    /* nested lookups: tNested('ach.first_flight.t') */
    tNested(path, vars) {
      let out = this.dict();
      const parts = String(path).split('.');
      for (let i = 0; i < parts.length; i++) {
        if (out === undefined) break;
        out = out[parts[i]];
      }
      if (out === undefined) {
        out = EN;
        for (let i = 0; i < parts.length; i++) {
          if (out === undefined) break;
          out = out[parts[i]];
        }
      }
      if (typeof out === 'string' && vars) {
        out = out.replace(/\{(\w+)\}/g, function (m, k) {
          return (vars[k] !== undefined) ? vars[k] : m;
        });
      }
      return out === undefined ? path : out;
    },
    /* Decimal separator for the current language: RO uses a comma. */
    decimalSep() { return this.lang === 'ro' ? ',' : '.'; },
    num(value) {
      const s = String(value);
      return this.lang === 'ro' ? s.replace('.', ',') : s;
    }
  };
})(window.MQ = window.MQ || {});
