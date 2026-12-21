// Pictures inside lesson pages. Each one starts from the example on its page, has one or two controls and one thing to try.
// Keyed by unit id, then lesson page title. app.js puts it between the explanation and the question.
(function (g) {
  const pc = (x, d = 0) => (100 * x).toFixed(d) + '%';
  const gbp = (x, s) => (x < -.004 ? '−' : s && x > .004 ? '+' : '') + '£' + Math.abs(x).toFixed(2);
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const M = {
    told: [['nothing', () => true], ['it\'s even', x => x % 2 === 0], ['it\'s more than 3', x => x > 3], ['it\'s not a 1', x => x !== 1], ['it\'s a 5 or a 6', x => x > 4]],
    left: i => [1, 2, 3, 4, 5, 6].filter(M.told[i][1]),
    crowd: (have, alarm) => { const sick = 10 * have, wrong = (1000 - sick) * alarm / 100; return { sick, wrong, p: sick / (sick + wrong) }; },
    ev: p => 10 * p - 4 * (1 - p),
    sd: n => Math.sqrt(n) / 2,
    after100: f => Math.exp(100 * (.6 * Math.log(1 + f) + .4 * Math.log(1 - f))),
    reach: (p, k, n) => { if (Math.abs(p - .5) < 1e-9) return k / n; const r = (1 - p) / p; return (1 - r ** k) / (1 - r ** n); },
  };
  const W = 340, H = 190, FLIPS = [25, 100, 400, 1600];
  const svg = (b, label, h = H) => `<svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${label}">${b}</svg>`;
  const text = (x, y, t, a = 'start', c = 'var(--mut)') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${c}">${t}</text>`;
  const line = (q, c, w = 2, o = 1) => `<path d="M${q.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`;
  const dash = (y) => `<line x1="8" x2="${W - 8}" y1="${y}" y2="${y}" stroke="var(--mut)" stroke-dasharray="4 4"/>`;
  // draw(values) returns [picture, big answer, one plain sentence]
  const PICS = {
    cond: {
      'What "given" means': { try: 'Pick "it\'s even". Three numbers survive and one of them is a six, so it\'s 1/3, like the example above.',
        ctl: [{ label: 'You\'re told', opts: M.told.map(t => t[0]), val: 0 }],
        draw: ([i]) => { const l = M.left(i); return [`<div class="faces">${[1, 2, 3, 4, 5, 6].map(x => `<i class="${l.includes(x) ? x === 6 ? 'want' : 'in' : ''}">${x}</i>`).join('')}</div>`, `1/${l.length}`, `chance of a six. ${l.length} numbers are still possible, and one of them is the six.`]; } },
      'Bayes with a crowd of people': { try: 'Drag false alarms down to 1%. Nothing about the disease changed, but a positive test now means much more.',
        ctl: [{ label: 'People who have it', min: 1, max: 50, val: 2, unit: '%' }, { label: 'False alarms among healthy people', min: 0, max: 30, val: 5, unit: '%' }],
        draw: ([h, a]) => { const c = M.crowd(h, a), G = W / 40; let o = '';
          for (let i = 0; i < 1000; i++) { const s = i < c.sick, on = s || i - c.sick < Math.round(c.wrong); o += `<circle cx="${((i % 40 + .5) * G).toFixed(1)}" cy="${(((i / 40 | 0) + .5) * G).toFixed(1)}" r="3" fill="${s ? 'var(--hot)' : 'var(--acc)'}" opacity="${on ? 1 : .16}"/>`; }
          return [svg(o, '1,000 people, with everyone who tests positive lit up', 212) + '<p class="muted">Orange: sick. Green: healthy but flagged. Faded: tested negative.</p>', pc(c.p), `of the people who test positive are really sick: ${c.sick} sick and about ${Math.round(c.wrong)} false alarms.`]; } },
    },
    ev: {
      'With losses': { try: 'Lower the chance to 28%. The bet flips from good to bad, though it feels almost the same to play.',
        ctl: [{ label: 'Chance of winning £10 (else lose £4)', min: 5, max: 95, val: 30, unit: '%' }],
        draw: ([c]) => { const p = c / 100, m = M.ev(p), r = rng(11), q = [], y = v => Math.max(10, Math.min(H - 26, 82 - (v - m) * 12)); let t = 0;
          for (let i = 1; i <= 10000; i++) { t += r() < p ? 10 : -4; if (i < 100 || i % 50 === 0) q.push([8 + Math.log10(i) / 4 * (W - 16), y(t / i)]); }
          return [svg(dash(82) + line(q, 'var(--acc)', 2.5) + text(W - 8, 72, 'EV ' + gbp(m, 1), 'end') + text(8, H - 6, '1 bet') + text(W / 2, H - 6, '100', 'middle') + text(W - 8, H - 6, '10,000', 'end'), 'Average result per bet settling at the expected value'), gbp(m, 1), `per bet on average. The green line is one person's average so far: wild at first, then it settles on the EV.`]; } },
    },
    dist: {
      'The square-root rule': { try: 'Go from 100 flips to 400. Four times the flips, but the spread only goes from 5 to 10.',
        ctl: [{ label: 'Number of flips', steps: FLIPS, val: 1 }],
        draw: ([i]) => { const n = FLIPS[i], N = 1600, x = k => 8 + k / N * (W - 16), y = v => 82 - v * 1.7, r = rng(5); let o = ''; const up = [], dn = [];
          for (let k = 0; k <= 40; k++) { const m = N * k / 40; up.push([x(m), y(2 * M.sd(m))]); dn.unshift([x(m), y(-2 * M.sd(m))]); }
          o += `<path d="M${up.concat(dn).map(p => p.join(' ')).join('L')}Z" fill="var(--acc)" opacity=".14"/>`;
          for (let j = 0; j < 14; j++) { let v = 0; const q = [[x(0), y(0)]]; for (let k = 1; k <= n; k++) { v += r() < .5 ? .5 : -.5; if (k % 5 === 0) q.push([x(k), y(v)]); } o += line(q, 'var(--txt)', 1, .55); }
          o += dash(82) + `<line x1="${x(n)}" x2="${x(n)}" y1="${y(M.sd(n))}" y2="${y(-M.sd(n))}" stroke="var(--hot)" stroke-width="4"/>`;
          return [svg(o + text(8, 14, 'more heads than half') + text(8, H - 24, 'fewer') + text(W - 8, H - 6, '1,600 flips', 'end'), 'Fourteen people flipping coins, spreading out like a square root'), 'sd ' + M.sd(n), `heads either side of the expected ${n / 2}, after ${n.toLocaleString('en-GB')} flips. Each white line is one person; the orange bar is the typical spread.`]; } },
    },
    mm: {
      'How much to bet: Kelly': { try: 'Push the stake from 20% to 40%. Every bet is still in your favour, but the typical player now loses money.',
        ctl: [{ label: 'Share of your money you bet each time', min: 0, max: 80, val: 20, unit: '%' }],
        draw: ([s]) => { const f = s / 100, G = v => .6 * Math.log(1 + v) + .4 * Math.log(1 - v), x = v => 8 + v / .8 * (W - 16), y = v => 72 - v * 1900, q = [];
          for (let i = 0; i <= 80 && y(G(i / 100)) < H - 22; i++) q.push([x(i / 100), y(G(i / 100))]);
          const v = M.after100(f), show = v < .01 ? 'under 1p' : v < 1 ? Math.round(v * 100) + 'p' : gbp(v);
          return [svg(dash(72) + line(q, 'var(--acc)', 3) + `<circle cx="${x(f)}" cy="${Math.min(H - 22, y(G(f)))}" r="8" fill="var(--hot)"/>` + text(x(.2), 14, 'Kelly 20%', 'middle') + text(W - 8, 65, 'above: money grows', 'end') + text(W - 8, 88, 'below: it shrinks', 'end') + text(8, H - 6, 'bet nothing') + text(W - 8, H - 6, 'bet 80%', 'end'), 'How fast money grows for each stake'), show, 'is what £1 typically becomes after 100 even-money bets that you win 60% of the time.']; } },
    },
    markov: {
      'Unfair games': { try: 'Move it from 50% to 45%. A small disadvantage on each bet almost halves your chance of getting there.',
        ctl: [{ label: 'Chance of winning each £1 bet', min: 30, max: 70, val: 50, unit: '%' }],
        draw: ([c]) => { const p = c / 100, w = (W - 16) / 11; let o = '';
          for (let i = 0; i <= 10; i++) { const v = M.reach(p, i, 10), h = Math.max(2, v * 130); o += `<rect x="${(8 + i * w + 2).toFixed(1)}" y="${(H - 24 - h).toFixed(1)}" width="${(w - 4).toFixed(1)}" height="${h.toFixed(1)}" fill="${i === 5 ? 'var(--hot)' : 'var(--line)'}"/>` + text(8 + (i + .5) * w, H - 7, '£' + i, 'middle'); }
          return [svg(o, 'Chance of reaching £10 from each amount'), pc(M.reach(p, 5, 10)), 'chance of reaching £10 before £0, starting with £5 (orange). The other bars start from other amounts.']; } },
    },
  };
  const get = (u, t) => (PICS[u] || {})[t];
  function mount(el, u, t) {
    const P = get(u, t); if (!P || !el) return;
    el.innerHTML = `<div class="kicker">See it</div><div class="picv"></div><p class="pica"><b></b> <span></span></p>${P.ctl.map((c, i) => c.opts
      ? `<label>${c.label}<select id="pic${i}">${c.opts.map((o, j) => `<option value="${j}">${o}</option>`).join('')}</select></label>`
      : `<label><span>${c.label}</span> <output></output><input type="range" id="pic${i}" min="${c.steps ? 0 : c.min}" max="${c.steps ? c.steps.length - 1 : c.max}" value="${c.val}"></label>`).join('')}<p class="pict"><b>Try this:</b> ${P.try}</p>`;
    const inputs = [...el.querySelectorAll('select, input')];
    const draw = () => {
      const [v, a, s] = P.draw(inputs.map(i => +i.value));
      el.querySelector('.picv').innerHTML = v; el.querySelector('.pica b').textContent = a; el.querySelector('.pica span').textContent = s;
      inputs.forEach((x, i) => { const c = P.ctl[i], o = x.parentNode.querySelector('output'); if (o) o.textContent = c.steps ? c.steps[+x.value].toLocaleString('en-GB') : x.value + c.unit; });
    };
    inputs.forEach(i => i.addEventListener('input', draw)); draw();
  }
  g.PIC = { PICS, M, get, mount };
})(typeof window !== 'undefined' ? window : globalThis);
