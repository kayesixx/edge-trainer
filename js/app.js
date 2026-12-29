'use strict';
// Edge Trainer UI: home/path, step-by-step lessons, practice, boss tests, daily mix, 80-in-8 speed run, mock OA,
// market-making game, Optiver drills, stats page with backup/restore, and the day-by-day plan to the SIG deadline.
(function () {
  const { UNITS, SK, SECTIONS, SPEED, make, skillsOf } = CUR;
  const LES = window.LESSONS || {};
  const $ = s => document.querySelector(s);
  const app = $('#app');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const preBox = q => q.pre ? `<pre class="mx">${esc(q.pre)}</pre>` : ''; // lined-up grids and equations under a question
  const KEY = 'edge-trainer-v1';
  const TARGET = { name: 'SIG OA deadline', date: '2027-01-03' };
  const RANKS = [[0, 'Applicant'], [300, 'Spring Weeker'], [900, 'Intern'], [2000, 'Junior Trader'], [4000, 'Trader'], [7000, 'Senior Trader'], [12000, 'Head of Desk']];

  // ------------------------------------------------------------ state
  let S = load();
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) { s.les = s.les || {}; s.mm = s.mm || []; s.plan = s.plan || {}; s.ob = s.ob || []; s.iv = s.iv || []; s.nl = s.nl || []; s.bo = s.bo || []; s.lk = s.lk || []; s.sig = s.sig || []; return s; } } catch (e) { /* fresh start */ }
    return { v: 1, xp: 0, streak: { last: null, n: 0 }, passed: {}, sk: {}, speed: [], sims: [], unlockAll: false, les: {}, mm: [], plan: {}, ob: [], iv: [], nl: [], bo: [], lk: [], sig: [] };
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
    const upd = () => { const left = Math.ceil((end - Date.now()) / 1000), el = $('#timer'), bar = $('#clockbar'); if (el) { el.textContent = clock(left); el.classList.toggle('low', left <= Math.min(60, Math.ceil(sec / 6))); } if (bar) bar.style.width = `${Math.max(0, Math.min(100, 100 * (end - Date.now()) / (sec * 1000)))}%`; if (left <= 0) { stopTimer(); onEnd(); } };
    tick = setInterval(upd, 250); upd();
  }

  // ------------------------------------------------------------ home
  function unitCard(u, i, num, lock) {
    const m = mastery(u.id), pass = S.passed[u.id];
    return `<button class="unit ${lock ? 'locked' : ''} ${pass ? 'passed' : ''}" data-go="${lock ? '' : 'unit:' + i}">
  <span class="num">${pass ? '✓' : lock ? '🔒' : num}</span>
  <span class="ut"><b>${esc(u.name)}</b><small>${esc(u.tag)}${pagesOf(u.id) ? ` · lesson ${Math.min(S.les[u.id] || 0, pagesOf(u.id))}/${pagesOf(u.id)}` : ''}${pass ? ` · boss ${pass}/10` : ''}</small><i class="bar"><i style="width:${Math.round(m * 100)}%"></i></i></span></button>`;
  }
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
 <button class="mode" data-go="sig"><b>SIG mock (23 min)</b><span>10 original questions · one continuous sitting</span></button>
 <button class="mode" data-go="market"><b>Market game</b><span>Quote a bid and ask on three dice. Don't get picked off</span></button>
 <button class="mode" data-go="ob"><b>Optiver: Orderbooks</b><span>Spot the arbitrage · 20 boards in 8 min</span></button>
 <button class="mode" data-go="iv"><b>Optiver: Intervals</b><span>Give a range · score = lower ÷ upper</span></button>
 <button class="mode" data-go="nl"><b>Optiver: NumberLogic</b><span>Number patterns · 26 questions, 25 min</span></button>
 <button class="mode" data-go="bo"><b>Optiver: Beat the Odds</b><span>Probability and EV · 15 questions, 90 s each</span></button>
 <button class="mode" data-go="lik"><b>Optiver: Likelihood list</b><span>Rank three outcomes · 15 questions, 90 s each</span></button>
 <button class="mode" data-go="plan"><b>Plan to the OA</b><span>${esc(planToday().label)}</span></button>
 <button class="mode" data-go="stats"><b>Stats</b><span>Accuracy by skill, history, backup</span></button>
