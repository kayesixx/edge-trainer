'use strict';
// Edge Trainer UI: home/path, step-by-step lessons, practice, boss tests, daily mix, 80-in-8 speed run, mock OA,
// market-making game, stats page with backup/restore, and the day-by-day plan to the SIG deadline.
(function () {
  const { UNITS, SK, SECTIONS, SPEED, make, skillsOf } = CUR;
  const LES = window.LESSONS || {};
  const $ = s => document.querySelector(s);
  const app = $('#app');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const KEY = 'edge-trainer-v1';
  const TARGET = { name: 'SIG OA deadline', date: '2027-01-03' };
  const RANKS = [[0, 'Applicant'], [300, 'Spring Weeker'], [900, 'Intern'], [2000, 'Junior Trader'], [4000, 'Trader'], [7000, 'Senior Trader'], [12000, 'Head of Desk']];

  // ------------------------------------------------------------ state
  let S = load();
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) { s.les = s.les || {}; s.mm = s.mm || []; s.plan = s.plan || {}; return s; } } catch (e) { /* fresh start */ }
    return { v: 1, xp: 0, streak: { last: null, n: 0 }, passed: {}, sk: {}, speed: [], sims: [], unlockAll: false, les: {}, mm: [], plan: {} };
  }
  const save = () => localStorage.setItem(KEY, JSON.stringify(S));
  function touchStreak() {
    const t = U.today();
    if (S.streak.last === t) return;
    const y = new Date(); y.setDate(y.getDate() - 1);
    S.streak.n = S.streak.last === U.dateStr(y) ? S.streak.n + 1 : 1;
    S.streak.last = t;
  }
  function rec(id, ok) {
    const k = S.sk[id] || (S.sk[id] = { a: 0, c: 0, r: '' });
    k.a++; if (ok) k.c++;
    k.r = (k.r + (ok ? '1' : '0')).slice(-10);
    touchStreak();
  }
  const acc = id => { const k = S.sk[id]; return k && k.r.length ? [...k.r].filter(x => x === '1').length / k.r.length : null; };
  const mastery = u => { const a = skillsOf(u).map(acc).filter(x => x !== null); return a.length ? a.reduce((x, y) => x + y, 0) / skillsOf(u).length : 0; };
  const unlocked = i => i === 0 || S.unlockAll || !!S.passed[UNITS[i - 1].id];
  const rank = () => { let r = RANKS[0]; for (const x of RANKS) if (S.xp >= x[0]) r = x; const nx = RANKS.find(x => x[0] > S.xp); return { name: r[1], next: nx }; };
  const daysLeft = () => U.daysBetween(U.today(), TARGET.date);
  // Lesson progress: S.les[unit] = pages finished (a page is finished once its check is answered).
  const pagesOf = id => (LES[id] || []).length;
  const lesDone = id => (S.les[id] || 0) >= pagesOf(id);
  const lesMins = id => Math.max(5, Math.round(pagesOf(id) * 1.5));

  // ------------------------------------------------------------ timer
  let tick = null;
  const stopTimer = () => { clearInterval(tick); tick = null; };
  const clock = s => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, '0')}`;
  function startTimer(sec, onEnd) {
    const end = Date.now() + sec * 1000;
    stopTimer();
    const upd = () => { const left = Math.ceil((end - Date.now()) / 1000), el = $('#timer'); if (el) { el.textContent = clock(left); el.classList.toggle('low', left <= 60); } if (left <= 0) { stopTimer(); onEnd(); } };
    tick = setInterval(upd, 250); upd();
  }

  // ------------------------------------------------------------ home
  function home() {
    stopTimer();
    const r = rank(), next = UNITS.findIndex(u => !S.passed[u.id]), dl = daysLeft();
    const bestSpeed = S.speed.length ? Math.max(...S.speed.map(s => s.score)) : null;
    const lastSim = S.sims[S.sims.length - 1];
    app.innerHTML = `
<header class="top"><div><h1>Edge Trainer</h1><div class="sub">From zero to quant trading OAs</div></div>
<div class="badge"><b>${esc(r.name)}</b><span>${S.xp} XP${r.next ? ` · ${r.next[0] - S.xp} to ${esc(r.next[1])}` : ''}</span></div></header>
<div class="stats">
 <div><b>${S.streak.last === U.today() || isYesterday(S.streak.last) ? S.streak.n : 0}</b><span>day streak</span></div>
 <div><b>${dl >= 0 ? dl : '—'}</b><span>days to ${esc(TARGET.name)}</span></div>
 <div><b>${bestSpeed ?? '—'}</b><span>best 80-in-8</span></div>
 <div><b>${lastSim ? Math.round(100 * lastSim.score / lastSim.of) + '%' : '—'}</b><span>last mock OA</span></div>
</div>
<div class="modes">
 ${next >= 0 ? `<button class="mode main" data-go="${lesDone(UNITS[next].id) ? 'unit' : 'lesson'}:${next}"><b>Continue: ${esc(UNITS[next].name)}${lesDone(UNITS[next].id) ? '' : ` lesson, page ${Math.min(pagesOf(UNITS[next].id), (S.les[UNITS[next].id] || 0) + 1)} of ${pagesOf(UNITS[next].id)}`}</b><span>Unit ${next + 1} of ${UNITS.length} · ${esc(UNITS[next].tag)}</span></button>` : `<button class="mode main" data-go="sim"><b>All units passed</b><span>Keep sharp with mock OAs</span></button>`}
 <button class="mode" data-go="daily"><b>Daily mix</b><span>12 questions, weighted to your weak spots</span></button>
 <button class="mode" data-go="speed"><b>80 in 8</b><span>Mental maths sprint, 8 minutes, −1 for a wrong answer</span></button>
 <button class="mode" data-go="sim"><b>Mock OA</b><span>23 minutes · 10 sections · multiple choice</span></button>
 <button class="mode" data-go="market"><b>Market game</b><span>Quote a bid and ask on three dice. Don't get picked off</span></button>
 <button class="mode" data-go="plan"><b>Plan to the OA</b><span>${esc(planToday().label)}</span></button>
 <button class="mode" data-go="stats"><b>Stats</b><span>Accuracy by skill, history, backup</span></button>
