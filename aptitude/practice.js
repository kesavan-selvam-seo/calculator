(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const session = byId('session');
  if (!session || typeof session.showModal !== 'function') return;
  const stage = byId('stage'), timer = byId('time'), title = byId('session-title');
  const topics = Array.from(document.querySelectorAll('.topic'), panel => {
    const label = panel.querySelector('strong').textContent;
    const questions = Array.from(panel.querySelectorAll('article'), article => ({
      label,
      question: article.querySelector('h3 span').textContent,
      options: Array.from(article.querySelectorAll('li'), li => li.textContent),
      key: Number(article.dataset.key),
      explanation: article.querySelector('p').textContent
    }));
    return {panel, label, questions};
  });
  const el = (tag, content, cls) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (content !== undefined) node.textContent = content;
    return node;
  };
  function button(label, fn, cls='btn') {
    const b = el('button', label, cls);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }
  const primary = (label, fn) => button(label, fn, 'btn primary');
  const actions = (...buttons) => {
    const box = el('div', undefined, 'session-actions');
    box.append(...buttons);
    return box;
  };
  const shuffle = items => {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; --i) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i],result[j]] = [result[j],result[i]];
    }
    return result;
  };

  let set, answers, position, label, timed, deadline, interval, view;
  const isRight = (q, i) => answers[i] === q.key;
  const remaining = () => answers.filter(a => a === null).length;
  const feedback = (q,a) => a === q.key ? 'Correct' : a === null ? 'Skipped' : a === -1 ? 'Solution revealed' : 'Incorrect';
  const ticks = () => Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  function updateClock() {
    if (!timed || view === 'score') return;
    const s = ticks();
    timer.textContent = String(Math.floor(s/60)).padStart(2,'0') + ':' + String(s%60).padStart(2,'0');
    timer.classList.toggle('low', s < 60);
    if (!s) finish(true);
  }
  function start(name, questions, hasTimer=false) {
    label = name;
    set = questions;
    answers = Array(set.length).fill(null);
    position = 0;
    timed = hasTimer;
    clearInterval(interval);
    timer.hidden = !timed;
    if (!session.open) session.showModal();
    if (timed) {
      deadline = Date.now() + 600000;
      interval = setInterval(updateClock, 250);
    }
    render(0);
    updateClock();
  }
  function startMixed() {
    start('Mixed test', shuffle(topics.map(t => t.questions[Math.floor(Math.random()*t.questions.length)])), true);
  }
  function focusHeading(node) {
    node.tabIndex = -1;
    node.focus({preventScroll:true});
    session.scrollTop = 0;
  }
  function render(i) {
    if (timed && ticks() === 0) return finish(true);
    view = 'question';
    position = i;
    title.textContent = label;
    const q = set[i];
    const info = el('div', undefined, 'subhead');
    info.append(el('span','Question ' + (i+1) + ' of ' + set.length),
      el('span',timed ? q.label : set.filter(isRight).length + ' correct'));
    const track = el('div', undefined, 'track');
    track.setAttribute('role','group');
    track.setAttribute('aria-label','Jump to question');
    set.forEach((item, n) => {
      const done = answers[n] !== null;
      const state = !done ? '' : timed ? 'done' : isRight(item,n) ? 'right' : 'miss';
      const jump = button(n+1, () => render(n), state);
      jump.setAttribute('aria-label', 'Question ' + (n+1) + ', ' +
        (!done ? 'unanswered' : timed ? 'answered' : feedback(item,answers[n])));
      if (i === n) jump.setAttribute('aria-current','step');
      track.append(jump);
    });
    const prompt = el('h3', q.question);
    prompt.id = 'prompt';
    const choices = el('div', undefined, 'answers');
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-labelledby', prompt.id);
    const solved = !timed && answers[i] !== null;
    const explain = el('div');
    const foot = el('div', undefined, 'session-foot');
    q.options.forEach((option, n) => {
      const choice = button('', () => {
        if (timed && !ticks()) return finish(true);
        answers[i] = n;
        if (timed) {
          Array.from(choices.children).forEach((b, index) => b.setAttribute('aria-pressed', String(index === n)));
          track.children[i].classList.add('done');
          track.children[i].setAttribute('aria-label','Question ' + (i+1) + ', answered');
          next.textContent = i === set.length-1 ? 'Review test' : 'Next question';
        } else {
          render(i);
          const message = byId('explanation');
          message.tabIndex = -1;
          message.focus({preventScroll:true});
          message.scrollIntoView({block:'nearest'});
        }
      }, '');
      choice.append(el('span','ABCD'[n]),document.createTextNode(option));
      if (timed) choice.setAttribute('aria-pressed', String(answers[i] === n));
      if (solved) {
        choice.disabled = true;
        if (n === q.key) choice.className = 'right';
        else if (n === answers[i]) choice.className = 'miss';
      }
      choices.append(choice);
    });
    if (solved) {
      explain.className = 'result ' + (isRight(q,i) ? 'good' : 'miss');
      explain.id = 'explanation';
      explain.append(el('strong', feedback(q,answers[i]) + ' · Answer ' + 'ABCD'[q.key] + ' — ' + q.options[q.key]), el('p',q.explanation));
    }
    const last = i === set.length-1;
    const next = primary(last ? (timed ? 'Review test' : 'Finish practice') :
      answers[i] === null ? 'Skip question' : 'Next question', () => {
      if (!last) render(i+1);
      else if (timed || remaining()) confirmAction('submit');
      else finish(false);
    });
    if (timed) foot.append(button('Finish test', () => confirmAction('submit'), 'plain'));
    else if (!solved) foot.append(button('Show solution', () => {
      answers[i] = -1;
      render(i);
      const message = byId('explanation');
      message.tabIndex = -1;
      message.focus();
    }, 'plain'));
    else if (i > 0) foot.append(button('Previous', () => render(i-1), 'plain'));
    else foot.append(el('span'));
    foot.append(next);
    stage.replaceChildren(info,track,prompt,choices,explain,foot);
    focusHeading(prompt);
  }
  function confirmAction(action) {
    const exiting = action === 'exit';
    view = action;
    const prompt = el('h3', exiting ? 'Leave this session?' : timed ? 'Submit your test?' : 'Finish this practice set?');
    const unanswered = remaining();
    const msg = exiting ? 'Leaving will clear your current answers.' :
      (set.length - unanswered) + ' of ' + set.length + ' questions attempted.' +
      (unanswered ? ' Unanswered questions score zero.' : ' Review your solutions after submitting.');
    const row = actions(button('Continue', () => render(position)));
    if (!exiting && unanswered) row.append(button('Go to unanswered', () => render(answers.indexOf(null))));
    row.append(primary(exiting ? 'Leave session' : 'See results', () => exiting ? session.close() : finish(false)));
    stage.replaceChildren(prompt,el('p',msg,'meta'),row);
    focusHeading(prompt);
  }
  function finish(expired) {
    clearInterval(interval);
    view = 'score';
    timer.hidden = true;
    title.textContent = expired ? 'Time’s up' : timed ? 'Test results' : 'Practice results';
    const correct = set.filter(isRight).length;
    const missed = set.filter((q, i) => !isRight(q,i));
    const heading = el('div', correct + ' / ' + set.length + ' correct','score');
    const reveals = answers.filter(a=>a===-1).length;
    const meta = el('div', (set.length - correct - remaining() - reveals) + ' incorrect · ' + remaining() +
      ' skipped' + (reveals ? ' · ' + reveals + ' revealed' : '') + ' · ' + Math.round(correct*100/set.length) + '%', 'meta');
    const row = actions();
    if (missed.length) row.append(primary('Retry missed (' + missed.length + ')', () => start('Retry missed questions',missed)));
    row.append(button(timed ? 'New mixed test' : 'Practise again', () => timed ? startMixed() : start(label,shuffle(set))),
      button('Back to topics', () => {session.close(); byId('topics').scrollIntoView();}));
    stage.replaceChildren(heading,meta,row);
    set.forEach((q,i) => {
      const block = el('article',undefined,'review');
      block.append(el('h4', (i+1) + '. ' + q.question));
      if (!isRight(q,i)) block.append(el('div',answers[i] >= 0 && answers[i] !== null ?
        'Your answer — ' + q.options[answers[i]] : feedback(q,answers[i]), 'wrong'));
      block.append(el('b','Correct answer — ' + q.options[q.key]),el('p',q.explanation));
      stage.append(block);
    });
    focusHeading(heading);
  }
  function leave() {
    if (view === 'score' || (!timed && remaining() === set.length)) session.close();
    else if (view === 'exit') render(position);
    else confirmAction('exit');
  }
  session.addEventListener('cancel', event => {event.preventDefault(); leave();});
  session.addEventListener('close', () => {
    clearInterval(interval);
    timed = false;
    set = answers = null;
    stage.replaceChildren();
  });
  document.addEventListener('visibilitychange', updateClock);
  byId('close-session').addEventListener('click', leave);
  byId('start-test').addEventListener('click', startMixed);
  byId('start-test').hidden = false;
  for (const {panel,label,questions} of topics) {
    const summary = panel.querySelector('summary');
    summary.setAttribute('aria-haspopup','dialog');
    summary.setAttribute('aria-label','Practise ' + label + ', ' + questions.length + ' questions');
    summary.addEventListener('click', event => {
      event.preventDefault();
      start(label,questions);
    });
  }
})();