</div>
<h2>The path</h2>
<div class="path">${UNITS.map((u, i) => unitCard(u, i, i + 1, !unlocked(i))).join('')}</div>
<h2>Uni maths</h2><p class="muted">For your degree. Always open, and kept out of the daily mix and mocks.</p>
<div class="path">${UNI.map((u, i) => `${i && UNI[i - 1].mod === u.mod ? '' : `<h3>${esc(u.mod)}</h3>`}${unitCard(u, u.id, '•', false)}`).join('')}</div>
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
    const u = uOf(i), pass = S.passed[u.id];
    app.innerHTML = `${back()}
<div class="kicker">${u.mod ? esc(u.mod) : `Unit ${i + 1}`} · ${esc(u.tag)}</div><h2>${esc(u.name)}</h2>
${pagesOf(u.id) ? `<button class="mode main lesbtn" data-go="lesson:${i}"><b>${lesDone(u.id) ? 'Lesson done ✓ · read it again' : (S.les[u.id] ? `Continue the lesson: page ${S.les[u.id] + 1} of ${pagesOf(u.id)}` : 'Start the lesson')}</b><span>${pagesOf(u.id)} short pages, each with a question · about ${lesMins(u.id)} minutes</span><i class="bar"><i style="width:${Math.round(100 * Math.min(1, (S.les[u.id] || 0) / pagesOf(u.id)))}%"></i></i></button>` : ''}
<details class="lesson cheat" ${pagesOf(u.id) ? '' : 'open'}><summary><b>Cheat sheet</b> <small>the whole unit on one page</small></summary>${u.lesson}</details>
${picsOf(u.id).filter(([, p]) => (S.les[u.id] || 0) > p).map(([t, p]) => `<button class="mode picbtn" data-go="pic:${i}-${p}"><b>See it: ${esc(t)}</b><span>A picture you can move · 2 minutes</span></button>`).join('')}
<div class="skills">${skillsOf(u.id).map(id => { const a = acc(id); return `<button class="chip" data-go="drill:${id}">${esc(SK[id].name)}<small>${a === null ? 'new' : Math.round(a * 100) + '%'}</small></button>`; }).join('')}</div>
<div class="actions">
 <button class="btn" data-go="practice:${i}">Practice (10, with hints)</button>
 <button class="btn hot" data-go="boss:${i}">Boss test: 10 questions, 10 minutes, pass with 8${pass ? ` · best ${pass}/10` : ''}</button>
</div>`;
    window.scrollTo(0, 0);
  }
  const picsOf = id => (LES[id] || []).map((pg, p) => [pg.t, p]).filter(([t]) => PIC.get(id, t));
  const back = () => `<button class="back" data-go="home">← Home</button>`;

  // ------------------------------------------------------------ step-by-step lesson
  let LZ = null;
  const XL = { ob: { id: 'ob', name: 'Orderbooks' }, iv: { id: 'iv', name: 'Intervals' }, bo: { id: 'bo', name: 'Beat the Odds' }, nl: { id: 'nl', name: 'NumberLogic' }, lik: { id: 'lik', name: 'Likelihood list' } };
  // A unit is a number on the main path, or a name: an Optiver lesson (XL) or a Uni maths unit (UNI).
  const uOf = i => typeof i === 'string' ? XL[i] || UNI.find(u => u.id === i) : UNITS[i];
  const lesBack = i => XL[i] ? i : 'unit:' + i;
  function lesson(i, p) {
    stopTimer(); Z = null;
    const u = uOf(i), pages = LES[u.id] || [];
    if (!pages.length) return XL[i] ? go(i) : unit(i);
    if (p === undefined) p = lesDone(u.id) ? 0 : Math.min(S.les[u.id] || 0, pages.length - 1);
    const pg = pages[p], q = pg.q, seen = (S.les[u.id] || 0) > p;
    LZ = { i, p, q, done: false };
    app.innerHTML = `<div class="qbar"><button class="back" data-go="${lesBack(i)}">✕ ${esc(u.name)}</button><span>Page ${p + 1} of ${pages.length}</span></div>
<div class="prog"><i style="width:${100 * (p + 1) / pages.length}%"></i></div>
<article class="lesson page"><h2>${esc(pg.t)}</h2>${pg.h}</article>
${PIC.get(u.id, pg.t) ? '<div class="pic"></div>' : ''}
${q ? `<div class="card check"><div class="kicker">Your turn</div><div class="q">${esc(q.text)}</div>${preBox(q)}
${q.kind === 'choice' ? `<div class="opts">${q.options.map((o, j) => `<button class="opt" data-lpick="${j}"><kbd>${j + 1}</kbd>${esc(o)}</button>`).join('')}</div>`
      : `<form id="lf" autocomplete="off"><input id="lans" inputmode="text" placeholder="${q.kind === 'prob' || q.kind === 'frac' ? 'e.g. 3/8 or 0.375' : 'answer'}"><button class="btn">Check</button></form>`}
<div class="row"><button class="link" data-act="lshow">Show me the answer</button>${seen ? '<button class="link" data-act="lnext">Skip →</button>' : ''}</div><div id="lfb"></div></div>`
      : `<div class="actions"><button class="btn hot" data-act="lnext">Next →</button></div>`}
<div class="row">${p ? '<button class="btn" data-act="lprev">← Back</button>' : '<span></span>'}</div>`;
    PIC.mount($('.pic'), u.id, pg.t);
    window.scrollTo(0, 0);
  }
  function lessonAnswer(input, shown) {
    if (!LZ || LZ.done) return;
    const q = LZ.q, ok = !shown && U.check(q, input), u = uOf(LZ.i);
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
    const u = uOf(LZ.i);
    if (!LZ.q) { S.les[u.id] = Math.max(S.les[u.id] || 0, LZ.p + 1); save(); }
    if (LZ.p + 1 < pagesOf(u.id)) return lesson(LZ.i, LZ.p + 1);
    const i = LZ.i; LZ = null;
    if (XL[i]) { go(i); const c = document.querySelector('.card h2'); if (c) c.insertAdjacentHTML('afterend', '<div class="fb good"><b>Lesson complete.</b> ' + (i === 'ob' || i === 'iv' ? 'Now do the untimed Practice until each pattern is instant, then a timed run.' : 'Now do a timed run and read every miss in the review.') + '</div>'); return; }
    unit(i);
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
 <div class="q ${Z.mode === 'speed' ? 'big' : ''}">${esc(q.text)}${Z.mode === 'speed' ? ' =' : ''}</div>${preBox(q)}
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
<ol class="steps">${q.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><button class="btn" data-act="next">Next ↵</button>${slipBox(q.pair, input)}</div>`;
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
      const u = uOf(Z.unit), pass = right >= 8, first = pass && !S.passed[u.id];
      if (pass) S.passed[u.id] = Math.max(S.passed[u.id] || 0, right);
      if (first) S.xp += 100;
      head = pass ? `<h2 class="good">Boss beaten: ${right}/10</h2><p>${first ? '+100 XP. ' : ''}${Z.unit + 1 < UNITS.length ? `<b>${esc(UNITS[Z.unit + 1].name)}</b> is unlocked.` : u.mod ? 'That topic is done.' : 'That was the last unit. Now it\'s mock OAs.'}</p>`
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
${Z.mode === 'boss' ? `<div class="actions"><button class="btn" data-go="unit:${Z.unit}">Back to unit</button>${S.passed[uOf(Z.unit).id] && Z.unit + 1 < UNITS.length ? `<button class="btn hot" data-go="unit:${Z.unit + 1}">Next unit →</button>` : `<button class="btn hot" data-go="boss:${Z.unit}">Retry boss</button>`}</div>` : `<div class="actions"><button class="btn hot" data-act="again">Go again</button></div>`}
</div>${review(miss)}`;
    Z.again = Z.restart;
  }
  function review(miss) {
    if (!miss.length) return '<p class="muted center">No mistakes to review.</p>';
    return `<h3>Review your misses</h3>${miss.map(r => {
      const q = r.q, right = q.kind === 'choice' ? q.options[q.ans] : U.fmt(q.ans, q.kind, true);
      const given = r.skip || r.given === '' || r.given == null ? 'skipped' : q.kind === 'choice' && /^\d+$/.test(String(r.given)) ? q.options[r.given] : r.given;
      return `<details class="miss"><summary>${esc(q.text)}<br><small>you: ${esc(given)} · answer: <b>${esc(right)}</b></small></summary>${preBox(q)}<ol class="steps">${q.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>${slipBox(q.pair, r.given)}</details>`;
    }).join('')}`;
  }

  // ------------------------------------------------------------ name the mistake
  // Shown only after an answer is marked: which slip it matches, then one new question the same slip would get wrong.
  function slipBox(pair, input) {
    if (!pair || !SLIPS.matchSlip(pair.q, input)) return '';
    return `<div class="slip" data-slip="${pair.id}"><p><b>You probably</b> ${esc(pair.why)}</p><button class="btn" data-act="slipmore">Try one more</button></div>`;
  }
  const slipOf = el => { const box = el.closest('.slip'); return [box, SLIPS.PAIRS.find(p => p.id === box.dataset.slip)]; };
  function slipMore(el) {
    const [box, p] = slipOf(el);
    box.innerHTML = `<div class="q">${esc(p.more.text)}</div><form class="slipf" autocomplete="off"><input inputmode="text" aria-label="Your answer" placeholder="${p.more.kind === 'prob' ? 'e.g. 3/8 or 0.375' : 'answer'}"><button class="btn">Check</button></form>`;
    box.querySelector('input').focus();
  }
  function slipCheck(form) {
    const [box, p] = slipOf(form), v = form.querySelector('input').value;
    if (!Number.isFinite(U.parse(v))) return;
    const ok = U.check(p.more, v), again = !ok && SLIPS.matchSlip(p.more, v);
    box.innerHTML = `<div class="q">${esc(p.more.text)}</div><p><b class="${ok ? 'good' : 'bad'}">${ok ? 'Correct: slip fixed' : again ? 'Same slip again' : 'Not quite'}</b>${ok ? '' : ` · answer: <b>${esc(U.fmt(p.more.ans, p.more.kind, true))}</b>`}</p><ol class="steps">${p.more.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>`;
    const next = $('[data-act=next]'); if (next) next.focus();
  }

  const weighted = ids => () => {
    const w = ids.map(id => { const a = acc(id); return a === null ? 2.5 : 1 + 3 * (1 - a); });
    let x = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < ids.length; i++) { x -= w[i]; if (x <= 0) return ids[i]; }
    return ids[ids.length - 1];
  };
  const startPractice = i => run({ title: uOf(i).name + ' practice', mode: 'practice', feedback: 'hints', max: 10, pickSkill: weighted(skillsOf(uOf(i).id)), restart: () => startPractice(i) });
  const startDrill = id => run({ title: SK[id].name, mode: 'practice', feedback: 'hints', max: 10, pickSkill: () => id, restart: () => startDrill(id) });
  const startBoss = i => { const ids = skillsOf(uOf(i).id); const qs = U.shuffle(Array.from({ length: 10 }, (_, k) => make(ids[k % ids.length]))); run({ title: uOf(i).name + ' boss', mode: 'boss', unit: i, qs, limit: 600, feedback: null }); };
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
<p class="muted">Practice for the format described in a real SIG invite (23 minutes, 10 sections, probability, logic and problem solving). One question is economics and markets, because the test is labelled Equity/Macro. It isn't the real test. Get pen and paper ready.</p>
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

  // ------------------------------------------------------------ SIG mock OA
  const SIG = window.SIGMOCK;
  const SIG_SEC = 23 * 60;
  let SM = null;
  function sigIntro() {
    stopTimer(); SM = null;
    const last = S.sig[S.sig.length - 1], open = sigSaved();
    if (open) {
      const left = Math.ceil((open.t0 + SIG_SEC * 1000 - Date.now()) / 1000);
      app.innerHTML = `${back()}<div class="card"><h2>SIG mock (23 min)</h2>
<p>You have a mock open with <b>${open.answers.filter(x => x !== null).length} of 10</b> answered. ${left > 0 ? `The clock kept running: <b>${clock(left)}</b> left.` : 'Its time has run out.'}</p>
<div class="actions"><button class="btn hot" data-act="sigresume">${left > 0 ? 'Carry on' : 'See the result'}</button><button class="btn" data-act="sigdrop">Throw it away</button></div></div>`;
      return;
    }
    app.innerHTML = `${back()}<div class="card"><h2>SIG mock (23 min)</h2>
<p>One question from each of <b>10 sections</b>, in random order, on one continuous <b>23-minute</b> clock. There is no pause control. Skip questions and return to them using the number grid; unanswered questions count as incorrect. The mock submits automatically when time expires.</p>
<p>Give exact answers. Fractions like 5/9 are fine, but a rounded decimal is marked wrong.</p>
<p>Bring pen, paper and a calculator. This is original practice material based on the public description of the assessment, not an official or copied test.</p>
${last ? `<p class="muted">Last result: ${last.score}/10 · ${clock(last.time)} used.</p>` : ''}
<button class="btn hot" data-act="sigstart">Start the clock</button></div>`;
  }
  function sigStart() {
    const now = Date.now();
    SM = { qs: SIG.run(), answers: Array(10).fill(null), spent: Array(10).fill(0), i: 0, t0: now, at: now };
    sigShow();
    startTimer(SIG_SEC, sigEnd);
  }
  // The open mock is kept on the device, so a reload or a trip to the calculator app doesn't lose it. The clock keeps running.
  const SIG_KEY = 'edge-trainer-sig-open';
  function sigKeep() {
    try { localStorage.setItem(SIG_KEY, JSON.stringify(Object.assign({}, SM, { qs: SM.qs.map(q => Object.assign({}, q, { pair: q.pair ? q.pair.id : undefined })) }))); } catch (e) { /* storage full or blocked: carry on without it */ }
  }
  function sigForget() { try { localStorage.removeItem(SIG_KEY); } catch (e) { /* nothing kept */ } }
  function sigSaved() {
    try {
      const m = JSON.parse(localStorage.getItem(SIG_KEY));
      if (!m || !Array.isArray(m.qs) || m.qs.length !== 10 || !Array.isArray(m.answers) || !Array.isArray(m.spent) || !Number.isFinite(m.t0) || !Number.isFinite(m.at) || !m.qs[m.i]) return null;
      m.qs.forEach(q => { if (q.pair) q.pair = SLIPS.PAIRS.find(p => p.id === q.pair); });
      return m;
    } catch (e) { return null; }
  }
  function sigResume() {
    SM = sigSaved();
    if (!SM) return sigIntro();
    SM.confirm = false;
    const left = (SM.t0 + SIG_SEC * 1000 - Date.now()) / 1000;
    if (left <= 0) return sigEnd();
    sigShow();
    startTimer(left, sigEnd);
  }
  // Adds the time since the last screen to the question that was showing.
  function sigClock() {
    const now = Math.min(Date.now(), SM.t0 + SIG_SEC * 1000);
    SM.spent[SM.i] += Math.max(0, now - SM.at); SM.at = now;
  }
  function sigShow() {
    const blanks = SM.answers.flatMap((x, j) => x === null ? [j] : []);
    sigKeep();
    const q = SM.qs[SM.i], selected = SM.answers[SM.i];
    app.innerHTML = `<div class="qbar"><span>Section: ${esc(q.sectionName)}</span><span>Question ${SM.i + 1}/${SM.qs.length}</span><span id="timer" class="timer">${clock(Math.max(0, Math.ceil((SM.t0 + SIG_SEC * 1000 - Date.now()) / 1000)))}</span></div>
<div class="grid">${SM.qs.map((x, j) => `<button class="g ${SM.answers[j] !== null ? 'done' : ''} ${j === SM.i ? 'here' : ''}" data-sigq="${j}" aria-label="Question ${j + 1}${SM.answers[j] !== null ? ', answered' : ', unanswered'}">${j + 1}</button>`).join('')}</div>
<div class="card"><div class="q">${esc(q.text)}</div>
${q.choices ? `<div class="opts">${q.choices.map((o, j) => `<button class="opt ${selected === o ? 'chosen' : ''}" data-sigchoice="${j}"><kbd>${j + 1}</kbd>${esc(o)}</button>`).join('')}</div>`
      : `<form id="siganswer" autocomplete="off"><input id="sigans" inputmode="text" placeholder="e.g. 3/8 or 12.5" value="${esc(selected == null ? '' : selected)}"><button class="btn">${SM.i === SM.qs.length - 1 ? 'Save' : 'Save, next'}</button></form>`}
<div class="row"><button class="btn" data-act="sigprev" ${SM.i === 0 ? 'disabled' : ''}>← Prev</button><button class="btn" data-act="sigskip">Skip</button><button class="btn" data-act="signext">${SM.i === SM.qs.length - 1 ? 'Finish mock' : 'Next →'}</button></div>
${SM.confirm ? `<div class="fb" id="sigblanks"><p><b>${blanks.length} not answered:</b> question${blanks.length === 1 ? '' : 's'} ${blanks.map(j => j + 1).join(', ')}. You still have time.</p><div class="actions"><button class="btn hot" data-sigq="${blanks[0]}">Go to question ${blanks[0] + 1}</button><button class="btn" data-act="sigfinish">Finish anyway</button></div></div>` : ''}</div>`;
    const input = $('#sigans');
    if (input && !SM.confirm && window.matchMedia && window.matchMedia('(hover: hover)').matches) input.focus();
  }
  function sigMove(i) {
    const input = $('#sigans');
    if (input) SM.answers[SM.i] = input.value.trim() ? input.value.trim() : null;
    sigClock(); SM.confirm = false;
    SM.i = Math.max(0, Math.min(SM.qs.length - 1, i));
    sigShow();
  }
  function sigSkip() {
    SM.answers[SM.i] = null;
    const input = $('#sigans');
    if (input) input.value = '';
    if (SM.i < SM.qs.length - 1) sigMove(SM.i + 1);
    else { SM.confirm = false; sigShow(); }
  }
  function sigSaveAnswer() {
    if (!SM) return;
    sigMove(SM.i + 1);
  }
  // Finish asks first if anything is blank, so a stray tap can't end the mock.
  function sigFinish() {
    const input = $('#sigans');
    if (input) SM.answers[SM.i] = input.value.trim() ? input.value.trim() : null;
    if (!SM.answers.includes(null)) return sigEnd();
    SM.confirm = true; sigShow();
  }
  function sigSectionStats() {
    return SIG.SECTIONS.map(section => {
      const outcomes = S.sig.flatMap(mock => mock.sections || []).filter(result => result.id === section.id);
      return { id: section.id, name: section.name, correct: outcomes.filter(result => result.correct).length, total: outcomes.length };
    });
  }
  function sigEnd() {
    stopTimer();
    if (!SM || SM.finished) return;
    SM.finished = true; sigClock(); sigForget();
    const input = $('#sigans');
    if (input) SM.answers[SM.i] = input.value.trim() ? input.value.trim() : null;
    const outcomes = SM.qs.map((q, i) => ({ q, given: SM.answers[i], ok: SIG.check(q, SM.answers[i]) }));
    const score = outcomes.filter(result => result.ok).length;
    const time = Math.min(SIG_SEC, Math.max(0, Math.round((Date.now() - SM.t0) / 1000)));
    const sections = outcomes.map(result => ({ id: result.q.section, correct: result.ok, answered: result.given !== null }));
    S.sig.push({ d: U.today(), score, time, sections });
    S.xp += score * 5; touchStreak(); save();
    const history = sigSectionStats(), observed = history.filter(section => section.total), weakest = (observed.length ? observed : history).slice().sort((a, b) => a.correct / (a.total || 1) - b.correct / (b.total || 1))[0];
    app.innerHTML = `${back()}<div class="card result"><h2>${score}/10</h2><p>${clock(time)} used · ${outcomes.filter(result => result.given === null).length} unanswered</p>
<table class="sec"><thead><tr><th>Section</th><th>This mock</th><th>All mocks</th></tr></thead><tbody>${SIG.SECTIONS.map(section => {
      const current = outcomes.find(result => result.q.section === section.id);
      const past = history.find(result => result.id === section.id);
      return `<tr><td>${esc(section.name)}</td><td>${current ? `${current.ok ? '1/1' : '0/1'} · ${clock(Math.round(SM.spent[outcomes.indexOf(current)] / 1000))}` : '—'}</td><td>${past.total ? `${past.correct}/${past.total} (${Math.round(100 * past.correct / past.total)}%)` : '—'}</td></tr>`;
    }).join('')}</tbody></table>
<p class="muted">The time is how long each question was on screen. 23 minutes for ten questions is about 2:18 each.</p>
<p>Weakest section across all mocks: <b>${esc(weakest.name)}</b> (${Math.round(100 * weakest.correct / weakest.total)}%).</p>
<div class="actions"><button class="btn hot" data-act="sigagain">Another SIG mock</button><button class="btn" data-go="home">Home</button></div></div>
${outcomes.filter(result => !result.ok).map(result => {
      const answer = SIG.show(result.q);
      return `<details class="miss"><summary>${esc(result.q.sectionName)} · ${esc(result.q.text)}</summary>
<p>Your answer: <b>${esc(result.given == null ? 'Skipped' : result.given)}</b> · Correct answer: <b>${esc(answer)}</b></p>
${SIG.note(result.q, result.given) ? `<p><b>${esc(SIG.note(result.q, result.given))}</b></p>` : ''}<p>${esc(result.q.solution)}</p>${slipBox(result.q.pair, result.given)}</details>`;
    }).join('')}`;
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
    const sp = S.speed.map(s => s.score), r = rank(), sigStats = sigSectionStats();
    app.innerHTML = `${back()}<h2>Stats</h2>
<div class="stats"><div><b>${att}</b><span>questions answered</span></div><div><b>${att ? pct(cor / att) : '—'}</b><span>overall accuracy</span></div>
<div><b>${UNITS.concat(UNI).filter(u => S.passed[u.id]).length}/${UNITS.length + UNI.length}</b><span>bosses beaten</span></div><div><b>${S.xp}</b><span>XP · ${esc(r.name)}</span></div></div>
<h3>Weakest skills</h3>${weak.length ? `<div class="skills">${weak.map(id => `<button class="chip" data-go="drill:${id}">${esc(SK[id].name)}<small>${pct(acc(id))}</small></button>`).join('')}</div><p class="muted">Last 10 attempts. Tap one to drill it.</p>` : '<p class="muted">Answer at least 3 questions of a skill to see it here.</p>'}
<h3>80 in 8</h3>${sp.length ? `${spark(sp)}<p class="muted">Best ${Math.max(...sp)} · last ${sp[sp.length - 1]} · ${sp.length} runs. Aim for 40+, then 60+.</p>` : '<p class="muted">No runs yet.</p>'}
<h3>Mock OAs</h3>${S.sims.length ? `<table class="sec">${S.sims.slice(-8).reverse().map(m => { const lo = m.per ? m.per.indexOf(Math.min(...m.per)) : -1; return `<tr><td>${niceDate(m.d)}</td><td><b>${m.score}/${m.of}</b></td><td class="muted">${lo >= 0 ? 'weakest: ' + esc(SECTIONS[lo][0]) : ''}</td></tr>`; }).join('')}</table>` : '<p class="muted">No mock OAs yet.</p>'}
<h3>SIG mocks</h3>${S.sig.length ? `<table class="sec">${S.sig.slice(-8).reverse().map(m => { const low = (m.sections || []).find(x => !x.correct), section = low && SIG.SECTIONS.find(x => x.id === low.id); return `<tr><td>${niceDate(m.d)}</td><td><b>${m.score}/10</b></td><td class="muted">${clock(m.time)} · ${section ? 'weakest: ' + esc(section.name) : ''}</td></tr>`; }).join('')}</table><p class="muted">${sigStats.map(x => `${esc(x.name)} ${x.correct}/${x.total}`).join(' · ')}</p>` : '<p class="muted">No SIG mocks yet.</p>'}
<h3>Market game</h3>${S.mm.length ? `<table class="sec">${S.mm.slice(-8).reverse().map(m => `<tr><td>${niceDate(m.d)}</td><td><b>${m.pnl >= 0 ? '+' : ''}${m.pnl}</b></td><td class="muted">quote error ${m.err}</td></tr>`).join('')}</table>` : '<p class="muted">No games yet.</p>'}
<h3>Optiver drills</h3>${S.ob.length || S.iv.length || S.nl.length || S.bo.length || S.lk.length ? `<table class="sec">${S.ob.slice(-4).reverse().map(r => `<tr><td>${niceDate(r.d)}</td><td><b>Orderbooks ${r.score}/20</b></td><td class="muted">${r.wrong} wrong submits</td></tr>`).join('')}${S.iv.slice(-4).reverse().map(r => `<tr><td>${niceDate(r.d)}</td><td><b>Intervals ${r.score}%</b></td><td class="muted">${r.miss} missed</td></tr>`).join('')}${S.nl.slice(-4).reverse().map(r => `<tr><td>${niceDate(r.d)}</td>${r.net === undefined ? `<td><b>NumberLogic ${r.score}/20</b></td><td class="muted">${r.misses} missed</td>` : `<td><b>NumberLogic ${r.net}/26</b></td><td class="muted">${r.right} right · ${r.wrong} wrong · ${r.skipped} skipped</td>`}</tr>`).join('')}${S.bo.slice(-4).reverse().map(r => `<tr><td>${niceDate(r.d)}</td><td><b>Beat the Odds ${r.score} points</b></td><td class="muted">+${r.correct} · −${r.wrong} · ${r.skipped || 0} skipped · ${r.timeout || 0} timed out</td></tr>`).join('')}${S.lk.slice(-4).reverse().map(r => `<tr><td>${niceDate(r.d)}</td><td><b>Likelihood list ${r.score}/${r.of}</b></td><td class="muted">${r.skipped} skipped</td></tr>`).join('')}</table>` : '<p class="muted">No Optiver drill runs yet.</p>'}
<h3>By unit</h3>${UNITS.concat(UNI).map(u => `<details class="miss"><summary><b>${esc(u.name)}</b> <small>${S.passed[u.id] ? `boss ${S.passed[u.id]}/10 · ` : ''}mastery ${Math.round(mastery(u.id) * 100)}%</small></summary>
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

  // ------------------------------------------------------------ Optiver: Orderbooks
  const OPT = window.OPT;
  let O = null;
  const OB_N = 20, OB_SEC = 8 * 60, OB_PEN = 5;
  const goodsHtml = c => c.map((q, k) => q ? `<span class="gd">${q}${OPT.GOODS[k]}</span>` : '').join('');
  function obIntro() {
    stopTimer(); O = null;
    const best = S.ob.length ? Math.max(...S.ob.map(r => r.score)) : null;
    app.innerHTML = `${back()}<div class="card"><h2>Orderbooks (Optiver)</h2>
<p>Each board has cards. A card holds one good or a bundle, with a <b>Buy for</b> price (you pay that to buy it) and a <b>Sell for</b> price (you get that for selling it to the card).</p>
<p><b>Your job:</b> pick quantities so that every good nets to zero (everything you sell, you also bought) and you finish in profit. <b>Any</b> profitable arbitrage scores; it doesn't have to be the biggest.</p>
<ul><li><b>Straight cross:</b> the same goods sell on one card for more than they cost on another.</li>
<li><b>Bundle vs parts:</b> a bundle is cheaper (or richer) than its parts bought or sold one by one.</li>
<li><b>Ratios:</b> the same good in different lot sizes. Compare price per unit, then match the quantities.</li></ul>
<p class="muted">Real test, as candidates report it: 20 boards in 8 minutes, a wrong submit costs 5 seconds, and you can skip.${best !== null ? ` Your best: ${best}/${OB_N}.` : ''}</p>
<button class="mode main lesbtn" data-go="lesson:ob"><b>${lesDone('ob') ? 'Lesson done ✓ · read it again' : 'Learn it first: 6 short pages'}</b><span>The three patterns and a routine, each with a question · about 8 minutes</span></button>
<div class="actions"><button class="btn hot" data-act="obgo">Timed run: 20 boards, 8 min</button><button class="btn" data-act="obprac">Practice (untimed, with answers)</button></div></div>`;
  }
  function obStart(timed) {
    O = { timed, i: 0, solved: 0, wrong: 0, skipped: 0, b: OPT.board(timed ? 1 : OPT_level()), q: [], msg: '', end: Date.now() + OB_SEC * 1000 };
    O.q = O.b.cards.map(() => 0);
    if (timed) { stopTimer(); tick = setInterval(obTick, 250); }
    obShow();
  }
  function OPT_level() { return U.ri(1, 4); }
  const obLevel = i => i < 6 ? 1 : i < 12 ? 2 : i < 16 ? 3 : 4;
  function obTick() {
    const left = Math.ceil((O.end - Date.now()) / 1000), el = $('#timer');
    if (el) { el.textContent = clock(left); el.classList.toggle('low', left <= 60); }
    if (left <= 0) { stopTimer(); obEnd(); }
  }
  function obNext() {
    O.i++;
    if (O.timed && O.i >= OB_N) return obEnd();
    O.b = OPT.board(O.timed ? obLevel(O.i) : OPT_level()); O.q = O.b.cards.map(() => 0); O.msg = ''; obShow();
  }
  function obShow() {
    const b = O.b, r = OPT.check(b, O.q);
    app.innerHTML = `<div class="qbar"><button class="back" data-act="obquit">✕</button><span>${O.timed ? `Board ${O.i + 1}/${OB_N} · solved ${O.solved}` : `Practice · solved ${O.solved}`}</span>${O.timed ? '<span id="timer" class="timer"></span>' : '<span></span>'}</div>
<div class="obcards">${b.cards.map((c, i) => { const n = O.q[i]; return `<div class="obc ${n > 0 ? 'buy' : n < 0 ? 'sell' : ''}"><div class="obg">${goodsHtml(c.c)}</div>
<div class="obp"><span>Buy for <b>${c.buy}</b></span><span>Sell for <b>${c.sell}</b></span></div>
<div class="obq"><button class="btn sm" data-act="obm" data-i="${i}">−</button><span>${n > 0 ? 'buy ' + n : n < 0 ? 'sell ' + -n : '—'}</span><button class="btn sm" data-act="obp" data-i="${i}">+</button></div></div>`; }).join('')}</div>
<p class="center muted">Net: ${OPT.GOODS.map((gd, k) => `${gd} ${r.net[k] > 0 ? '+' : ''}${r.net[k]}`).join(' · ')}</p>
${O.msg ? `<div class="fb ${O.msgOk ? 'good' : 'bad'}">${O.msg}</div>` : ''}
<div class="actions"><button class="btn hot" data-act="obsub">Submit</button><button class="btn" data-act="obreset">Reset</button><button class="btn" data-act="obskip">${O.timed ? 'Skip' : 'Show answer'}</button></div>`;
    if (O.timed) obTick();
  }
  function obSubmit() {
    const r = OPT.check(O.b, O.q);
    if (r.ok) {
      O.solved++; touchStreak();
      if (O.timed) return obNext();
      O.msgOk = true; O.msg = `${esc(r.msg)} <p class="muted">${esc(O.b.why)}</p><button class="btn hot" data-act="obnext">Next board</button>`;
      O.locked = true; return obShow();
    }
    O.wrong++; O.msgOk = false; O.msg = esc(r.msg) + (O.timed ? ` (−${OB_PEN}s)` : '');
    if (O.timed) O.end -= OB_PEN * 1000;
    obShow();
  }
  function obSkip() {
    if (O.timed) { O.skipped++; return obNext(); }
    O.q = O.b.sol.slice(); O.msgOk = false; O.msg = `Answer: ${esc(O.b.why)} <button class="btn hot" data-act="obnext">Next board</button>`; obShow();
  }
  function obEnd() {
    stopTimer();
    S.ob.push({ d: U.today(), score: O.solved, wrong: O.wrong }); S.xp += O.solved * 5; touchStreak(); save();
    app.innerHTML = `${back()}<div class="card result"><h2>${O.solved}/${OB_N} boards</h2><p>${O.wrong} wrong submits (−${O.wrong * OB_PEN}s) · ${O.skipped} skipped</p>
<p class="muted">Rule of thumb: scan for a straight cross first (same goods, Sell for on one card above Buy for on another), then bundles, then lot sizes. Skip anything that takes over 30 seconds.</p>
<div class="actions"><button class="btn hot" data-act="obgo">Another run</button><button class="btn" data-act="obprac">Practice</button></div></div>`;
  }

  // ------------------------------------------------------------ Optiver: Intervals
  let I = null;
  const IV_N = 18, IV_SEC = 45;
  function ivIntro() {
    stopTimer(); I = null;
    const best = S.iv.length ? Math.max(...S.iv.map(r => r.score)) : null;
    app.innerHTML = `${back()}<div class="card"><h2>Intervals (Optiver)</h2>
<p>Each question asks for a number you can't compute exactly in time. Give a <b>lower</b> and an <b>upper</b> bound.</p>
<p><b>Scoring:</b> if the true answer is inside your range, you score <b>lower ÷ upper</b>; if it's outside, 0. So [40, 50] around 42 scores 80%, [30, 60] scores 50%, and [43, 50] scores 0.</p>
<ul><li>Missing scores nothing, so don't go razor-thin unless you're sure.</li><li>Get a quick point estimate first, then set the width by how sure you are.</li><li>A lower bound of 0 always scores 0.</li></ul>
<p class="muted">Real test, as candidates report it: 18 questions, 45–60 seconds each (reports differ; this uses 45).${best !== null ? ` Your best average: ${best}%.` : ''}</p>
<button class="mode main lesbtn" data-go="lesson:iv"><b>${lesDone('iv') ? 'Lesson done ✓ · read it again' : 'Learn it first: 6 short pages'}</b><span>Scoring, how wide to go, and the three question types · about 8 minutes</span></button>
<div class="actions"><button class="btn hot" data-act="ivgo">Timed run: 18 × 45 s</button><button class="btn" data-act="ivprac">Practice (untimed, feedback each time)</button></div></div>`;
  }
  function ivStart(timed) { I = { timed, qs: timed ? OPT.ivRun(IV_N) : [OPT.ivMake()], i: 0, res: [] }; ivShow(); }
  function ivShow() {
    const q = I.qs[I.i];
    app.innerHTML = `<div class="qbar"><button class="back" data-act="ivquit">✕</button><span>${I.timed ? `Question ${I.i + 1}/${IV_N}` : `Practice · ${I.res.length} done`}</span>${I.timed ? '<span id="timer" class="timer"></span>' : '<span></span>'}</div>
<div class="card"><p class="q">${esc(q.text)}</p>${q.vis || ''}
<form id="ivf" autocomplete="off" class="quote"><label>Lower<input id="ivlo" inputmode="decimal"></label><label>Upper<input id="ivhi" inputmode="decimal"></label><button class="btn hot">Submit</button></form>
<div id="iverr" class="bad"></div><div class="row"><button class="link" data-act="ivskip">Skip</button></div><div id="ivfb"></div></div>`;
    $('#ivlo').focus();
    if (I.timed) startTimer(IV_SEC, () => ivSubmit(true));
  }
  function ivSubmit(timeout) {
    if (I.done) return;
    const q = I.qs[I.i], lo = parseFloat(($('#ivlo') || {}).value), hi = parseFloat(($('#ivhi') || {}).value);
    if (!timeout && Number.isFinite(lo) && Number.isFinite(hi) && lo > hi) { $('#iverr').textContent = 'Lower has to be at or below upper.'; return; }
    const sc = OPT.ivScore(lo, hi, q.truth);
    I.res.push({ q, lo, hi, sc });
    if (I.timed) { stopTimer(); I.i++; return I.i >= IV_N ? ivEnd() : ivShow(); }
    I.done = true; touchStreak(); save();
    $('#ivfb').innerHTML = `<div class="fb ${sc > 0 ? 'good' : 'bad'}"><p>True answer <b>${q.truth}</b> · your range ${Number.isFinite(lo) ? lo : '—'} to ${Number.isFinite(hi) ? hi : '—'} · score <b>${Math.round(sc * 100)}%</b></p><p class="muted">${esc(q.why)}</p><button class="btn hot" data-act="ivnext">Next</button></div>`;
  }
  function ivEnd() {
    stopTimer();
    const avg = Math.round(100 * I.res.reduce((a, r) => a + r.sc, 0) / I.res.length), miss = I.res.filter(r => r.sc === 0).length;
    S.iv.push({ d: U.today(), score: avg, miss }); S.xp += Math.round(avg / 2); touchStreak(); save();
    app.innerHTML = `${back()}<div class="card result"><h2>Average ${avg}%</h2><p>${miss} of ${I.res.length} missed or skipped (scored 0).</p>
<p class="muted">${miss > 5 ? 'Too many misses: widen your ranges. A sure 60% beats a risky 0.' : avg < 50 ? 'You are mostly inside, so tighten your ranges around a better point estimate.' : 'Good balance. Work on sharper point estimates to tighten further.'}</p>
<div class="actions"><button class="btn hot" data-act="ivgo">Another run</button><button class="btn" data-act="ivprac">Practice</button></div></div>
${I.res.map((r, j) => `<details class="miss"><summary>${j + 1}. ${Math.round(r.sc * 100)}% · ${esc(r.q.text.slice(0, 70))}${r.q.text.length > 70 ? '…' : ''}</summary><p>True <b>${r.q.truth}</b> · you said ${Number.isFinite(r.lo) ? r.lo : '—'} to ${Number.isFinite(r.hi) ? r.hi : '—'}</p><p class="muted">${esc(r.q.why)}</p></details>`).join('')}`;
  }

  // ------------------------------------------------------------ Optiver: NumberLogic
  let N = null;
  const NL_N = 26, NL_SEC = 25 * 60;
  function nlIntro() {
    stopTimer(); N = null;
    app.innerHTML = `${back()}<div class="card"><h2>NumberLogic (Optiver)</h2>
<p>Choose the next number in each sequence. This timed test has <b>26 questions on one 25-minute clock</b>, five choices per question, and Back and Skip controls so you can return to questions before submitting.</p>
<p><b>Scoring:</b> +1 correct, −1 wrong, 0 skipped. An unanswered question is skipped when you submit.</p>
<p class="muted">Candidate-reported December 2026 format; not confirmed by Optiver.</p>
<button class="mode main lesbtn" data-go="lesson:nl"><b>${lesDone('nl') ? 'Lesson done ✓ · read it again' : 'Learn it first: 7 short pages'}</b><span>The gap trick, zigzags and a five-step routine · about 9 minutes</span></button>
<div class="actions"><button class="btn hot" data-act="nlgo">Start: 26 questions, 25 min</button></div></div>`;
  }
  function nlStart() {
    N = { qs: OPT.numberLogicRun(NL_N), i: 0, answers: Array(NL_N).fill(null) };
    nlShow(); startTimer(NL_SEC, nlEnd);
  }
  function nlShow() {
    const q = N.qs[N.i], selected = N.answers[N.i];
    app.innerHTML = `<div class="qbar"><button class="back" data-act="nlquit">✕</button><span>Question ${N.i + 1}/${NL_N} · level ${q.difficulty}</span><span id="timer" class="timer"></span></div>
<div class="prog"><i style="width:${100 * N.answers.filter(x => x !== null).length / NL_N}%"></i></div>
<div class="card"><div class="q big nlseq">${q.terms.join(' · ')} · ?</div>
<div class="opts">${q.options.map((v, j) => `<button class="opt ${selected === j ? 'chosen' : ''}" data-nlpick="${j}"><kbd>${String.fromCharCode(65 + j)}</kbd>${v}</button>`).join('')}</div>
<div class="row"><button class="btn" data-act="nlback" ${N.i === 0 ? 'disabled' : ''}>← Back</button><button class="btn" data-act="nlskip">Skip →</button></div>
${N.i === NL_N - 1 ? '<div class="actions"><button class="btn hot" data-act="nlsave">Save and Submit</button></div>' : ''}</div>`;
  }
  function nlMove(direction) {
    N.i = Math.max(0, Math.min(NL_N - 1, N.i + direction));
    nlShow();
  }
  function nlEnd() {
    if (!N || N.done) return;
    N.done = true;
    stopTimer();
    const { net, right, wrong, skipped } = OPT.numberLogicScore(N.qs, N.answers);
    const misses = N.qs.map((q, i) => ({ q, answer: N.answers[i] })).filter(r => r.answer !== r.q.correct);
    S.nl.push({ d: U.today(), net, right, wrong, skipped }); touchStreak(); save();
    app.innerHTML = `${back()}<div class="card result"><h2>Net score: ${net}</h2><p>${right} right · ${wrong} wrong · ${skipped} skipped</p>
<div class="actions"><button class="btn hot" data-act="nlgo">Another run</button><button class="btn" data-go="home">Home</button></div></div>
${misses.length ? `<h3>Review wrong and skipped questions</h3>${misses.map((r, i) => `<div class="miss"><b>${i + 1}. ${r.q.terms.join(' · ')} · ?</b><p>Answer: <b>${r.q.answer}</b>${r.answer === null ? ' · skipped' : ` · your answer: ${r.q.options[r.answer]}`}</p><p class="muted">Rule: ${esc(r.q.rule)}</p></div>`).join('')}` : '<p class="good">Perfect run — no misses to review.</p>'}`;
  }

  // ------------------------------------------------------------ Optiver: Beat the Odds
  let B = null;
  const BO_N = 15, BO_SEC = 90;
  function boIntro() {
    stopTimer(); B = null;
    const best = S.bo.length ? Math.max(...S.bo.map(r => r.score)) : null;
    app.innerHTML = `${back()}<div class="card"><h2>Beat the Odds</h2>
<p>15 probability or expected-value questions, each with <b>90 seconds</b> and five round-valued options. Choose the closest answer; you cannot return to a question after submitting or skipping it.</p>
<p><b>Scoring:</b> +1 correct, −1 wrong, 0 skipped or timed out. Selecting an option is not a submission: use <b>Submit</b> before time runs out.</p>
<p class="muted">Reported as the December 2026 candidate format (simplytk, TraderMaths, QuantVault); <b>not confirmed by Optiver</b>.${best !== null ? ` Your best: ${best} points.` : ''}</p>
<button class="mode main lesbtn" data-go="lesson:bo"><b>${lesDone('bo') ? 'Lesson done ✓ · read it again' : 'Learn it first: 7 short pages'}</b><span>When to skip, the midpoint trick and the four question types · about 9 minutes</span></button>
<div class="actions"><button class="btn hot" data-act="bogo">Start: 15 questions</button></div></div>`;
  }
  function boStart() { B = { qs: OPT.boRun(BO_N), i: 0, res: [], selected: null }; boShow(); }
  const boAnswerText = (q, x) => q.kind === 'money' ? U.money(x) : U.dec(x, 2);
  function boShow() {
    B.selected = null; B.done = false;
    const item = B.qs[B.i], q = item.q;
    app.innerHTML = `<div class="qbar"><button class="back" data-act="boquit">✕</button><span>Question ${B.i + 1}/${BO_N}</span><span id="timer" class="timer"></span></div>
<div class="bo-clock"><i id="clockbar"></i></div><div class="prog"><i style="width:${100 * B.i / BO_N}%"></i></div><div class="card">
<p class="q">${esc(q.text)}</p><div class="opts">${item.options.map((x, j) => `<button class="opt bo-option" data-bo-choice="${j}" aria-pressed="false"><kbd>${j + 1}</kbd>${esc(boAnswerText(q, x))}</button>`).join('')}</div>
<div id="boerror" class="bad"></div><div class="actions"><button class="btn hot" data-act="boSubmit" disabled>Submit</button><button class="btn" data-act="boSkip">Skip</button></div></div>`;
    startTimer(BO_SEC, () => boAnswer(null, 'timeout'));
  }
  function boSelect(choice) {
    B.selected = choice;
    document.querySelectorAll('[data-bo-choice]').forEach((el, i) => {
      el.classList.toggle('chosen', i === choice);
      el.setAttribute('aria-pressed', String(i === choice));
    });
    $('[data-act=boSubmit]').disabled = false;
  }
  function boAnswer(choice, status) {
    if (!B || B.done) return;
    B.done = true; stopTimer();
    const item = B.qs[B.i], q = item.q;
    const points = status === 'submit' ? (choice === item.answer ? 1 : -1) : 0;
    B.res.push({ item, choice, status, points });
    B.i++;
    if (B.i >= B.qs.length) return boEnd();
    boShow();
  }
  function boSubmit() {
    if (B.selected === null) { $('#boerror').textContent = 'Choose an answer or skip.'; return; }
    boAnswer(B.selected, 'submit');
  }
  function boEnd() {
    if (!B || B.finished) return;
    stopTimer(); B.finished = true;
    const correct = B.res.filter(r => r.points === 1).length, wrong = B.res.filter(r => r.points === -1).length;
    const skipped = B.res.filter(r => r.status === 'skip').length, timeout = B.res.filter(r => r.status === 'timeout').length;
    const score = B.res.reduce((s, r) => s + r.points, 0);
    S.bo.push({ d: U.today(), score, correct, wrong, skipped, timeout, answered: B.res.length });
    S.xp += Math.max(0, score) * 5; touchStreak(); save();
    app.innerHTML = `${back()}<div class="card result"><h2>${score} points</h2><p>${correct} correct − ${wrong} wrong · ${B.res.length}/${BO_N} answered</p>
<p>${skipped} skipped · ${timeout} timed out · score = correct − wrong.</p>
<div class="actions"><button class="btn hot" data-act="bogo">Another run</button><button class="btn" data-go="bo">Drill intro</button></div></div>
${B.res.map((r, j) => {
      const { item } = r, q = item.q, trueValue = U.val(q.ans);
      const distances = item.options.map(x => Math.abs(x - trueValue)).sort((a, b) => a - b);
      const selected = r.choice === null ? r.status === 'timeout' ? 'Timed out' : 'Skipped' : boAnswerText(q, item.options[r.choice]);
      return `<details class="miss"><summary>${j + 1}. ${r.points > 0 ? '+1 correct' : r.points < 0 ? '−1 wrong' : '0 · ' + (r.status === 'timeout' ? 'timed out' : 'skipped')}</summary>
<p><b>${esc(q.text)}</b></p><p>Your answer: ${esc(selected)} · true answer: <b>${esc(U.fmt(q.ans, q.kind, true))}</b></p>
<p>The closest option was <b>${esc(boAnswerText(q, item.options[item.answer]))}</b>, ${U.dec(distances[0], 4)} away; the next closest was ${U.dec(distances[1], 4)} away.</p>
<ol class="steps">${q.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></details>`;
    }).join('')}`;
  }

  // ------------------------------------------------------------ Optiver: Likelihood list
  let L = null;
  const LIK_N = 15, LIK_SEC = 90;
  function likelihoodIntro() {
    stopTimer(); L = null;
    const best = S.lk.length ? Math.max(...S.lk.map(r => r.score / r.of * 100)) : null;
    app.innerHTML = `${back()}<div class="card"><h2>Likelihood list (Optiver)</h2>
<p>Each question gives a scenario and three possible outcomes. Tap them in order from <b>most</b> to <b>least likely</b>.</p>
<p><b>Scoring:</b> one point for the exact order only. There are no deductions for a wrong or skipped question.</p>
<p class="muted">Candidates report about 15 questions with 90 seconds each. Optiver has not confirmed this format.${best !== null ? ` Your best score: ${Math.round(best)}%.` : ''}</p>
<button class="mode main lesbtn" data-go="lesson:lik"><b>${lesDone('lik') ? 'Lesson done ✓ · read it again' : 'Learn it first: 7 short pages'}</b><span>How to rank without calculating · about 9 minutes</span></button>
<div class="actions"><button class="btn hot" data-act="likgo">Start run: 15 × 90 s</button></div></div>`;
  }
  function likelihoodStart() {
    L = { qs: OPT.likelihoodRun(LIK_N), i: 0, order: [], res: [] };
    likelihoodShow();
  }
  function likelihoodShow() {
    const q = L.qs[L.i];
    if (!L.deadline) L.deadline = Date.now() + LIK_SEC * 1000;
    app.innerHTML = `<div class="qbar"><button class="back" data-act="likquit">✕</button><span>Question ${L.i + 1}/${LIK_N} · score ${L.res.filter(r => r.ok).length}</span><span id="timer" class="timer"></span></div>
<div class="card"><p class="q">${esc(q.text)}</p>${q.vis || ''}
<p class="muted">Tap the outcomes in your ranking order. Tap a chosen outcome again to remove it.</p>
<div class="opts">${q.outcomes.map((o, i) => { const rank = L.order.indexOf(i); return `<button class="opt ${rank >= 0 ? 'chosen' : ''}" data-likpick="${i}"><kbd>${rank >= 0 ? rank + 1 : '·'}</kbd>${esc(o.text)}</button>`; }).join('')}</div>
<p class="muted">${L.order.length}/3 ranked</p><div class="actions"><button class="btn hot" data-act="liksubmit" ${L.order.length === 3 ? '' : 'disabled'}>Submit</button><button class="btn" data-act="likskip">Skip</button></div></div>`;
    startTimer(Math.max(0, (L.deadline - Date.now()) / 1000), () => likelihoodSubmit(L.order.length !== 3));
  }
  function likelihoodPick(i) {
    if (!L) return;
    const at = L.order.indexOf(i);
    if (at >= 0) L.order.splice(at, 1);
    else if (L.order.length < 3) L.order.push(i);
    likelihoodShow();
  }
  function likelihoodSubmit(skip = false) {
    if (!L) return;
    if (!skip && L.order.length !== 3) return;
    stopTimer();
    const q = L.qs[L.i], order = skip ? [] : L.order.slice();
    const ok = order.length === 3 && order.every((v, j) => v === q.answer[j]);
    L.res.push({ q, order, ok, skip });
    L.i++;
    if (L.i >= L.qs.length) return likelihoodEnd();
    L.order = [];
    L.deadline = 0;
    likelihoodShow();
  }
  function likelihoodQuit() {
    stopTimer();
    if (L && L.res.length) likelihoodEnd();
    else likelihoodIntro();
  }
  function likelihoodEnd() {
    stopTimer();
    const score = L.res.filter(r => r.ok).length, skipped = L.res.filter(r => r.skip).length;
    S.lk.push({ d: U.today(), score, of: L.res.length, skipped });
    S.xp += score * 5; if (L.res.length) touchStreak(); save();
    app.innerHTML = `${back()}<div class="card result"><h2>${score}/${L.res.length} exact orders</h2><p>${skipped} skipped · no marks deducted for incorrect orders.</p>
<div class="actions"><button class="btn hot" data-act="likagain">Another run</button><button class="btn" data-go="stats">Stats</button></div></div>
${L.res.map((r, j) => {
      const correct = r.q.answer.map(i => r.q.outcomes[i]);
      const given = r.order.map(i => r.q.outcomes[i].text).join(' → ');
      return `<details class="miss"><summary>${j + 1}. ${r.ok ? 'Exact order ✓' : r.skip ? 'Skipped' : 'Not exact'} · ${esc(r.q.text.slice(0, 70))}${r.q.text.length > 70 ? '…' : ''}</summary>
<p>${esc(r.q.text)}</p>${r.q.vis || ''}<p>Correct order and probability:</p><ol>${correct.map(o => `<li>${esc(o.text)} — ${(o.p * 100).toFixed(2)}%</li>`).join('')}</ol>
<p class="muted">Your order: ${given ? esc(given) : '—'}</p></details>`;
    }).join('')}`;
  }

  // ------------------------------------------------------------ events
  function go(where) {
    if (!where) return;
    const [v, a] = where.split(':'), key = x => /^\d+$/.test(x) ? +x : x;
    ({ home, unit: () => unit(key(a)), lesson: () => lesson(key(a)), pic: () => lesson(...a.split('-').map(key)), practice: () => startPractice(key(a)), drill: () => startDrill(a), boss: () => startBoss(key(a)), daily: startDaily, speed: startSpeed, sim: startSim, sig: sigIntro, market: marketIntro, ob: obIntro, iv: ivIntro, nl: nlIntro, bo: boIntro, lik: likelihoodIntro, plan, stats }[v] || home)();
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('button,[data-go]'); if (!t) return;
    if (t.dataset.go !== undefined) return go(t.dataset.go);
    if (t.dataset.pick !== undefined) return answer(t.dataset.pick);
    if (t.dataset.lpick !== undefined) return lessonAnswer(t.dataset.lpick);
    if (t.dataset.likpick !== undefined) return likelihoodPick(+t.dataset.likpick);
    if (t.dataset.sigchoice !== undefined) { const q = SM.qs[SM.i]; SM.confirm = false; SM.answers[SM.i] = q.choices[+t.dataset.sigchoice]; return sigShow(); }
    if (t.dataset.sigq !== undefined) return sigMove(+t.dataset.sigq);
    if (t.dataset.sim !== undefined) { M.pick[M.i] = +t.dataset.sim; return simShow(); }
    if (t.dataset.nlpick !== undefined) { N.answers[N.i] = +t.dataset.nlpick; return nlShow(); }
    if (t.dataset.q !== undefined) { M.i = +t.dataset.q; return simShow(); }
    const act = t.dataset.act;
    if (act === 'next') advance();
    else if (act === 'slipmore') slipMore(t);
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
    else if (act === 'sigstart') sigStart();
    else if (act === 'sigprev') sigMove(SM.i - 1);
    else if (act === 'sigskip') sigSkip();
    else if (act === 'signext') { if (SM.i === SM.qs.length - 1) sigFinish(); else sigMove(SM.i + 1); }
    else if (act === 'sigfinish') sigEnd();
    else if (act === 'sigresume') sigResume();
    else if (act === 'sigdrop') { sigForget(); sigIntro(); }
    else if (act === 'sigagain') sigStart();
    else if (act === 'mmgo') marketStart();
    else if (act === 'mmnext') { G.R = MM.newRound(); G.last = ''; marketShow(); }
    else if (act === 'mmquit') { G = null; home(); }
    else if (act === 'mmfair') $('#mmhint').innerHTML = '<p class="steps hint">Add up the dice you can see, then add 3.5 for each die still hidden. With nothing shown that is 10.5. A market of fair − 1 / fair + 1 is a sensible start.</p>';
    else if (act === 'ptick') { const d = t.dataset.d; if (S.plan[d]) delete S.plan[d]; else { S.plan[d] = true; S.xp += 10; touchStreak(); } save(); plan(); }
    else if (act === 'obgo') obStart(true);
    else if (act === 'obprac') obStart(false);
    else if (act === 'obp' || act === 'obm') { if (O.locked) return; const i = +t.dataset.i; O.q[i] = Math.max(-9, Math.min(9, O.q[i] + (act === 'obp' ? 1 : -1))); O.msg = ''; obShow(); }
    else if (act === 'obsub') { if (!O.locked) obSubmit(); }
    else if (act === 'obreset') { if (!O.locked) { O.q = O.b.cards.map(() => 0); O.msg = ''; obShow(); } }
    else if (act === 'obskip') { if (!O.locked) { if (!O.timed) O.locked = true; obSkip(); } }
    else if (act === 'obnext') { O.locked = false; obNext(); }
    else if (act === 'obquit') { stopTimer(); O && O.timed && O.i > 0 ? obEnd() : obIntro(); }
    else if (act === 'ivgo') ivStart(true);
    else if (act === 'ivprac') ivStart(false);
    else if (act === 'ivskip') { if (I.timed || !I.done) ivSubmit(true); }
    else if (act === 'ivnext') { I.qs = [OPT.ivMake()]; I.i = 0; I.done = false; ivShow(); }
    else if (act === 'ivquit') { stopTimer(); I && I.timed && I.res.length ? ivEnd() : ivIntro(); }
    else if (act === 'nlgo') nlStart();
    else if (act === 'nlback') nlMove(-1);
    else if (act === 'nlskip') { N.answers[N.i] = null; nlMove(1); }
    else if (act === 'nlsave') nlEnd();
    else if (act === 'nlquit') nlIntro();
    else if (act === 'bogo') boStart();
    else if (act === 'boquit') { if (B && B.res.length) boEnd(); else boIntro(); }
    else if (act === 'boSubmit') boSubmit();
    else if (act === 'boSkip') boAnswer(null, 'skip');
    else if (t.dataset.boChoice !== undefined) boSelect(+t.dataset.boChoice);
    else if (act === 'likgo') likelihoodStart();
    else if (act === 'liksubmit') likelihoodSubmit();
    else if (act === 'likskip') likelihoodSubmit(true);
    else if (act === 'likquit') likelihoodQuit();
    else if (act === 'likagain') likelihoodStart();
    else if (act === 'backup') backup();
    else if (act === 'rconfirm') { S = PENDING; S.nl = S.nl || []; S.bo = S.bo || []; S.lk = S.lk || []; S.sig = S.sig || []; PENDING = null; save(); stats(); $('#rmsg') && ($('#rmsg').innerHTML = '<div class="fb good">Backup restored.</div>'); }
    else if (act === 'rcancel') { PENDING = null; $('#rmsg').innerHTML = ''; }
  });
  document.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.classList.contains('slipf')) return slipCheck(e.target);
    if (e.target.id === 'mmf') return marketQuote();
    if (e.target.id === 'ivf') return ivSubmit(false);
    if (e.target.id === 'nlf') return nlSubmit(false);
    if (e.target.id === 'siganswer') { sigSaveAnswer(); return; }
    if (e.target.id === 'lf') { const v = $('#lans').value; if (v.trim() !== '') lessonAnswer(v); return; }
    const v = $('#ans').value; if (v.trim() === '') return; answer(v);
  });
  document.addEventListener('change', e => { if (e.target.id === 'restore' && e.target.files[0]) restoreRead(e.target.files[0]); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.target.closest('.slip') && Z && Z.done && !Z.finished && $('[data-act=next]') && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); advance(); return; }
    if (/^[1-4]$/.test(e.key) && document.activeElement.tagName !== 'INPUT') {
      const b = document.querySelector(`[data-pick="${+e.key - 1}"],[data-sim="${+e.key - 1}"],[data-lpick="${+e.key - 1}"],[data-sigchoice="${+e.key - 1}"]`); if (b && !b.disabled) b.click();
    }
  });
  home();

  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }); }).catch(() => {});
  }
})();