</div>
<h2>The path</h2>
<div class="path">${UNITS.map((u, i) => {
      const m = mastery(u.id), lock = !unlocked(i), pass = S.passed[u.id];
      return `<button class="unit ${lock ? 'locked' : ''} ${pass ? 'passed' : ''}" data-go="${lock ? '' : 'unit:' + i}">
  <span class="num">${pass ? '✓' : lock ? '🔒' : i + 1}</span>
  <span class="ut"><b>${esc(u.name)}</b><small>${esc(u.tag)}${pagesOf(u.id) ? ` · lesson ${Math.min(S.les[u.id] || 0, pagesOf(u.id))}/${pagesOf(u.id)}` : ''}${pass ? ` · boss ${pass}/10` : ''}</small><i class="bar"><i style="width:${Math.round(m * 100)}%"></i></i></span></button>`;
    }).join('')}</div>
<footer>${S.unlockAll ? '' : '<button class="link" data-act="unlock">Already know some of this? Unlock every unit</button> · '}<button class="link" data-act="howto">How to use this</button>
 · <a class="link" href="https://github.com/kayesixx/edge-trainer" target="_blank" rel="noopener">Source</a></footer>`;
  }
  const isYesterday = d => { const y = new Date(); y.setDate(y.getDate() - 1); return d === U.dateStr(y); };

  function howto() {
    app.innerHTML = `${back()}<article class="lesson"><h2>How to use this</h2>
<p><b>Every day, about 30–45 minutes:</b></p>
<ol><li>One <b>80 in 8</b> sprint (8 minutes). Speed is half of every OA.</li>
<li>Work through the <b>path</b>: do the step-by-step lesson (it starts from zero and checks you on every page), practise until it feels easy, then beat the boss test (8/10) to unlock the next unit.</li>
<li>Finish with a <b>Daily mix</b>, which brings back what you got wrong before.</li></ol>
<p><b>From about day 15:</b> one <b>Mock OA</b> every two or three days. Review every miss.</p>
<p><b>Answers:</b> type fractions (3/8), decimals (0.375) or percentages (37.5%). Probabilities are accepted to about 2–3 decimal places.</p>
<p><b>Use pen and paper</b>, as you can in the real tests. Write the working; don't do it all in your head.</p>
<p><b>Before a real OA:</b> do the provider's sample test, turn off notifications and screensavers, check your webcam, have paper and a calculator ready, and don't switch windows.</p>
<p>Progress is saved in this browser only.</p></article>`;
  }

  // ------------------------------------------------------------ unit
  function unit(i) {
    stopTimer();
    const u = UNITS[i], pass = S.passed[u.id];
    app.innerHTML = `${back()}
<div class="kicker">Unit ${i + 1} · ${esc(u.tag)}</div><h2>${esc(u.name)}</h2>
${pagesOf(u.id) ? `<button class="mode main lesbtn" data-go="lesson:${i}"><b>${lesDone(u.id) ? 'Lesson done ✓ · read it again' : (S.les[u.id] ? `Continue the lesson: page ${S.les[u.id] + 1} of ${pagesOf(u.id)}` : 'Start the lesson')}</b><span>${pagesOf(u.id)} short pages, each with a question · about ${lesMins(u.id)} minutes</span><i class="bar"><i style="width:${Math.round(100 * Math.min(1, (S.les[u.id] || 0) / pagesOf(u.id)))}%"></i></i></button>` : ''}
<details class="lesson cheat" ${pagesOf(u.id) ? '' : 'open'}><summary><b>Cheat sheet</b> <small>the whole unit on one page</small></summary>${u.lesson}</details>
<div class="skills">${skillsOf(u.id).map(id => { const a = acc(id); return `<button class="chip" data-go="drill:${id}">${esc(SK[id].name)}<small>${a === null ? 'new' : Math.round(a * 100) + '%'}</small></button>`; }).join('')}</div>
<div class="actions">
 <button class="btn" data-go="practice:${i}">Practice (10, with hints)</button>
 <button class="btn hot" data-go="boss:${i}">Boss test: 10 questions, 10 minutes, pass with 8${pass ? ` · best ${pass}/10` : ''}</button>
</div>`;
    window.scrollTo(0, 0);
  }
  const back = () => `<button class="back" data-go="home">← Home</button>`;

  // ------------------------------------------------------------ step-by-step lesson
  let LZ = null;
  function lesson(i, p) {
    stopTimer(); Z = null;
    const u = UNITS[i], pages = LES[u.id] || [];
    if (!pages.length) return unit(i);
    if (p === undefined) p = lesDone(u.id) ? 0 : Math.min(S.les[u.id] || 0, pages.length - 1);
    const pg = pages[p], q = pg.q, seen = (S.les[u.id] || 0) > p;
    LZ = { i, p, q, done: false };
    app.innerHTML = `<div class="qbar"><button class="back" data-go="unit:${i}">✕ ${esc(u.name)}</button><span>Page ${p + 1} of ${pages.length}</span></div>
