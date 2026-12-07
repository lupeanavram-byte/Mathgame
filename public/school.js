(function (MQ) {
  'use strict';
  MQ.wireSchool = function (refreshProfile) {
    const byId = id => document.getElementById(id);
    const dialog = byId('school');
    const grade = byId('schoolGrade');
    const subject = byId('schoolSubject');
    const body = byId('schoolBody');
    const labels = ['I', 'a II-a', 'a III-a', 'a IV-a', 'a V-a', 'a VI-a', 'a VII-a', 'a VIII-a'];
    labels.forEach((label, index) => grade.add(new Option('Clasa ' + label, index)));
    function units() { return MQ.schoolUnits[grade.value][subject.value]; }
    function key(index) { return [grade.value, subject.value, index].join('-'); }
    function add(tag, text) {
      const node = document.createElement(tag);
      node.textContent = text;
      body.appendChild(node);
      return node;
    }
    function button(text, click) {
      const node = add('button', text);
      node.type = 'button';
      node.className = 'btn ghost';
      node.onclick = click;
      return node;
    }
    function counter() {
      const done = units().filter((_, i) => MQ.store.data.schoolCompleted[key(i)]).length;
      byId('schoolCount').textContent = done + ' din ' + units().length + ' misiuni rezolvate';
    }
    function list() {
      body.replaceChildren();
      counter();
      const manual = add('a', 'Deschide manualul digital ↗');
      manual.href = MQ.schoolManuals[grade.value][subject.value];
      manual.target = '_blank';
      manual.rel = 'noopener noreferrer';
      units().forEach((q, i) => {
        const done = MQ.store.data.schoolCompleted[key(i)];
        button((done ? '✓ ' : '') + (i + 1) + '. ' + q.title, () => play(i));
      });
    }
    function updateSubjects() {
      const previous = subject.selectedIndex;
      const primary = Number(grade.value) < 2;
      subject.replaceChildren(new Option(primary ? 'Matematică și explorarea mediului' : 'Matematică', 0),
        new Option(primary ? 'Comunicare în limba română' : 'Limba și literatura română', 1));
      subject.selectedIndex = Math.max(0, previous);
      list();
    }
    function play(index) {
      body.replaceChildren();
      const q = units()[index];
      const heading = add('h3', (index + 1) + '. ' + q.title);
      heading.tabIndex = -1;
      heading.focus();
      add('p', q.prompt);
      if (Number(grade.value) === 0 && 'speechSynthesis' in window) {
        button('Ascultă întrebarea', () => {
          speechSynthesis.cancel();
          const speech = new SpeechSynthesisUtterance(q.prompt);
          speech.lang = 'ro-RO';
          speechSynthesis.speak(speech);
        });
      }
      const choices = q.choices.slice();
      for (let i = choices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [choices[i], choices[j]] = [choices[j], choices[i]];
      }
      const controls = choices.map(choice => button(choice, () => {
        controls.forEach(node => {
          node.disabled = true;
          if (node.textContent === q.answer) node.classList.add('correct');
        });
        const data = MQ.store.data;
        let message = 'Răspuns corect: ' + q.answer + '. ';
        if (choice === q.answer) {
          message = 'Corect! ';
          if (!data.schoolCompleted[key(index)]) {
            data.schoolCompleted[key(index)] = true;
            const xp = MQ.progress.xpFor(Number(grade.value) + 1, 0, false, false);
            data.xp += xp;
            data.level = MQ.progress.levelOf(data.xp);
            message += '+' + xp + ' XP. ';
          }
        }
        MQ.progress.markPlayedToday(data);
        MQ.store.save();
        refreshProfile();
        counter();
        feedback.textContent = message + q.explanation;
        if (choice !== q.answer) button('Încearcă din nou', () => play(index));
        if (index + 1 < units().length) button('Misiunea următoare →', () => play(index + 1));
      }));
      const feedback = add('p', '');
      feedback.setAttribute('role', 'status');
      button('Înapoi la unități', list);
    }
    grade.onchange = updateSubjects;
    subject.onchange = list;
    byId('schoolOpen').onclick = () => {
      grade.value = String(Math.min(Math.max(MQ.store.data.grade, 1), labels.length) - 1);
      updateSubjects();
      dialog.showModal();
    };
    byId('schoolClose').onclick = () => dialog.close();
    dialog.onclose = () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); };
  };
})(window.MQ);