<div class="prog"><i style="width:${100 * (p + 1) / pages.length}%"></i></div>
<article class="lesson page"><h2>${esc(pg.t)}</h2>${pg.h}</article>
${q ? `<div class="card check"><div class="kicker">Your turn</div><div class="q">${esc(q.text)}</div>
${q.kind === 'choice' ? `<div class="opts">${q.options.map((o, j) => `<button class="opt" data-lpick="${j}"><kbd>${j + 1}</kbd>${esc(o)}</button>`).join('')}</div>`
      : `<form id="lf" autocomplete="off"><input id="lans" inputmode="text" placeholder="${q.kind === 'prob' || q.kind === 'frac' ? 'e.g. 3/8 or 0.375' : 'answer'}"><button class="btn">Check</button></form>`}
<div class="row"><button class="link" data-act="lshow">Show me the answer</button>${seen ? '<button class="link" data-act="lnext">Skip →</button>' : ''}</div><div id="lfb"></div></div>`
      : `<div class="actions"><button class="btn hot" data-act="lnext">Next →</button></div>`}
<div class="row">${p ? '<button class="btn" data-act="lprev">← Back</button>' : '<span></span>'}</div>`;
    window.scrollTo(0, 0);
  }
  function lessonAnswer(input, shown) {
    if (!LZ || LZ.done) return;
    const q = LZ.q, ok = !shown && U.check(q, input), u = UNITS[LZ.i];
    LZ.done = true;
    if (ok && (S.les[u.id] || 0) <= LZ.p) S.xp += 5;
    S.les[u.id] = Math.max(S.les[u.id] || 0, LZ.p + 1);
    touchStreak(); save();
    const right = q.kind === 'choice' ? q.options[q.ans] : U.fmt(q.ans, q.kind, true), last = LZ.p + 1 >= pagesOf(u.id);
    $('#lfb').innerHTML = `<div class="fb ${ok ? 'good' : 'bad'}"><b>${ok ? 'Correct' : shown ? 'Answer' : 'Not quite'}</b>${ok ? '' : `: <b>${esc(right)}</b>`}<p>${esc(q.why)}</p>
<button class="btn hot" data-act="lnext">${last ? 'Finish the lesson ✓' : 'Next page →'}</button></div>`;
    document.querySelectorAll('[data-lpick]').forEach((b, j) => { b.disabled = true; if (j === q.ans) b.classList.add('right'); else if (String(j) === String(input)) b.classList.add('wrong'); });
    const inp = $('#lans'); if (inp) inp.disabled = true;
    const sh = $('[data-act=lshow]'); if (sh) sh.remove();
    $('#lfb [data-act=lnext]').focus();
  }
  function lessonNext() {
    const u = UNITS[LZ.i];
    if (!LZ.q) { S.les[u.id] = Math.max(S.les[u.id] || 0, LZ.p + 1); save(); }
    if (LZ.p + 1 < pagesOf(u.id)) return lesson(LZ.i, LZ.p + 1);
    const i = LZ.i; LZ = null; unit(i);
    const top = document.querySelector('.lesbtn');
    if (top) top.insertAdjacentHTML('beforebegin', '<div class="fb good"><b>Lesson complete.</b> Now practise until it feels easy, then take the boss test.</div>');
  }

  // ------------------------------------------------------------ linear quiz (practice, drill, daily, boss, speed)
  let Z = null;
  function run(cfg) {
    Z = Object.assign({ i: 0, res: [], t0: Date.now() }, cfg);
    if (Z.limit) startTimer(Z.limit, finish);
    show();
  }
  function nextQ() {
    if (Z.qs) return Z.qs[Z.i];
    return Z.cur || (Z.cur = make(Z.pickSkill()));
  }
  function show() {
    const q = nextQ(), fb = Z.feedback, n = Z.qs ? Z.qs.length : Z.max;
    Z.hints = 0;
    const score = Z.mode === 'speed' ? ` · score ${Z.res.filter(r => r.ok).length - Z.res.filter(r => !r.ok && !r.skip).length}` : '';
    app.innerHTML = `
<div class="qbar"><button class="back" data-act="quit">✕</button><span>${esc(Z.title)} · ${Z.i + 1}/${n}${score}</span>${Z.limit ? '<span id="timer" class="timer"></span>' : ''}</div>
<div class="prog"><i style="width:${100 * Z.i / n}%"></i></div>
<div class="card">
 ${Z.mode !== 'speed' ? `<div class="kicker">${esc(SK[q.skill].name)}</div>` : ''}
 <div class="q ${Z.mode === 'speed' ? 'big' : ''}">${esc(q.text)}${Z.mode === 'speed' ? ' =' : ''}</div>
 ${q.kind === 'choice' ? `<div class="opts">${q.options.map((o, j) => `<button class="opt" data-pick="${j}"><kbd>${j + 1}</kbd>${esc(o)}</button>`).join('')}</div>`
      : `<form id="af" autocomplete="off"><input id="ans" inputmode="text" placeholder="${q.kind === 'prob' ? 'e.g. 3/8 or 0.375' : q.kind === 'money' ? 'e.g. 4.50' : 'answer'}" autofocus>
   <button class="btn">${Z.mode === 'speed' ? '↵' : 'Submit'}</button></form>`}
 <div class="row">${fb === 'hints' ? '<button class="link" data-act="hint">Hint</button>' : ''}${Z.mode === 'speed' ? '<button class="link" data-act="skip">Skip</button>' : ''}</div>
 <div id="hint"></div><div id="fb"></div>
</div>`;
    const inp = $('#ans'); if (inp) inp.focus();
    Z.shownAt = Date.now(); Z.done = false;
  }
  function answer(input, label) {
    if (Z.done) return;
    const q = nextQ(), ok = U.check(q, input);
    Z.done = true;
    rec(q.skill, ok);
    S.xp += ok ? (Z.mode === 'boss' ? 15 : Z.mode === 'speed' ? 3 : 10) - (Z.hints ? 5 : 0) : 0;
    Z.res.push({ q, ok, given: label ?? input });
    save();
    if (Z.feedback) {
      const right = q.kind === 'choice' ? q.options[q.ans] : U.fmt(q.ans, q.kind, true);
      $('#fb').innerHTML = `<div class="fb ${ok ? 'good' : 'bad'}"><b>${ok ? 'Correct' : 'Not quite'}</b>${ok ? '' : ` · answer: <b>${esc(right)}</b>`}
<ol class="steps">${q.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><button class="btn" data-act="next">Next ↵</button></div>`;
      document.querySelectorAll('.opt').forEach((b, j) => { if (q.kind === 'choice') { b.disabled = true; if (j === q.ans) b.classList.add('right'); else if (String(j) === String(input)) b.classList.add('wrong'); } });
      const inp = $('#ans'); if (inp) inp.disabled = true;
      $('[data-act=next]').focus();
    } else {
      if (Z.mode === 'speed') { flash(ok); }
      advance();
    }
  }
  function flash(ok) { document.body.classList.remove('ok', 'no'); void document.body.offsetWidth; document.body.classList.add(ok ? 'ok' : 'no'); }
  function advance() {
    Z.i++; Z.cur = null;
    const n = Z.qs ? Z.qs.length : Z.max;
    if (Z.i >= n) return finish();
    show();
  }
  function finish() {
    stopTimer();
    if (!Z || Z.finished) return;
    Z.finished = true;
    const right = Z.res.filter(r => r.ok).length, wrong = Z.res.filter(r => !r.ok && !r.skip).length, sec = Math.round((Date.now() - Z.t0) / 1000);
    let head = '';
    if (Z.mode === 'boss') {
      const u = UNITS[Z.unit], pass = right >= 8, first = pass && !S.passed[u.id];
      if (pass) S.passed[u.id] = Math.max(S.passed[u.id] || 0, right);
      if (first) S.xp += 100;
      head = pass ? `<h2 class="good">Boss beaten: ${right}/10</h2><p>${first ? '+100 XP. ' : ''}${Z.unit + 1 < UNITS.length ? `<b>${esc(UNITS[Z.unit + 1].name)}</b> is unlocked.` : 'That was the last unit. Now it\'s mock OAs.'}</p>`
        : `<h2 class="bad">${right}/10: you need 8</h2><p>Review the misses below, practise the weak skills, then try again.</p>`;
    } else if (Z.mode === 'speed') {
      const score = right - wrong;
      S.speed.push({ d: U.today(), score, right, wrong });
      S.xp += Math.max(0, score) * 2;
      const best = Math.max(...S.speed.map(s => s.score));
      head = `<h2>Score: ${score}</h2><p>${right} right, ${wrong} wrong, ${Z.res.filter(r => r.skip).length} skipped${score >= best && S.speed.length > 1 ? ' · <b>new best</b>' : ''}. Aim for 40+, then 60+. Accuracy first; wrong answers cost a point.</p>`;
    } else head = `<h2>${right}/${Z.res.length} correct</h2><p>${clock(sec)} taken.</p>`;
    save();
    const miss = Z.res.filter(r => !r.ok);
    app.innerHTML = `${back()}<div class="card result">${head}
${Z.mode === 'boss' ? `<div class="actions"><button class="btn" data-go="unit:${Z.unit}">Back to unit</button>${S.passed[UNITS[Z.unit].id] && Z.unit + 1 < UNITS.length ? `<button class="btn hot" data-go="unit:${Z.unit + 1}">Next unit →</button>` : `<button class="btn hot" data-go="boss:${Z.unit}">Retry boss</button>`}</div>` : `<div class="actions"><button class="btn hot" data-act="again">Go again</button></div>`}
</div>${review(miss)}`;
    Z.again = Z.restart;
  }
  function review(miss) {
    if (!miss.length) return '<p class="muted center">No mistakes to review.</p>';
    return `<h3>Review your misses</h3>${miss.map(r => {
      const q = r.q, right = q.kind === 'choice' ? q.options[q.ans] : U.fmt(q.ans, q.kind, true);
      const given = r.skip || r.given === '' || r.given == null ? 'skipped' : q.kind === 'choice' && /^\d+$/.test(String(r.given)) ? q.options[r.given] : r.given;
      return `<details class="miss"><summary>${esc(q.text)}<br><small>you: ${esc(given)} · answer: <b>${esc(right)}</b></small></summary><ol class="steps">${q.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></details>`;
    }).join('')}`;
  }

  const weighted = ids => () => {
    const w = ids.map(id => { const a = acc(id); return a === null ? 2.5 : 1 + 3 * (1 - a); });
    let x = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < ids.length; i++) { x -= w[i]; if (x <= 0) return ids[i]; }
    return ids[ids.length - 1];
  };
  const startPractice = i => run({ title: UNITS[i].name + ' practice', mode: 'practice', feedback: 'hints', max: 10, pickSkill: weighted(skillsOf(UNITS[i].id)), restart: () => startPractice(i) });
  const startDrill = id => run({ title: SK[id].name, mode: 'practice', feedback: 'hints', max: 10, pickSkill: () => id, restart: () => startDrill(id) });
  const startBoss = i => { const ids = skillsOf(UNITS[i].id); const qs = U.shuffle(Array.from({ length: 10 }, (_, k) => make(ids[k % ids.length]))); run({ title: UNITS[i].name + ' boss', mode: 'boss', unit: i, qs, limit: 600, feedback: null }); };
  function startDaily() {
    const ids = UNITS.filter((u, i) => unlocked(i)).flatMap(u => skillsOf(u.id));
    run({ title: 'Daily mix', mode: 'daily', feedback: 'hints', max: 12, pickSkill: weighted(ids), restart: startDaily });
  }
  const startSpeed = () => run({ title: '80 in 8', mode: 'speed', max: 80, limit: 480, feedback: null, pickSkill: () => U.pick(SPEED), restart: startSpeed });

  // ------------------------------------------------------------ mock OA
  let M = null;
  function startSim() {
    stopTimer();
    const qs = SECTIONS.flatMap(([name, ids], s) => (sh => [0, 1, 2].map(k => sh[k % sh.length]))(U.shuffle(ids)).map(id => { const q = make(id); q.section = s; q.opt = U.options(q); return q; }));
    M = { qs, pick: Array(qs.length).fill(null), i: 0, t0: Date.now() };
    app.innerHTML = `${back()}<div class="card"><h2>Mock OA</h2>
<p>30 questions in 10 sections, <b>23 minutes</b>, multiple choice. Move freely between questions. Nothing is lost for wrong answers, so answer everything, but don't burn time on one question.</p>
<p class="muted">Practice for the format described in a real SIG invite (23 minutes, 10 sections, probability, logic and problem solving). It isn't the real test. Get pen and paper ready.</p>
<button class="btn hot" data-act="simgo">Start the clock</button></div>`;
  }
  function simShow() {
    const q = M.qs[M.i];
    app.innerHTML = `<div class="qbar"><button class="back" data-act="simend">Finish</button><span>Section ${q.section + 1}: ${esc(SECTIONS[q.section][0])}</span><span id="timer" class="timer"></span></div>
<div class="grid">${M.qs.map((x, j) => `<button class="g ${M.pick[j] !== null ? 'done' : ''} ${j === M.i ? 'here' : ''}" data-q="${j}">${j + 1}</button>`).join('')}</div>
<div class="card"><div class="kicker">Question ${M.i + 1} of ${M.qs.length}</div><div class="q">${esc(q.text)}</div>
<div class="opts">${q.opt.list.map((o, j) => `<button class="opt ${M.pick[M.i] === j ? 'chosen' : ''}" data-sim="${j}"><kbd>${j + 1}</kbd>${esc(o)}</button>`).join('')}</div>
<div class="row"><button class="btn" data-act="simprev" ${M.i ? '' : 'disabled'}>← Prev</button><button class="btn" data-act="simnext">${M.i < M.qs.length - 1 ? 'Next →' : 'Finish'}</button></div></div>`;
  }
  function simEnd() {
    stopTimer();
    if (!M || M.finished) return;
    M.finished = true;
    const per = SECTIONS.map(() => [0, 0]); let score = 0; const miss = [];
    M.qs.forEach((q, j) => {
      const ok = M.pick[j] === q.opt.correct;
      per[q.section][1]++; if (ok) { per[q.section][0]++; score++; }
      if (M.pick[j] !== null) rec(q.skill, ok);
      if (!ok) miss.push({ q: Object.assign({}, q, q.kind === 'choice' ? {} : { kind: 'choice', options: q.opt.list, ans: q.opt.correct, steps: q.steps }), ok, given: M.pick[j] === null ? '' : M.pick[j] });
    });
    S.sims.push({ d: U.today(), score, of: M.qs.length, per: per.map(p => p[0]) });
    S.xp += score * 5; save();
    const sec = Math.round((Date.now() - M.t0) / 1000);
    app.innerHTML = `${back()}<div class="card result"><h2>${score}/${M.qs.length} (${Math.round(100 * score / M.qs.length)}%)</h2><p>${clock(Math.min(sec, 1380))} used · ${M.pick.filter(p => p === null).length} unanswered</p>
<table class="sec">${SECTIONS.map((s, k) => `<tr><td>${esc(s[0])}</td><td>${per[k][0]}/${per[k][1]}</td><td><i class="bar"><i style="width:${100 * per[k][0] / per[k][1]}%"></i></i></td></tr>`).join('')}</table>
<p class="muted">Your weakest sections are where your next Daily mix and practice should go.</p><div class="actions"><button class="btn hot" data-act="simagain">Another mock</button></div></div>${review(miss)}`;
  }

  // ------------------------------------------------------------ market-making game
  const MM = window.MM;
  let G = null;
  const ROUNDS = 5;
  const face = n => ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][n];
  function marketIntro() {
    stopTimer(); G = null;
    const best = S.mm.length ? Math.max(...S.mm.map(m => m.pnl)) : null;
    app.innerHTML = `${back()}<div class="card"><h2>Market game</h2>
<p>The hidden number is the <b>sum of three dice</b> (3 to 18). Each turn you quote a <b>bid</b> (the price you buy at) and an <b>ask</b> (the price you sell at), at most ${MM.MAX_WIDTH} apart. One trader then deals with you, and one die is revealed. After three turns your position settles at the true sum.</p>
<ul><li>${Math.round(MM.P_INFORMED * 100)}% of traders are <b>informed</b>: they know the sum and only trade when your price is wrong.</li>
<li>The rest are <b>noise</b> traders: they buy or sell at random, and trade more often when your market is tight.</li></ul>
<p><b>The skill:</b> centre your market on fair value (shown dice + 3.5 for each hidden die) and pick a width that earns from noise without giving too much away to informed traders. This is the core of Optiver and SIG market-making rounds.</p>
<p class="muted">${ROUNDS} rounds a game.${best !== null ? ` Your best: ${best >= 0 ? '+' : ''}${best}.` : ''}</p>
<button class="btn hot" data-act="mmgo">Start</button></div>`;
  }
  function marketStart() { G = { r: 0, total: 0, errs: [], R: MM.newRound(), last: '' }; marketShow(); }
  function marketShow(err) {
    const R = G.R;
    app.innerHTML = `<div class="qbar"><button class="back" data-act="mmquit">✕</button><span>Round ${G.r + 1}/${ROUNDS} · turn ${R.turn + 1}/${MM.TURNS}</span><span>Game P&amp;L ${G.total >= 0 ? '+' : ''}${G.total}</span></div>
<div class="card"><div class="dice">${R.dice.map((d, j) => `<span class="die ${j < R.turn ? '' : 'hid'}">${j < R.turn ? face(d) : '?'}</span>`).join('')}</div>
<p class="center muted">Position ${R.pos > 0 ? '+' : ''}${R.pos} · cash ${R.cash >= 0 ? '+' : ''}${R.cash}</p>
${G.last ? `<div class="fb">${esc(G.last)}</div>` : ''}
<form id="mmf" autocomplete="off" class="quote"><label>Bid<input id="mmb" inputmode="decimal"></label><label>Ask<input id="mma" inputmode="decimal"></label><button class="btn hot">Quote</button></form>
<div id="mmerr" class="bad">${esc(err || '')}</div>
<div class="row"><button class="link" data-act="mmfair">What's fair value?</button></div><div id="mmhint"></div></div>`;
    $('#mmb').focus();
  }
  function marketQuote() {
    const bid = parseFloat($('#mmb').value), ask = parseFloat($('#mma').value);
    const res = MM.quote(G.R, bid, ask);
    if (res.err) { $('#mmerr').textContent = res.err; return; }
    const e = res.entry, t = e.trade;
    G.last = t.side === 'none' ? `Turn ${e.turn + 1}: no trade.` : `Turn ${e.turn + 1}: the trader ${t.side === 'buy' ? 'bought from you at ' + e.ask : 'sold to you at ' + e.bid}.` + (e.turn + 1 < MM.TURNS ? ` Die ${e.turn + 1} shows ${e.revealed}.` : '');
    if (!res.done) return marketShow();
    const R = G.R, p = MM.pnl(R), qe = MM.quoteError(R);
    G.total += p; G.errs.push(qe); G.r++;
    const last = G.r >= ROUNDS;
    if (last) {
      const err = Math.round(10 * G.errs.reduce((a, b) => a + b, 0) / G.errs.length) / 10;
      S.mm.push({ d: U.today(), pnl: G.total, err });
      S.xp += Math.max(0, G.total) * 2 + (err <= 0.5 ? 30 : err <= 1 ? 15 : 0);
      touchStreak();
    }
    save();
    app.innerHTML = `<div class="qbar"><button class="back" data-act="mmquit">✕</button><span>Round ${G.r}/${ROUNDS} done</span><span>Game P&amp;L ${G.total >= 0 ? '+' : ''}${G.total}</span></div>
<div class="card result"><div class="dice">${R.dice.map(d => `<span class="die">${face(d)}</span>`).join('')}</div>
<h2 class="${p >= 0 ? 'good' : 'bad'}">Sum ${R.total}: round P&amp;L ${p >= 0 ? '+' : ''}${p}</h2>
<p>Position ${R.pos > 0 ? '+' : ''}${R.pos} settled at ${R.total}, cash ${R.cash >= 0 ? '+' : ''}${R.cash}. Average distance of your mid from fair value: <b>${Math.round(qe * 10) / 10}</b> (aim for 0.5 or less).</p>
<ol class="steps">${R.log.map(e => `<li>Bid ${e.bid} / ask ${e.ask}: ${esc(MM.note(e))}</li>`).join('')}</ol>
${last ? `<h3>Game over: ${G.total >= 0 ? '+' : ''}${G.total}</h3><p class="muted">Average quote error ${S.mm[S.mm.length - 1].err}. P&amp;L swings with luck; the quote error is the part you control.</p>
<div class="actions"><button class="btn hot" data-act="mmgo">Play again</button><button class="btn" data-go="home">Home</button></div>`
        : `<div class="actions"><button class="btn hot" data-act="mmnext">Next round →</button></div>`}</div>`;
  }

  // ------------------------------------------------------------ plan
  const PLAN = window.PLAN || [];
  const niceDate = d => new Date(d + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  function planToday() {
    const t = U.today();
    if (!PLAN.length) return { i: -1, label: '' };
    if (t < PLAN[0].date) return { i: 0, label: `Starts ${niceDate(PLAN[0].date)}: ${PLAN[0].title}` };
    if (t > PLAN[PLAN.length - 1].date) return { i: -1, label: 'Plan finished. Units 13–15 for interviews' };
    const i = PLAN.findIndex(p => p.date === t);
    return { i, label: `Today: ${PLAN[i].title}` };
  }
  function plan() {
    stopTimer();
    const pt = planToday(), t = U.today();
    const missedBoss = PLAN.filter(p => p.date < t).flatMap(p => p.tasks).filter(x => x[1].startsWith('boss:') && !S.passed[UNITS[+x[1].split(':')[1]].id]);
    app.innerHTML = `${back()}<h2>Plan to the SIG OA</h2>
<p class="muted">${daysLeft() >= 0 ? `${daysLeft()} days to the deadline (${niceDate(TARGET.date)}).` : 'Deadline passed.'} About 30–45 minutes a day. Tap a task to start it; tick the day when you've done it.</p>
${missedBoss.length ? `<div class="fb bad"><b>Behind:</b> ${missedBoss.map(x => esc(x[0].replace(/^Unit \d+ boss: /, ''))).join(', ')} boss not passed yet. Do it before today's work.</div>` : ''}
<div class="plan">${PLAN.map((p, i) => {
      const done = !!S.plan[p.date], today = i === pt.i && t >= PLAN[0].date, past = p.date < t;
      return `<div class="day ${today ? 'today' : ''} ${done ? 'done' : ''} ${past && !done ? 'past' : ''}">
<div class="dh"><span><b>${niceDate(p.date)}</b> · ${esc(p.title)}${today ? ' <em>today</em>' : ''}</span><button class="tick" data-act="ptick" data-d="${p.date}" aria-label="mark done">${done ? '✓' : ''}</button></div>
${p.tasks.length ? `<div class="tasks">${p.tasks.map(x => `<button class="chip" data-go="${x[1]}">${esc(x[0])}</button>`).join('')}</div>` : ''}
${p.tip ? `<small>${esc(p.tip)}</small>` : ''}</div>`;
    }).join('')}</div>`;
    const el = document.querySelector('.day.today'); if (el) el.scrollIntoView({ block: 'center' });
  }

  // ------------------------------------------------------------ stats + backup
  function spark(vals, w = 300, h = 60) {
    if (vals.length < 2) return '';
    const lo = Math.min(...vals), hi = Math.max(...vals), sp = hi - lo || 1;
    const pts = vals.map((v, i) => `${(i * w / (vals.length - 1)).toFixed(1)},${(h - 4 - (v - lo) * (h - 8) / sp).toFixed(1)}`).join(' ');
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="var(--acc)" stroke-width="2"/></svg>`;
  }
  const pct = x => x === null ? '—' : Math.round(100 * x) + '%';
  function stats() {
    stopTimer();
    const all = Object.values(S.sk), att = all.reduce((a, k) => a + k.a, 0), cor = all.reduce((a, k) => a + k.c, 0);
    const weak = Object.keys(S.sk).filter(id => SK[id] && S.sk[id].r.length >= 3).sort((a, b) => acc(a) - acc(b)).slice(0, 5);
    const sp = S.speed.map(s => s.score), r = rank();
    app.innerHTML = `${back()}<h2>Stats</h2>
<div class="stats"><div><b>${att}</b><span>questions answered</span></div><div><b>${att ? pct(cor / att) : '—'}</b><span>overall accuracy</span></div>
<div><b>${Object.keys(S.passed).length}/${UNITS.length}</b><span>bosses beaten</span></div><div><b>${S.xp}</b><span>XP · ${esc(r.name)}</span></div></div>
<h3>Weakest skills</h3>${weak.length ? `<div class="skills">${weak.map(id => `<button class="chip" data-go="drill:${id}">${esc(SK[id].name)}<small>${pct(acc(id))}</small></button>`).join('')}</div><p class="muted">Last 10 attempts. Tap one to drill it.</p>` : '<p class="muted">Answer at least 3 questions of a skill to see it here.</p>'}
<h3>80 in 8</h3>${sp.length ? `${spark(sp)}<p class="muted">Best ${Math.max(...sp)} · last ${sp[sp.length - 1]} · ${sp.length} runs. Aim for 40+, then 60+.</p>` : '<p class="muted">No runs yet.</p>'}
<h3>Mock OAs</h3>${S.sims.length ? `<table class="sec">${S.sims.slice(-8).reverse().map(m => { const lo = m.per ? m.per.indexOf(Math.min(...m.per)) : -1; return `<tr><td>${niceDate(m.d)}</td><td><b>${m.score}/${m.of}</b></td><td class="muted">${lo >= 0 ? 'weakest: ' + esc(SECTIONS[lo][0]) : ''}</td></tr>`; }).join('')}</table>` : '<p class="muted">No mock OAs yet.</p>'}
<h3>Market game</h3>${S.mm.length ? `<table class="sec">${S.mm.slice(-8).reverse().map(m => `<tr><td>${niceDate(m.d)}</td><td><b>${m.pnl >= 0 ? '+' : ''}${m.pnl}</b></td><td class="muted">quote error ${m.err}</td></tr>`).join('')}</table>` : '<p class="muted">No games yet.</p>'}
<h3>By unit</h3>${UNITS.map(u => `<details class="miss"><summary><b>${esc(u.name)}</b> <small>${S.passed[u.id] ? `boss ${S.passed[u.id]}/10 · ` : ''}mastery ${Math.round(mastery(u.id) * 100)}%</small></summary>
<table class="sec">${skillsOf(u.id).map(id => { const k = S.sk[id]; return `<tr><td>${esc(SK[id].name)}</td><td>${k ? k.a : 0} done</td><td>${k ? pct(k.c / k.a) : '—'} all · ${pct(acc(id))} last 10</td></tr>`; }).join('')}</table></details>`).join('')}
<h3>Backup</h3><p class="muted">Progress lives in this browser only. Download a backup to move it to another device or keep it safe.</p>
<div class="actions"><button class="btn" data-act="backup">Download backup</button><label class="btn">Restore from backup<input type="file" id="restore" accept=".json,application/json" hidden></label></div><div id="rmsg"></div>`;
  }
  function backup() {
    const blob = new Blob([JSON.stringify(S)], { type: 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `edge-trainer-backup-${U.today()}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  let PENDING = null;
  function restoreRead(file) {
    const fr = new FileReader();
    fr.onload = () => {
      let d = null; try { d = JSON.parse(fr.result); } catch (e) { /* handled below */ }
      if (!d || d.v !== 1 || typeof d.xp !== 'number' || !d.sk) { $('#rmsg').innerHTML = '<div class="fb bad">That file isn\'t an Edge Trainer backup.</div>'; return; }
      PENDING = d;
      $('#rmsg').innerHTML = `<div class="fb"><b>Replace your current progress</b> (${S.xp} XP) with this backup (${d.xp} XP)? This can't be undone.<div class="actions"><button class="btn hot" data-act="rconfirm">Replace</button><button class="btn" data-act="rcancel">Cancel</button></div></div>`;
    };
    fr.readAsText(file);
  }

  // ------------------------------------------------------------ events
  function go(where) {
    if (!where) return;
    const [v, a] = where.split(':');
    ({ home, unit: () => unit(+a), lesson: () => lesson(+a), practice: () => startPractice(+a), drill: () => startDrill(a), boss: () => startBoss(+a), daily: startDaily, speed: startSpeed, sim: startSim, market: marketIntro, plan, stats }[v] || home)();
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('button,[data-go]'); if (!t) return;
    if (t.dataset.go !== undefined) return go(t.dataset.go);
    if (t.dataset.pick !== undefined) return answer(t.dataset.pick);
    if (t.dataset.lpick !== undefined) return lessonAnswer(t.dataset.lpick);
    if (t.dataset.sim !== undefined) { M.pick[M.i] = +t.dataset.sim; return simShow(); }
    if (t.dataset.q !== undefined) { M.i = +t.dataset.q; return simShow(); }
    const act = t.dataset.act;
    if (act === 'next') advance();
    else if (act === 'lshow') lessonAnswer('', true);
    else if (act === 'lnext') lessonNext();
    else if (act === 'lprev') lesson(LZ.i, LZ.p - 1);
    else if (act === 'skip') { if (!Z.done) { Z.done = true; Z.res.push({ q: nextQ(), ok: false, skip: true, given: '' }); advance(); } }
    else if (act === 'hint') { const q = nextQ(); if (Z.hints < q.steps.length - 1) { Z.hints++; $('#hint').innerHTML = `<ol class="steps hint">${q.steps.slice(0, Z.hints).map(s => `<li>${esc(s)}</li>`).join('')}</ol>`; } }
    else if (act === 'quit') { stopTimer(); Z && Z.mode === 'boss' && Z.res.length ? finish() : home(); }
    else if (act === 'again') Z.again ? Z.again() : home();
    else if (act === 'unlock') { S.unlockAll = true; save(); home(); }
    else if (act === 'howto') howto();
    else if (act === 'simgo') { simShow(); startTimer(23 * 60, simEnd); }
    else if (act === 'simnext') { if (M.i < M.qs.length - 1) { M.i++; simShow(); } else simEnd(); }
    else if (act === 'simprev') { M.i--; simShow(); }
    else if (act === 'simend') simEnd();
    else if (act === 'simagain') startSim();
    else if (act === 'mmgo') marketStart();
    else if (act === 'mmnext') { G.R = MM.newRound(); G.last = ''; marketShow(); }
    else if (act === 'mmquit') { G = null; home(); }
    else if (act === 'mmfair') $('#mmhint').innerHTML = '<p class="steps hint">Add up the dice you can see, then add 3.5 for each die still hidden. With nothing shown that is 10.5. A market of fair − 1 / fair + 1 is a sensible start.</p>';
    else if (act === 'ptick') { const d = t.dataset.d; if (S.plan[d]) delete S.plan[d]; else { S.plan[d] = true; S.xp += 10; touchStreak(); } save(); plan(); }
    else if (act === 'backup') backup();
    else if (act === 'rconfirm') { S = PENDING; PENDING = null; save(); stats(); $('#rmsg') && ($('#rmsg').innerHTML = '<div class="fb good">Backup restored.</div>'); }
    else if (act === 'rcancel') { PENDING = null; $('#rmsg').innerHTML = ''; }
  });
  document.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.id === 'mmf') return marketQuote();
    if (e.target.id === 'lf') { const v = $('#lans').value; if (v.trim() !== '') lessonAnswer(v); return; }
    const v = $('#ans').value; if (v.trim() === '') return; answer(v);
  });
  document.addEventListener('change', e => { if (e.target.id === 'restore' && e.target.files[0]) restoreRead(e.target.files[0]); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && Z && Z.done && !Z.finished && $('[data-act=next]') && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); advance(); return; }
    if (/^[1-4]$/.test(e.key) && document.activeElement.tagName !== 'INPUT') {
      const b = document.querySelector(`[data-pick="${+e.key - 1}"],[data-sim="${+e.key - 1}"],[data-lpick="${+e.key - 1}"]`); if (b && !b.disabled) b.click();
    }
  });
  home();

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }); }).catch(() => {});
  }
})();
