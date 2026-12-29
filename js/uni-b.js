'use strict';
// Uni maths, more Maths B: convex and concave with global max/min, limits and corners, total change and scaling. Loads after uni-a2.js; the first Maths B topic is in uni.js.
(function (g) {
  const { F, ri, pick, dec, shuffle } = g.U, L = g.LESSONS, K = g.UNIKIT, { Q, MC, nz, m, br, terms, W, H, svg, txt, ln, curve } = K;
  // These sims are exact recomputations, not random draws, so each one is worked out once and remembered. Wrong options too close to the answer are dropped.
  const skill = (unit, id, name, gen) => K.skill(unit, id, name, () => { const q = gen(), f = q.sim; if (q.wrong) q.wrong = q.wrong.filter(w => Math.abs(g.U.val(w) - g.U.val(q.ans)) > 2 * g.U.tolFor(q)); if (f) { let v; q.sim = () => v === undefined ? v = f() : v; } return q; });
  const SUP = ['', '', '²', '³', '⁴', '⁵', '⁶', '⁷'], top = (f, lo, hi, s = 1) => { let b = lo, v = -Infinity; for (let i = 0; i <= 40000; i++) { const x = lo + (hi - lo) * i / 40000, y = s * f(x); if (y > v) { v = y; b = x; } } return [b, s * v]; };
  const gap = s => s.replace(/(\d)ln/, '$1 ln'); // 5ln x -> 5 ln x
  const shift = a => a ? `(x ${a > 0 ? '−' : '+'} ${Math.abs(a)})` : 'x';

  // ================================================================ Maths B: convex, concave, global
  g.UNI.splice(g.UNI.findIndex(x => x.id === 'hess'), 0, { id: 'cvx', mod: 'Maths B', name: 'Convex, Concave, Global', tag: 'When is a flat spot really the best?',
    lesson: `
<ul>
<li><b>Convex:</b> f'' ≥ 0 everywhere. A cup. <b>Concave:</b> f'' ≤ 0 everywhere. A cap. A straight line is both.</li>
<li><b>Chord:</b> join two points. Above the graph means convex, below means concave.</li>
<li><b>Inflection:</b> f'' = 0 <b>and</b> it changes sign there.</li>
<li><b>f' = 0</b> is needed at an interior best point, but it isn't enough.</li>
<li><b>On [a, b]:</b> work out f at the flat spots <b>and both ends</b>, then compare.</li>
<li><b>Golden rule:</b> concave + flat spot = global max. Convex + flat spot = global min.</li>
<li><b>Two letters:</b> D ≥ 0 everywhere, with fxx and fyy both ≤ 0 (concave) or both ≥ 0 (convex).</li>
<li><b>f'' = 0 at a flat spot?</b> Keep differentiating. First one that isn't 0: even gives max (−) or min (+), odd gives an inflection.</li>
<li><b>Strictly increasing wrapper</b> (e^, ln): same best x, different best value.</li>
</ul>` });
  L.cvx = [
    { t: 'Cup or cap', h: `
<p>f'' tells you which way a curve bends. If it bends the <b>same way everywhere</b>, it gets a name:</p>
<pre>f'' ≥ 0   convex   (a cup)
f'' ≤ 0   concave  (a cap)</pre>
<p>Three quick ones:</p>
<pre>x²     f'' = 2        convex
ln x   f'' = −1/x²    concave
x³     f'' = 6x       neither</pre>
<p>x³ is a cap when x is negative and a cup when it's positive. So overall it's neither.</p>
<p>But if you're only allowed x ≥ 0, then x³ <b>is</b> convex. Always ask <b>which x's are allowed</b>.</p>
<p>A straight line has f'' = 0, so it counts as both.</p>`,
      q: MC('f = √x, for x > 0. Which is it?', ['Convex', 'Concave', 'Neither'], 1, 'f\' = ½x^(−1/2) and f\'\' = −¼x^(−3/2), which is always negative. A cap.') },
    { t: 'The chord test', h: `
<p>There's a version with no derivatives, and micro uses it a lot. Pick two points on the graph and join them with a straight line.</p>
<pre>line above the curve:  convex
line below the curve:  concave</pre>
<p>Try x² from x = 0 to x = 4. Halfway along, x = 2:</p>
<pre>curve:  2² = 4
line:   (0 + 16)/2 = 8</pre>
<p>The line is higher, so it's a cup.</p>
<p>Written out, with t between 0 and 1:</p>
<pre>t f(a) + (1 − t) f(b)
   ≥  f(t a + (1 − t) b)</pre>
<p>Left is the line, right is the curve. It looks scary, but it's only that picture. Flip the sign for concave.</p>
<p>That's why people with concave utility don't like gambles: the average of the two utilities is below the utility of the average.</p>`,
      q: Q('f = √x. Join the points at x = 0 and x = 16. How high is the line at x = 8?', 2, 'num', '√0 = 0 and √16 = 4, so halfway is 2. The curve is at √8 = 2.83, above it. Concave.') },
    { t: 'Where the bend changes', h: `
<p>Most curves are a cup in some places and a cap in others. The changeover is an <b>inflection point</b>.</p>
<p>f = x³ − 6x² + 5. Where is it convex?</p>
<pre>f'  = 3x² − 12x
f'' = 6x − 12
f'' = 0  at x = 2</pre>
<p>Now check each side:</p>
<pre>x = 1:  −6   cap
x = 3:   6   cup</pre>
<p>Concave up to 2, convex from 2 on. The sign changed, so x = 2 is an inflection point.</p>
<p><b>The trap:</b> f'' = 0 isn't enough by itself. x⁴ has f'' = 12x², which is 0 at 0 but positive on <b>both</b> sides. No change, so no inflection.</p>`,
      q: Q('f = 2x³ − 18x² + x. It\'s convex for x ≥ what?', 3, 'num', 'f\'\' = 12x − 36, which is 0 at x = 3 and positive after it.') },
    { t: 'Check the ends', h: `
<p>Find the highest point of f = x³ − 3x on [0, 3].</p>
<p>f' = 3x² − 3 = 0 gives x = 1 (−1 isn't allowed). But look:</p>
<pre>f(0) = 0
f(1) = −2
f(3) = 18</pre>
<p>The flat spot is the <b>lowest</b>. The highest is at the end, x = 3, where the slope isn't 0 at all.</p>
<p>So on a closed interval, always the same list:</p>
<pre>1. flat spots inside [a, b]
2. both ends
3. work out f at each, compare</pre>
<p>If f is continuous, a highest and a lowest point <b>must</b> exist on [a, b]. That's the <b>extreme value theorem</b>.</p>
<p><b>The trap:</b> f' = 0 can miss the best point if it's at an end, or at a sharp corner.</p>`,
      q: Q('f = x² − 4x on [0, 5]. What is the biggest value of f?', 5, 'int', 'Flat at x = 2, where f = −4. Ends: f(0) = 0 and f(5) = 5. The biggest is 5, at the end.') },
    { t: 'The golden rule', h: `
<p>Usually a flat spot is only a <b>local</b> winner. There could be somewhere higher far away. But if the whole curve is a cap, that can't happen:</p>
<pre>concave + flat spot = GLOBAL max
convex  + flat spot = GLOBAL min</pre>
<p>f = 2 ln x − x, for x &gt; 0:</p>
<pre>f'  = 2/x − 1 = 0  →  x = 2
f'' = −2/x²  &lt; 0 for every x</pre>
<p>Concave everywhere, so x = 2 is the best there is. No ends to check, no other spots.</p>
<p>In an answer, that sentence is where the marks are: <b>"f'' &lt; 0 for all x, so f is concave, so the stationary point is a global max."</b></p>
<p><b>The trap:</b> checking f'' only <b>at</b> the point. That gives you local. For global you need it everywhere.</p>`,
      q: Q('f = 6 ln x − 2x, for x > 0. Where is the global max?', 3, 'num', '6/x − 2 = 0 gives x = 3. f\'\' = −6/x² is always negative, so it\'s concave and this is global.') },
    { t: 'Two letters', h: `
<p>Same idea, using D from the max, min or saddle test. But now it has to hold <b>everywhere</b>:</p>
<pre>D = fxx × fyy − (fxy)²

concave: fxx ≤ 0, fyy ≤ 0, D ≥ 0
convex:  fxx ≥ 0, fyy ≥ 0, D ≥ 0</pre>
<p>f = 4x + 4y − 2x² − y²:</p>
<pre>fxx = −4,  fyy = −2,  fxy = 0
D = 8</pre>
<p>No x or y left in any of them, so it's true everywhere. Concave. The flat spot (1, 2) is a <b>global</b> max.</p>
<p>Compare f = x³ − 3x + y². There fxx = 6x, which changes sign. So it's neither, and its flat spots can only be local.</p>
<p><b>The trap:</b> D &lt; 0 anywhere means it's neither, even if fxx and fyy agree.</p>`,
      q: MC('f = x² + 3xy + y². Which is it?', ['Convex', 'Concave', 'Neither'], 2, 'fxx = 2, fyy = 2, fxy = 3. D = 4 − 9 = −5. Negative, so it\'s neither.') },
    { t: 'When f\'\' is 0 too', h: `
<p>At a flat spot with f'' = 0 as well, the usual test says nothing. x³, x⁴ and −x⁴ are all like that at 0, and they're all different.</p>
<p>So <b>keep differentiating</b> until something isn't 0. Say it's the nth derivative:</p>
<pre>n even, positive:  min
n even, negative:  max
n odd:             inflection</pre>
<p>f = −(x − 1)⁴ at x = 1. The first three are 0, the fourth is −24. Even and negative: a <b>max</b>.</p>
<p>f = (x + 1)³ at x = −1. The third is 6. Odd: an <b>inflection</b>.</p>
<p>It makes sense: an even power is the same on both sides, like x². An odd power goes down one side and up the other, like x³.</p>`,
      q: MC('f = (x − 2)⁶. What is x = 2?', ['Local max', 'Local min', 'Inflection'], 1, 'The first derivative that isn\'t 0 is the 6th, 720. Even and positive: a min.') },
    { t: 'Swap it for something easier', h: `
<p>Maximise e^(6x − x²). You could use the chain rule. Or notice that e^ always goes up: a bigger power means a bigger answer. So just make the <b>power</b> as big as possible:</p>
<pre>6x − x²  →  6 − 2x = 0  →  x = 3</pre>
<p>Same x. That works for any wrapper that is <b>strictly increasing</b>, like e^ or ln.</p>
<p>It's why you can take logs of Cobb-Douglas:</p>
<pre>x^0.3 × y^0.7
→  0.3 ln x + 0.7 ln y</pre>
<p>Sums are much nicer to differentiate than products.</p>
<p><b>The trap:</b> the best <b>x</b> is the same, but the best <b>value</b> isn't. Here the power reaches 9, so the answer to "what's the maximum value?" is e⁹, not 9.</p>
<p>And if the wrapper goes <b>down</b>, like −f or 1/f (with f positive), a max turns into a min.</p>`,
      q: Q('Which x makes e^(10x − x² + 3) biggest?', 5, 'int', 'e^ always goes up, so maximise the power: 10 − 2x = 0, x = 5.') },
  ];

  const NAME = ['Convex', 'Concave', 'Neither'];
  // Each carries f and the x's that are allowed, so the tests can check the bend by the chord test.
  const BEND = [
    () => { const a = nz(-4, 5), b = nz(-6, 6); return { s: terms([[a, 'x²'], [b, 'x']]), f: x => a * x * x + b * x, d: [-4, 4], ans: a > 0 ? 0 : 1, why: [`f'' = ${m(2 * a)}, the same everywhere`] }; },
    () => { const a = nz(-3, 4), pos = Math.random() < .6; return { s: terms([[a, 'x³']]), say: pos ? ', for x ≥ 0' : ', for every x', f: x => a * x ** 3, d: pos ? [0, 4] : [-4, 4], ans: pos ? (a > 0 ? 0 : 1) : 2, why: [`f'' = ${m(6 * a)}x`, pos ? `With x ≥ 0 that's never ${a > 0 ? 'negative' : 'positive'}` : 'It changes sign at 0'] }; },
    () => { const a = nz(-5, 6), b = nz(-4, 4); return { s: gap(terms([[a, 'ln x'], [b, 'x']])), say: ', for x > 0', f: x => a * Math.log(x) + b * x, d: [.2, 5], ans: a > 0 ? 1 : 0, why: [`f'' = ${m(-a)}/x²`, `x² is always positive, so f'' is always ${a > 0 ? 'negative' : 'positive'}`] }; },
    () => { const a = nz(-3, 3), k = nz(-3, 3), c = nz(-5, 5); return { s: `${a === 1 ? '' : a === -1 ? '−' : m(a)}e^(${terms([[k, 'x']])})${c < 0 ? ' − ' : ' + '}${Math.abs(c) === 1 ? '' : Math.abs(c)}x`, f: x => a * Math.exp(k * x) + c * x, d: [-1.5, 1.5], ans: a > 0 ? 0 : 1, why: [`f'' = ${m(a * k * k)} × e^(${terms([[k, 'x']])})`, `e^ is always positive, so f'' is always ${a > 0 ? 'positive' : 'negative'}`] }; },
    () => { const a = ri(1, 3), c = nz(-3, 3), cc = c * 6; return { s: terms([[a, 'x⁴'], [cc, 'x²']]), say: ', for every x', f: x => a * x ** 4 + cc * x * x, d: [-3, 3], ans: c > 0 ? 0 : 2, why: [`f'' = ${terms([[12 * a, 'x²'], [2 * cc, '']])}`, c > 0 ? 'Never negative' : `Negative at x = 0, positive when x is big`] }; },
  ];
  skill('cvx', 'cx_type', 'Convex, concave or neither?', () => { const t = pick(BEND)(); return { text: `f = ${t.s}${t.say || ''}. Which is it?`, options: NAME, ans: t.ans, kind: 'choice', f1: t.f, dom: t.d, steps: [...t.why, `So it's ${NAME[t.ans].toLowerCase()}`] }; });
  skill('cvx', 'cx_chord', 'The chord', () => {
    const t = ri(0, 2), sq = t === 0, a = sq ? ri(-3, 3) : t === 1 ? ri(0, 3) ** 2 : ri(-2, 2), b = sq ? a + 2 * ri(1, 4) : t === 1 ? (Math.sqrt(a) + 2 * ri(1, 3)) ** 2 : a + 2 * ri(1, 2), f = sq ? x => x * x : t === 1 ? Math.sqrt : x => x ** 3, w = pick([F(1, 2), F(1, 2), F(1, 4), F(3, 4)]), v = w.n / w.d, X = a + v * (b - a), ans = F(f(a) * (w.d - w.n) + f(b) * w.n, w.d);
    return { text: `f = ${['x²', '√x', 'x³'][t]}. Join the points at x = ${m(a)} and x = ${b} with a straight line. How high is the line at x = ${m(X)}?`, ans, kind: 'num', wrong: [f(X), f(a) + f(b), (f(b) - f(a)) / (b - a)],
      steps: [`The ends are at heights ${m(f(a))} and ${f(b)}`, `x = ${m(X)} is ${w} of the way along`, `${m(f(a))} + ${w} × ${br(f(b) - f(a))} = ${m(dec(ans.n / ans.d))}. (The curve is at ${m(dec(f(X)))})`], sim: () => f(a) + (f(b) - f(a)) / (b - a) * (X - a) };
  });
  skill('cvx', 'cx_infl', 'Where the bend changes', () => {
    const a = pick([-2, -1, 1, 2]), c = nz(-4, 5), d = nz(-9, 9), b = -3 * a * c, f = x => a * x ** 3 + b * x * x + d * x, t = Math.random() < .5;
    return { text: `f = ${terms([[a, 'x³'], [b, 'x²'], [d, 'x']])}. ${t ? 'Where is the inflection point?' : `It's ${a > 0 ? 'convex' : 'concave'} for x ≥ what?`}`, ans: c, kind: 'int', wrong: [-c, 2 * c, 3 * c],
      steps: [`f'' = ${terms([[6 * a, 'x'], [2 * b, '']])}`, `= 0 at x = ${m(c)}`, `Just after it f'' is ${a > 0 ? 'positive, so convex' : 'negative, so concave'}. Just before, the opposite`], sim: () => { const s = x => (f(x + .5) - 2 * f(x) + f(x - .5)) * a; let lo = -20, hi = 20; for (let i = 0; i < 60; i++) { const q = (lo + hi) / 2; if (s(q) > 0) hi = q; else lo = q; } return lo; } };
  });
  skill('cvx', 'cx_ends', 'Flat spots and ends', () => {
    const mx = Math.random() < .5, cub = Math.random() < .65; let f, s, lo, hi, flat, fl;
    if (cub) { const r = ri(1, 3), k = pick([-1, 1]), c = ri(-5, 5); f = x => k * (x ** 3 - 3 * r * r * x) + c; s = terms([[k, 'x³'], [-3 * r * r * k, 'x'], [c, '']]); lo = ri(-r - 2, 0); hi = lo + ri(2, 5); flat = [-r, r]; fl = `${terms([[3 * k, 'x²'], [-3 * r * r * k, '']])} = 0 at x = ±${r}`; }
    else { const k = pick([-1, 1, 2, -2]), h = ri(-3, 4), c = ri(-5, 5), b = -2 * k * h; f = x => k * x * x + b * x + c; s = terms([[k, 'x²'], [b, 'x'], [c, '']]); lo = ri(h - 4, h + 1); hi = lo + ri(2, 5); flat = [h]; fl = `${terms([[2 * k, 'x'], [b, '']])} = 0 at x = ${m(h)}`; }
    const inn = flat.filter(x => x > lo && x < hi), C = [...new Set([lo, ...inn, hi])], vals = C.map(f), ans = (mx ? Math.max : Math.min)(...vals), other = (mx ? Math.min : Math.max)(...vals);
    return { text: `f = ${s} on [${m(lo)}, ${m(hi)}]. What is the ${mx ? 'biggest' : 'smallest'} value of f?`, ans, kind: 'int', wrong: [...vals.filter(v => v !== ans), other, C[vals.indexOf(ans)]],
      steps: [`f' = ${fl}${inn.length === flat.length ? '' : inn.length ? `. Only ${m(inn[0])} is strictly inside` : '. Nothing strictly inside'}`, C.map((x, i) => `f(${m(x)}) = ${m(vals[i])}`).join(', '), `${mx ? 'Biggest' : 'Smallest'}: ${m(ans)}`], sim: () => top(f, lo, hi, mx ? 1 : -1)[1] };
  });
  skill('cvx', 'cx_gold', 'Global in one line', () => {
    const t = ri(0, 2); let s, f, ans, st, hi = 40, dom = ', for x > 0', w, mx = true;
    if (t === 0) { const b = ri(1, 5), x = ri(1, 9), a = b * x; s = gap(terms([[a, 'ln x'], [-b, 'x']])); f = u => a * Math.log(u) - b * u; ans = x; w = [a, b, a - b]; st = [`${a}/x − ${b} = 0, so x = ${x}`, `f'' = −${a}/x² is always negative: concave, so it's global`]; }
    else if (t === 1) { const b = ri(1, 4), r = ri(1, 6), a = 2 * b * r; s = terms([[a, '√x'], [-b, 'x']]); f = u => a * Math.sqrt(u) - b * u; ans = r * r; hi = 60; w = [r, a, 2 * r]; st = [`${a / 2}/√x − ${b} = 0, so √x = ${r} and x = ${r * r}`, 'The bend is always negative: concave, so it\'s global']; }
    else { const b = ri(1, 4), r = ri(1, 7), a = b * r * r; mx = false; s = `${terms([[b, 'x']])} + ${a}/x`; f = u => b * u + a / u; ans = r; w = [r * r, a, b]; st = [`${b} − ${a}/x² = 0, so x² = ${r * r} and x = ${r}`, `f'' = ${2 * a}/x³ is always positive here: convex, so it's global`]; }
    return { text: `f = ${s}${dom}. Which x gives the global ${mx ? 'max' : 'min'}?`, ans, kind: 'int', wrong: w, steps: st, sim: () => Math.round(top(f, .001, hi, mx ? 1 : -1)[0] * 100) / 100 };
  });
  skill('cvx', 'cx_two', 'Bends with two letters', () => {
    let a, b, c, D; do { a = nz(-4, 4); c = nz(-4, 4); b = ri(-5, 5); D = 4 * a * c - b * b; } while (!D); const p = nz(-6, 6), ans = D < 0 ? 2 : a > 0 ? 0 : 1;
    return { text: `f = ${terms([[a, 'x²'], [b, 'xy'], [c, 'y²'], [p, 'x']])}. Which is it?`, options: NAME, ans, kind: 'choice', f2: (x, y) => a * x * x + b * x * y + c * y * y + p * x, steps: [`fxx = ${m(2 * a)}, fyy = ${m(2 * c)}, fxy = ${m(b)}`, `D = ${br(2 * a)} × ${br(2 * c)} − ${br(b)}² = ${m(D)}`, D < 0 ? 'Negative, so neither' : `Positive, and fxx is ${a > 0 ? 'positive: convex' : 'negative: concave'}, everywhere`] };
  });
  skill('cvx', 'cx_high', 'When f\'\' is 0 too', () => {
    const n = ri(3, 7), a = ri(-4, 4), k = nz(-3, 3), c = ri(0, 9), odd = n % 2, ans = odd ? 2 : k > 0 ? 1 : 0, fact = g.U.fact(n) * k;
    return { text: `f = ${k === 1 ? '' : k === -1 ? '−' : m(k)}${shift(a)}${SUP[n]}${c ? ` + ${c}` : ''}. What is x = ${m(a)}?`, options: ['Local max', 'Local min', 'Inflection'], ans, kind: 'choice', near: [x => k * (x - a) ** n, a], steps: [`The first derivative that isn't 0 at ${m(a)} is number ${n}, worth ${m(fact)}`, odd ? 'Odd: an inflection' : `Even and ${k > 0 ? 'positive: a min' : 'negative: a max'}`] };
  });
  skill('cvx', 'cx_wrap', 'Swap it for something easier', () => {
    const h = nz(-5, 7), k = ri(1, 3), c = ri(-6, 9), b = 2 * k * h, best = k * h * h + c, val = Math.random() < .4, s = terms([[b, 'x'], [-k, 'x²'], [c, '']]), e = Math.random() < .6 || val;
    if (val) return { text: `The biggest value of e^(${s}) is e^n. What is n?`, ans: best, kind: 'int', wrong: [h, c, b], steps: [`e^ always goes up, so maximise the power: ${terms([[b, ''], [-2 * k, 'x']])} = 0 at x = ${m(h)}`, `The power there is ${m(best)}`], sim: () => top(x => b * x - k * x * x + c, h - 10, h + 10)[1] };
    if (e) return { text: `Which x makes e^(${s}) biggest?`, ans: h, kind: 'int', wrong: [b, 2 * h, -h], steps: ['e^ always goes up, so maximise the power', `${terms([[b, ''], [-2 * k, 'x']])} = 0, so x = ${m(h)}`], sim: () => top(x => Math.exp((b * x - k * x * x) / 50), h - 10, h + 10)[0] };
    const p = ri(1, 9), M = 10 * ri(2, 20), x = M * p / 10; // x^p y^(1−p) on x + y = M
    return { text: `Maximise x^${p / 10} × y^${(10 - p) / 10} with x + y = ${M}. (Take logs first.) What is x?`, ans: x, kind: 'int', wrong: [M - x, M / 2, p], steps: [`Same best x as ${p / 10} ln x + ${(10 - p) / 10} ln(${M} − x)`, `${p / 10}/x = ${(10 - p) / 10}/(${M} − x)`, `x = ${p / 10} × ${M} = ${x}`], sim: () => Math.round(top(u => u ** (p / 10) * (M - u) ** (1 - p / 10), 0, M)[0] * 20) / 20 };
  });

  g.PIC.PICS.cvx = {
    'Check the ends': { try: 'Move the right end from 1 to 3. The flat spot at x = 1 stays the lowest the whole way. The highest starts at the left end and jumps to the right one.',
      ctl: [{ label: 'Right end of the interval', opts: ['1', '1.5', '2', '2.5', '3'], val: 0 }],
      draw: ([i]) => { const b = 1 + i / 2, f = x => x ** 3 - 3 * x, X = t => 40 + t * 85, Y = v => 150 - v * 7.2, hi = f(b) > 0 ? [b] : f(b) < 0 ? [0] : [0, b], d = (x, c) => `<circle cx="${X(x).toFixed(1)}" cy="${Y(f(x)).toFixed(1)}" r="6" fill="${c}"/>`, best = Math.max(0, f(b));
        return [svg(ln(X(0), Y(0), X(3.1), Y(0), 'var(--line)', 1) + curve(f, 0, 3, X, Y, 'var(--line)') + curve(f, 0, b, X, Y, 'var(--acc)') + `<g stroke-dasharray="4 5">${ln(X(b), 8, X(b), H - 8, 'var(--mut)', 1)}</g>` + d(1, 'var(--txt)') + hi.map(x => d(x, 'var(--hot)')).join('') + txt(X(1), Y(-2) + 20, 'flat, lowest', 'middle') + txt(12, 16, 'f = x³ − 3x'), 'The curve x cubed minus 3x from 0 up to a movable right end'),
          `Highest: ${dec(best, 2)}`, hi.length > 1 ? 'A tie between the two ends. Go any further and the right end wins.' : `At x = ${hi[0]}, ${hi[0] ? 'the right end' : 'the left end'}, where the slope isn't 0. Setting f' = 0 would only ever find x = 1.`]; } },
  };

  // ================================================================ Maths B: what λ means, and limits you might not hit
  const after = (id, u) => g.UNI.splice(g.UNI.findIndex(x => x.id === id) + 1, 0, u);
  after('hess', { id: 'ineq', mod: 'Maths B', name: 'Limits and Corners', tag: 'When the rule says "at most"',
    lesson: `
<ul>
<li><b>Best value function:</b> f*(c) is the best you can do when the rule's number is c.</li>
<li><b>λ = the slope of f*(c).</b> One more unit of the limit is worth about λ.</li>
<li><b>Worth buying more?</b> Yes if λ is above the price of one more unit.</li>
<li><b>Binding:</b> you use the whole limit. <b>Slack:</b> some is left over, and then λ = 0.</li>
<li><b>"At most c":</b> solve with no rule first. If that obeys the rule, stop. If it breaks it (and f is concave), put = c.</li>
<li><b>x, y ≥ 0:</b> solve as normal. If one comes out negative, compare the corners.</li>
<li><b>ax + by with a budget:</b> compare a/p with b/q and put everything in the better one.</li>
<li><b>f concave, straight-line rule:</b> the Lagrange point is the max. f convex: the min.</li>
<li><b>Wrap utility in ln:</b> same bundle, different best value, different λ.</li>
</ul>` });
  L.ineq = [
    { t: 'The best value depends on the rule', h: `
<p>Maximise xy with x + y = 6. You get x = y = 3, value 9. Now change the 6:</p>
<pre>rule = 6:   3 × 3 = 9
rule = 8:   4 × 4 = 16
rule = 10:  5 × 5 = 25</pre>
<p>So the best value is itself a function of the rule's number. Call that number c:</p>
<pre>x = y = c/2
f*(c) = c²/4</pre>
<p>The star means "after you've chosen the best x and y". Micro has its own names for these: with a budget it's <b>indirect utility</b>, with a target output it's the <b>cost function</b>.</p>`,
      q: Q('Maximise xy with x + y = c. What is f*(12)?', 36, 'int', 'c²/4 = 144/4 = 36. That\'s 6 × 6.') },
    { t: 'λ is its slope', h: `
<p>Same problem. Lagrange gives y = λ and x = λ, so λ = c/2. Now differentiate the best value:</p>
<pre>f*(c)  = c²/4
f*'(c) = c/2 = λ</pre>
<p>They match, and they always will. <b>λ is the slope of the best value.</b> It has a name, the <b>shadow price</b>: what one more unit of the limit is worth to you.</p>
<p>At c = 6, λ = 3. Check going from 6 to 7:</p>
<pre>real:     49/4 − 9 = 3.25
λ says:   about 3</pre>
<p>It's only "about" because the slope changes a bit on the way.</p>
<p><b>The trap:</b> λ is not the best value. It's how fast that value <b>changes</b>.</p>`,
      q: Q('The best value is f*(c) = 6√c. What is λ when c = 9?', 1, 'num', 'The slope is 6 × ½ ÷ √c = 3/√c. At c = 9 that\'s 3/3 = 1.') },
    { t: 'Using λ to decide', h: `
<p>A café has 40 staff hours a week. At the best plan, profit is £900 and λ = 18.</p>
<p>So one more hour adds about £18 of profit. Someone offers extra hours at £12 each. Take them?</p>
<pre>worth:  18
price:  12
gain:   about 6 an hour</pre>
<p>Yes. If hours cost £25, no. <b>Compare λ with the price.</b></p>
<p>Losing hours works the same way, just backwards. Two fewer hours: about 900 − 2 × 18 = £864.</p>
<p><b>λ can be negative.</b> If you're <b>forced</b> to make more than you want (= c, not ≤ c), one more makes things worse. The minus is telling you exactly that.</p>`,
      q: Q('Best profit is £500 and λ = 7. The limit goes up by 3. About what is the new best profit?', 521, 'int', '3 more units, each worth about 7: 500 + 21 = 521.') },
    { t: 'Binding or slack', h: `
<p>Most real rules say <b>at most</b>, not exactly. You can fly up to 8 planes a day. You don't have to.</p>
<p>Profit is 12Q − Q². With no limit you'd pick Q = 6. Now add a limit:</p>
<pre>Q ≤ 8:  you still want 6. Fine.
Q ≤ 4:  you want 6. Take 4.</pre>
<p>At 8 the rule is <b>slack</b>: it isn't stopping you. At 4 it's <b>binding</b>: you're pushed right up against it.</p>
<p>What's one more plane worth?</p>
<pre>slack:    λ = 0
binding:  λ = 12 − 2(4) = 4</pre>
<p>Slack means λ = 0, because more of something you aren't using up is worth nothing. Move the limit in the picture.</p>`,
      q: MC('Profit is 20Q − Q², and you can make at most 12. Is the limit binding?', ['Binding', 'Slack'], 1, 'With no limit, 20 − 2Q = 0 gives Q = 10. That\'s under 12, so the limit never stops you.') },
    { t: 'At most, with two letters', h: `
<p>Two products, one factory:</p>
<pre>maximise 12x − x² + 8y − y²
with x + y ≤ 6</pre>
<p><b>First ignore the rule.</b> 12 − 2x = 0 and 8 − 2y = 0, so x = 6 and y = 4. That's 10 in total. Too many, so the rule binds.</p>
<p><b>Now use = 6.</b> Lagrange:</p>
<pre>12 − 2x = λ
 8 − 2y = λ
so 12 − 2x = 8 − 2y,  x = y + 2
into the rule:  2y + 2 = 6
y = 2, x = 4, λ = 4</pre>
<p>If the rule had been x + y ≤ 11, you'd stop after the first step: x = 6, y = 4, λ = 0.</p>
<p>This works because f is a <b>concave</b> hill. If the top is out of reach, the best place is right on the fence.</p>
<p><b>The trap:</b> going straight to = 6 without asking whether the rule binds.</p>`,
      q: Q('Maximise 10x − x² + 6y − y² with x + y ≤ 6. What is x?', 4, 'int', 'Free: x = 5, y = 3, total 8. Too many. So 10 − 2x = 6 − 2y gives x = y + 2, and x + y = 6 gives x = 4, y = 2.') },
    { t: 'When an answer comes out negative', h: `
<p>You can't buy −1 coffees. So x, y ≥ 0 is usually in the question, even when nobody shouts about it.</p>
<p>Maximise xy + 4x + y with x + y = m:</p>
<pre>y + 4 = λ
x + 1 = λ
link:  x = y + 3
y = (m − 3)/2</pre>
<p>With m = 9 that's y = 3, x = 6. Fine.</p>
<p>With m = 1 it's y = −1. Not allowed. So try the <b>corners</b>, where one letter is 0:</p>
<pre>(1, 0):  0 + 4 + 0 = 4
(0, 1):  0 + 0 + 1 = 1</pre>
<p>The best is (1, 0). All the money goes on x.</p>
<p><b>The trap:</b> changing the −1 to 0 and keeping the old x. Then x + y isn't 1 any more. Go back to the rule.</p>`,
      q: Q('Same problem with m = 2. What is x?', 2, 'int', 'y = (2 − 3)/2 is negative, so go to the corners. (2, 0) gives 8 and (0, 2) gives 2. So x = 2.') },
    { t: 'Straight lines go to a corner', h: `
<p>Sometimes there's nothing to differentiate. Maximise 3x + 2y with 6x + 2y = 24.</p>
<p>The slopes are 3/2 and 6/2. They're never equal, so there's no touching point at all. Ask what each £1 buys instead:</p>
<pre>x:  3 per item ÷ £6 = 0.5 per £1
y:  2 per item ÷ £2 = 1   per £1</pre>
<p>y is better value, and it <b>stays</b> better however much you buy. So spend everything on y:</p>
<pre>y = 24/2 = 12,  value 2 × 12 = 24
(all on x: 4 items, value 12)</pre>
<p>That's <b>perfect substitutes</b>, like two brands of the same water. If the two are equal per £1, any mix is just as good.</p>
<p><b>The trap:</b> picking x because 3 is bigger than 2. Divide by the price first.</p>`,
      q: Q('Maximise 5x + 4y with 10x + 4y = 40 and x, y ≥ 0. What is the best value?', 40, 'int', 'Per £1: x gives 0.5, y gives 1. All on y: 10 of them, 4 × 10 = 40.') },
    { t: 'Is it really the max?', h: `
<p>Lagrange finds flat points. It doesn't say which kind. With a <b>straight-line</b> rule there's a quick answer:</p>
<pre>f concave:  it's the global max
f convex:   it's the global min</pre>
<p>x² + y² with x + y = 4 gives (2, 2). That f is a cup, so it's the <b>min</b>, value 8. (Try (4, 0): 16.)</p>
<p><b>But neither isn't a dead end.</b> xy has D = −1, a saddle, and yet xy with x + y = 6 has a max. You only walk along the line, so check the bend <b>there</b>:</p>
<pre>F = x(6 − x) = 6x − x²
F'' = −2   a max</pre>
<p>For utility there's a softer version. If all the indifference curves bend the usual way (f is <b>quasiconcave</b>), the touching point is the max.</p>
<p>That's why wrapping u in ln changes nothing about <b>what you buy</b>: the curves are the same, only the labels move. The best value and λ do change.</p>`,
      q: MC('f = x² + 3xy + y² with x + y = 10. Lagrange gives (5, 5). What is it?', ['A max', 'A min'], 0, 'Put y = 10 − x: F = x² + 3x(10 − x) + (10 − x)² = −x² + 10x + 100. F\'\' = −2, so a max.') },
  ];

  const BS = ['Binding', 'Slack'];
  skill('ineq', 'iq_val', 'λ from the best value', () => {
    const t = ri(0, 3); let s, fn, c, ans, how, w;
    if (t === 0) { const k = pick([2, 4, 8, 10, 12]); c = ri(1, 12) * 2; fn = x => x * x / k; s = `c²/${k}`; ans = F(2 * c, k); how = `2c/${k}`; w = [c * c / k, F(c, k)]; }
    else if (t === 1) { const r = ri(1, 6), k = 2 * ri(1, 9); c = r * r; fn = x => k * Math.sqrt(x); s = `${k}√c`; ans = F(k, 2 * r); how = `${k / 2}/√c`; w = [k * r, F(k, r)]; }
    else if (t === 2) { const k = ri(2, 30); c = ri(2, 20); fn = x => k * Math.log(x); s = `${k} ln c`; ans = F(k, c); how = `${k}/c`; w = [k, F(c, k)]; }
    else { const a = ri(4, 12), b = 1; c = ri(1, 2 * a - 1); fn = x => 2 * a * x - b * x * x; s = `${2 * a}c − c²`; ans = 2 * a - 2 * c; how = `${2 * a} − 2c`; w = [2 * a * c - c * c, 2 * a - c]; }
    return { text: `The best value is f*(c) = ${s}. What is λ when c = ${c}?`, ans, kind: 'num', wrong: w, steps: ['λ is the slope of the best value', `f*'(c) = ${how}`, `At c = ${c}: ${m(ans instanceof F(1).constructor ? ans : dec(ans))}`], sim: () => (fn(c + 1e-4) - fn(c - 1e-4)) / 2e-4 };
  });
  skill('ineq', 'iq_worth', 'Using λ', () => {
    const l = ri(2, 30), n = ri(2, 6), t = ri(0, 2);
    if (t === 0) { let p; do p = ri(1, 35); while (p === l); return { text: `λ = ${l} on your limit of machine hours (profit in £). Extra hours cost £${p} each. You buy ${n}. About how many £ does that add to profit, after paying? (Minus if you lose.)`, ans: n * (l - p), kind: 'int', wrong: [n * l, -n * (l - p), l - p], steps: [`Each hour is worth about £${l} and costs £${p}`, `${n} × (${l} − ${p}) = ${m(n * (l - p))}`, l > p ? 'λ is above the price, so buying is right' : 'λ is below the price, so don\'t'], sim: () => { let s = 0; for (let i = 0; i < n; i++) s += l - p; return s; } }; }
    const V = 10 * ri(30, 90), neg = Math.random() < .35, L1 = neg ? -l : l, up = t === 1, ans = V + (up ? n : -n) * L1;
    return { text: `The best profit is £${V} and λ = ${m(L1)}. The rule's number goes ${up ? 'up' : 'down'} by ${n}. About what is the new best profit, in £?`, ans, kind: 'int', wrong: [V - (up ? n : -n) * L1, V + L1, V], steps: ['λ is the change for each 1 on the rule\'s number', `${V} ${up ? '+' : '−'} ${n} × ${br(L1)} = ${ans}`], sim: () => { let s = V; for (let i = 0; i < n; i++) s += up ? L1 : -L1; return s; } };
  });
  skill('ineq', 'iq_state', 'Binding or slack?', () => {
    if (Math.random() < .5) { const b = ri(1, 3), q = ri(3, 12); let c; do c = ri(2, 16); while (c === q); return { text: `Profit is ${terms([[2 * b * q, 'Q'], [-b, 'Q²']])}, and you can make at most ${c}. Is the limit binding or slack?`, options: BS, ans: c < q ? 0 : 1, kind: 'choice', cap: [x => 2 * b * q * x - b * x * x, c], steps: [`No limit: ${2 * b * q} − ${2 * b}Q = 0, so Q = ${q}`, c < q ? `${q} is over ${c}, so it binds. λ = ${2 * b * q} − ${2 * b} × ${c} = ${2 * b * (q - c)}` : `${q} is under ${c}, so it's slack and λ = 0`] }; }
    const A = ri(2, 9), B = ri(2, 9); let c; do c = ri(3, 20); while (c === A + B);
    return { text: `Maximise ${terms([[2 * A, 'x'], [-1, 'x²'], [2 * B, 'y'], [-1, 'y²']])} with x + y ≤ ${c}. Is the rule binding or slack?`, options: BS, ans: c < A + B ? 0 : 1, kind: 'choice', steps: [`No rule: x = ${A}, y = ${B}, total ${A + B}`, c < A + B ? `More than ${c}, so it binds` : `Under ${c}, so it's slack and λ = 0`] };
  });
  skill('ineq', 'iq_two', 'At most, with two letters', () => {
    const A = ri(4, 12), B = ri(4, 12), bind = Math.random() < .7, k = ri(1, 3), c = bind ? A + B - 2 * k : A + B + ri(1, 5), lam = Math.random() < .4, x = bind ? A - k : A, ans = lam ? (bind ? 2 * k : 0) : x;
    const V = d => top(u => { const y = Math.min(B, d - u); return 2 * A * u - u * u + 2 * B * y - y * y; }, 0, A + 1);
    return { text: `Maximise ${terms([[2 * A, 'x'], [-1, 'x²'], [2 * B, 'y'], [-1, 'y²']])} with x + y ≤ ${c}. What is ${lam ? 'λ' : 'x'}?`, ans, kind: 'int', wrong: lam ? [k, c, 2 * A, 2 * k] : [A, B - k, B, c / 2],
      steps: bind ? [`No rule: x = ${A}, y = ${B}, total ${A + B}. Over ${c}, so it binds`, `${2 * A} − 2x = ${2 * B} − 2y = λ, with x + y = ${c}`, `x = ${x}, y = ${B - k}, λ = ${2 * k}`] : [`No rule: x = ${A}, y = ${B}, total ${A + B}`, `That's under ${c}, so the rule is slack. Stop there: x = ${A}, λ = 0`],
      sim: () => lam ? (V(c + .02)[1] - V(c - .02)[1]) / .04 : Math.round(V(c)[0] * 500) / 500 };
  });
  skill('ineq', 'iq_neg', 'Corners', () => {
    let a, b, p, q, M, x2, y2;
    do { a = ri(0, 9); b = ri(0, 9); p = ri(1, 3); q = ri(1, 3); M = p * q * ri(1, 8); x2 = M - p * b + q * a; y2 = M + p * b - q * a; } while (a + b === 0 || !x2 || !y2 || (x2 > 0 && y2 > 0 && (x2 % (2 * p) || y2 % (2 * q) || Math.random() < .5)));
    const f = (x, y) => x * y + a * x + b * y, inner = x2 > 0 && y2 > 0, askX = Math.random() < .5, x = inner ? x2 / (2 * p) : x2 < 0 ? 0 : M / p, y = inner ? y2 / (2 * q) : x2 < 0 ? M / q : 0, ans = askX ? x : y;
    const lk = (P, Q) => F(P, Q).toString().replace('-', '−'), rx = lk(x2, 2 * p), ry = lk(y2, 2 * q);
    return { text: `Maximise ${terms([[1, 'xy'], [a, 'x'], [b, 'y']])} with ${terms([[p, 'x'], [q, 'y']])} = ${M} and x, y ≥ 0. What is ${askX ? 'x' : 'y'}?`, ans, kind: 'int', wrong: [askX ? y : x, 0, askX ? M / p : M / q, Math.abs(askX ? x2 / (2 * p) : y2 / (2 * q))],
      steps: [`Link: (${a ? `y + ${a}` : 'y'})/${p} = (${b ? `x + ${b}` : 'x'})/${q}`, `With the rule that gives x = ${rx}, y = ${ry}`, inner ? 'Neither is negative, so that\'s the answer' : `One is negative, so compare corners: (${M / p}, 0) gives ${a * M / p}, (0, ${M / q}) gives ${b * M / q}`].concat(inner ? [] : [`So x = ${x}, y = ${y}`]),
      sim: () => { const u = top(v => f(v, (M - p * v) / q), 0, M / p)[0]; return Math.round((askX ? u : (M - p * u) / q) * 200) / 200; } };
  });
  skill('ineq', 'iq_lin', 'Best value per £1', () => {
    let a, b, p, q; do { a = ri(1, 9); b = ri(1, 9); p = ri(1, 6); q = ri(1, 6); } while (a * q === b * p); const M = p * q * ri(1, 5), X = a * M / p, Y = b * M / q, v = Math.random() < .6, xx = X > Y, ans = v ? Math.max(X, Y) : xx ? M / p : M / q;
    return { text: `Maximise ${terms([[a, 'x'], [b, 'y']])} with ${terms([[p, 'x'], [q, 'y']])} = ${M} and x, y ≥ 0. ${v ? 'What is the best value?' : `How many do you buy of the one you choose?`}`, ans, kind: 'int', wrong: v ? [Math.min(X, Y), (X + Y) / 2, X + Y] : [xx ? M / q : M / p, Math.max(X, Y), M],
      steps: [`Per £1: x gives ${F(a, p)}, y gives ${F(b, q)}`, `All on ${xx ? 'x' : 'y'}: ${xx ? M / p : M / q} of them`, `Value ${Math.max(X, Y)} (all on the other: ${Math.min(X, Y)})`], sim: () => { let best = -1, n = 0; for (let i = 0; i <= 2000; i++) { const x = M / p * i / 2000, y = (M - p * x) / q, s = a * x + b * y; if (s > best + 1e-9) { best = s; n = Math.max(x, y); } } return v ? best : n; } };
  });
  skill('ineq', 'iq_kind', 'Max or min along the line?', () => {
    const M = 2 * ri(1, 5); let a, b, c, k, x; do { a = ri(-3, 3); c = ri(-3, 3); b = ri(-6, 6); k = a - b + c; x = k ? (2 * c - b) / (2 * k) : 9; } while (!(x >= 0 && x <= 1) || Math.abs(x * M - Math.round(x * M)) > 1e-9 || (x % 1 === 0 && Math.random() < .8)); x = Math.round(x * M) / M; const y = 1 - x, D = 4 * a * c - b * b;
    return { text: `f = ${terms([[a, 'x²'], [b, 'xy'], [c, 'y²']])} with x + y = ${M}. Lagrange gives (${Math.round(x * M)}, ${Math.round(y * M)}). What is it?`, options: ['A max', 'A min'], ans: k < 0 ? 0 : 1, kind: 'choice', line: [u => a * u * u + b * u * (M - u) + c * (M - u) ** 2, Math.round(x * M)],
      steps: [`Put y = ${M} − x. The x² part becomes ${br(a)} − ${br(b)} + ${br(c)} = ${m(k)}`, `F'' = ${m(2 * k)}, so ${k < 0 ? 'a cap: a max' : 'a cup: a min'}`].concat(D < 0 ? ['f on its own is neither, but you only walk along the line'] : []) };
  });

  // ================================================================ Maths B: total derivative, envelope, homogeneous
  after('ineq', { id: 'env', mod: 'Maths B', name: 'Total Change and Scaling', tag: 'Knock-on effects, and what you can ignore',
    lesson: `
<ul>
<li><b>Total derivative:</b> z = f(x, y), both moving with t. dz/dt = fx × x' + fy × y'.</li>
<li><b>t in there directly too?</b> Add its own partial, ft.</li>
<li><b>Multiplier:</b> Y = C(Y) + I + G gives dY/dG = 1/(1 − C').</li>
<li><b>Envelope theorem:</b> to see how the <b>best</b> value changes with a letter you don't choose, take the partial in that letter and put in the best x. Nothing else.</li>
<li><b>Straight-line estimate:</b> f(x) ≈ f(a) + f'(a)(x − a). Better: add ½f''(a)(x − a)².</li>
<li><b>Near 0:</b> eˣ ≈ 1 + x + x²/2 and ln(1 + x) ≈ x − x²/2.</li>
<li><b>Homogeneous of degree k:</b> f(tx, ty) = tᵏ f(x, y).</li>
<li><b>Returns to scale:</b> k &gt; 1 increasing, k = 1 constant, k &lt; 1 decreasing.</li>
<li><b>Euler:</b> x fx + y fy = k f.</li>
</ul>` });
  L.env = [
    { t: 'Two routes for one change', h: `
<p>z depends on x and y. But x and y both depend on time, t. How fast does z change?</p>
<p>t reaches z by <b>two routes</b>, so add them up:</p>
<pre>dz/dt = fx × dx/dt + fy × dy/dt
        route by x   route by y</pre>
<p>Try z = xy with x = t² and y = 3t, at t = 2. There x = 4 and y = 6:</p>
<pre>fx = y = 6     dx/dt = 2t = 4
fy = x = 4     dy/dt = 3

6 × 4 + 4 × 3 = 36</pre>
<p>Check it by putting t in first: z = 3t³, so 9t² = 36. Same.</p>
<p>In real life: revenue is price × quantity. If both are drifting, revenue moves for two reasons.</p>`,
      q: Q('z = xy, with x = 2t and y = t + 1. What is dz/dt at t = 3?', 14, 'int', 'x = 6, y = 4. y × 2 + x × 1 = 8 + 6 = 14.') },
    { t: 'When t is in there itself', h: `
<p>Sometimes t gets in directly as well. Output from workers, with technology that improves over time:</p>
<pre>Q = t × L²,   L = 2t + 1</pre>
<p>Now there are two routes again: straight in, and through L.</p>
<pre>dQ/dt = Qt   +  QL × dL/dt
      = L²   +  2tL × 2</pre>
<p>At t = 1, L = 3: 9 + 6 × 2 = 21.</p>
<p>The first bit, Qt, is the <b>partial</b>: t moves, L frozen. The whole thing is the <b>total</b>: L is allowed to react.</p>
<p><b>The trap:</b> stopping at the partial, 9. That ignores the extra workers.</p>`,
      q: Q('Q = tL, with L = t². What is dQ/dt at t = 2? (Add both routes.)', 12, 'int', 'Direct: L = 4. Through L: t × 2t = 2 × 4 = 8. Total 12. Check: Q = t³, 3t² = 12.') },
    { t: 'The multiplier', h: `
<p>Income is what gets spent, and spending depends on income:</p>
<pre>Y = C(Y) + I + G</pre>
<p>The government raises G by 1. Differentiate both sides, remembering that Y moves too:</p>
<pre>dY/dG = C' × dY/dG + 1
dY/dG × (1 − C') = 1
dY/dG = 1/(1 − C')</pre>
<p>If people spend 80p of each extra £1, C' = 0.8 and the multiplier is 1/0.2 = <b>5</b>.</p>
<p>It's bigger than 1 because the first £1 becomes someone's income, they spend 80p, and round it goes: 1 + 0.8 + 0.64 + ...</p>
<p>With imports, a slice m leaves the country each round: 1/(1 − C' + m).</p>
<p>We never needed to know what C looks like, just its slope. That's the point of doing it this way.</p>`,
      q: Q('C\' = 0.75. G rises by 10. How much does Y rise?', 40, 'int', '1/(1 − 0.75) = 4, and 4 × 10 = 40.') },
    { t: 'The envelope theorem', h: `
<p>A firm picks q to make pq − q² as big as possible. The price p isn't its choice. If p goes up a little, how much does its <b>best</b> profit go up?</p>
<p>The long way: q = p/2, best profit p²/4, slope p/2.</p>
<p>The short way: differentiate the profit in p, <b>treating q as frozen</b>:</p>
<pre>partial in p of pq − q²  =  q
at the best q:              p/2</pre>
<p>Same answer. But q does change when p changes. Why can we ignore it?</p>
<p><b>Because you're at the top of the hill.</b> It's flat there, so a small move in q changes profit by nothing. Only the direct effect is left.</p>
<p>In the picture, each fixed q is a straight line. The best profit curve sits on top of all of them and just touches each one.</p>`,
      q: Q('Profit is pq − q², with q chosen to be best. At p = 10, how fast does the best profit rise with p?', 5, 'int', 'The partial in p is q, and the best q is p/2 = 5.') },
    { t: 'Using it', h: `
<p>Three steps: find the best x, take the partial in the other letter, put the best x in.</p>
<p>A firm hires L workers at wage w: profit = 12√L − wL. What does a higher w do to the best profit, at w = 2?</p>
<pre>1. best L:  6/√L = 2  →  L = 9
2. partial in w:  −L
3. put it in:     −9</pre>
<p>£1 on the wage costs about £9, one for each worker you have. That makes sense.</p>
<p>If the letter shows up in two places, take the partial of all of it. f = rx − x² + 3r²:</p>
<pre>best x = r/2
partial in r:  x + 6r
at r = 2:      1 + 12 = 13</pre>
<p>A fixed cost doesn't matter here. It has no p, w or r in it, so it disappears.</p>
<p><b>The trap:</b> the partial is in the letter you <b>don't</b> choose. In the one you do choose, it's 0.</p>`,
      q: Q('Profit = 8√L − wL, with L chosen to be best. At w = 2, how fast does best profit change with w?', -4, 'int', '4/√L = 2 gives √L = 2, L = 4. The partial in w is −L = −4.') },
    { t: 'Good guesses near a point', h: `
<p>What's √4.4 without a calculator? You know √4 = 2, and near 4 the curve is almost its tangent line.</p>
<pre>f(x) ≈ f(a) + f'(a) × (x − a)

√4.4 ≈ 2 + ¼ × 0.4 = 2.1</pre>
<p>Really it's 2.098. Good, because 4.4 is close to 4.</p>
<p>For better, add the bend:</p>
<pre>+ ½ f''(a) × (x − a)²</pre>
<p>Around 0, two are worth knowing by heart:</p>
<pre>eˣ       ≈ 1 + x + x²/2
ln(1+x)  ≈ x − x²/2</pre>
<p>Just the first step of the ln one says a 3% rise is about 0.03 in logs. That's also why the real interest rate is roughly the normal rate <b>minus</b> expected inflation.</p>
<p><b>The trap:</b> forgetting the ½ on the squared part.</p>`,
      q: Q('Use the straight-line estimate at 9 to guess √9.6.', 3.1, 'num', 'The slope at 9 is 1/(2 × 3) = 1/6. So 3 + 0.6/6 = 3.1. (Really 3.098.)', { tol: 6e-4 }) },
    { t: 'Double everything', h: `
<p>A bakery doubles its ovens and its staff. Does it get double the bread? Put t in front of both and see what comes out:</p>
<pre>Q = K × L²
(tK) × (tL)² = t³ × K L²</pre>
<p>A t³ comes out, so it's <b>homogeneous of degree 3</b>. Doubling both gives 2³ = 8 times the bread.</p>
<pre>degree over 1:   increasing returns
degree 1:        constant returns
degree under 1:  decreasing returns</pre>
<p>For KᵃLᵇ just <b>add the powers</b>. K^0.3 × L^0.7 has degree 1.</p>
<p>Every term must give the <b>same</b> power of t. x² + xy works, degree 2. x² + y doesn't, so it's not homogeneous. Nor is xy + 1.</p>
<p><b>The trap:</b> a divide subtracts. x³/y has degree 2, and y/x has degree 0.</p>`,
      q: Q('What degree is f = x²y + 5xy²?', 3, 'int', 'x²y gives t³ and xy² gives t³. Both the same, so degree 3.') },
    { t: 'What the degree buys you', h: `
<p><b>Euler's theorem.</b> If f has degree k:</p>
<pre>x × fx + y × fy = k × f</pre>
<p>Try f = xy at (2, 5). fx = 5, fy = 2, so 2 × 5 + 5 × 2 = 20. And k × f = 2 × 10 = 20.</p>
<p>In economics: with constant returns, k = 1. Pay every input its marginal product and it uses up <b>exactly</b> all the output. Nothing left over.</p>
<p><b>The partials drop one degree</b>, to k − 1. So in fx/fy the t's cancel: the slope is the same at (1, 2), (2, 4) and (10, 20). It only cares about the <b>ratio</b> y/x.</p>
<p>That's why a Cobb-Douglas consumer who gets twice the money buys the same mix, just double.</p>
<p>Any f whose level curves scale up like that is <b>homothetic</b>. Every homogeneous function is one, but not the other way round: xy + 1 is homothetic and not homogeneous.</p>`,
      q: Q('f has constant returns. At K = 4, L = 6, output is 40 and fK = 4. What is fL?', 4, 'int', '4 × 4 + 6 × fL = 1 × 40, so 6 fL = 24 and fL = 4.') },
  ];

  const dnum = (f, x, h = 1e-4) => (f(x + h) - f(x - h)) / (2 * h);
  skill('env', 'ev_total', 'The total derivative', () => {
    const T = ri(1, 3), path = () => { if (Math.random() < .3) { const c = ri(0, 4); return { s: terms([[1, 't²'], [c, '']]), f: t => t * t + c, d: t => 2 * t }; } const a = nz(-3, 4), c = ri(-4, 6); return { s: a < 0 && c > 0 ? terms([[c, ''], [a, 't']]) : terms([[a, 't'], [c, '']]), f: t => a * t + c, d: () => a }; };
    const X = path(), Y = path(), a = ri(1, 4), b = ri(1, 4), Z = pick([
      { s: terms([[a, 'xy']]), f: (x, y) => a * x * y, x: (x, y) => a * y, y: x => a * x },
      { s: terms([[a, 'x²'], [b, 'y']]), f: (x, y) => a * x * x + b * y, x: x => 2 * a * x, y: () => b },
      { s: terms([[1, 'x²'], [1, 'y²']]), f: (x, y) => x * x + y * y, x: x => 2 * x, y: (x, y) => 2 * y },
      { s: 'x²y', f: (x, y) => x * x * y, x: (x, y) => 2 * x * y, y: x => x * x }]);
    const x = X.f(T), y = Y.f(T), p = Z.x(x, y), q = Z.y(x, y), dx = X.d(T), dy = Y.d(T), ans = p * dx + q * dy + 0;
    return { text: `z = ${Z.s}, with x = ${X.s} and y = ${Y.s}. What is dz/dt at t = ${T}?`, ans, kind: 'int', wrong: [p * dx, q * dy, p + q, Z.f(x, y)], steps: [`At t = ${T}: x = ${m(x)}, y = ${m(y)}, x' = ${m(dx)}, y' = ${m(dy)}`, `fx = ${m(p + 0)}, fy = ${m(q + 0)}`, `${br(p + 0)} × ${br(dx)} + ${br(q + 0)} × ${br(dy)} = ${m(ans)}`], sim: () => dnum(t => Z.f(X.f(t), Y.f(t)), T) };
  });
  skill('env', 'ev_direct', 'Direct and through', () => {
    const T = ri(1, 3), a = ri(1, 4), c = ri(0, 5), n = pick([1, 2]), k = ri(1, 3), add = Math.random() < .4, l = a * T + c, f = add ? (t, x) => k * t * t + x ** n : (t, x) => k * t * x ** n, S = n === 2 ? 'L²' : 'L';
    const dir = add ? 2 * k * T : k * l ** n, thr = (add ? 1 : k * T) * (n === 2 ? 2 * l : 1), ans = dir + thr * a, tot = Math.random() < .75;
    return { text: `Q = ${add ? terms([[k, 't²'], [1, S]]) : terms([[k, 't' + S]])}, with L = ${terms([[a, 't'], [c, '']])}. At t = ${T}, what is the ${tot ? 'total derivative dQ/dt' : 'partial derivative Qt (L frozen)'}?`, ans: tot ? ans : dir, kind: 'int', wrong: tot ? [dir, thr * a, dir + thr] : [ans, thr, thr * a],
      steps: [`L = ${l} and L' = ${a}`, `Direct (L frozen): ${dir}`].concat(tot ? [`Through L: ${thr} × ${a} = ${thr * a}`, `Total: ${ans}`] : ['Frozen means you stop there']), sim: () => tot ? dnum(t => f(t, a * t + c), T) : dnum(t => f(t, l), T) };
  });
  skill('env', 'ev_mult', 'The multiplier', () => {
    const t = ri(0, 2), c = pick([50, 60, 75, 80, 90]), dG = pick([1, 2, 5, 10, 20]);
    let left, s, st; // left = what leaks out of each £1, in hundredths
    if (t === 0) { left = 100 - c; s = `Y = C(Y) + I + G, and C' = ${c / 100}.`; st = `1/(1 − ${c / 100})`; }
    else if (t === 1) { const M = pick([10, 15, 20, 30].filter(x => x < c)); left = 100 - c + M; s = `Y = C(Y) + I + G − M(Y). C' = ${c / 100} and M' = ${M / 100}.`; st = `1/(1 − ${c / 100} + ${M / 100})`; }
    else { const x = pick([20, 25, 40, 50]); left = 100 - c * (100 - x) / 100; s = `Y = C + I + G. People spend ${c / 100} of each extra £1 they keep after tax, and tax takes ${x}%.`; st = `1/(1 − ${c / 100} × ${(100 - x) / 100})`; }
    const mu = 100 / left;
    return { text: `${s} G rises by ${dG}. How much does Y rise?`, ans: dG * mu, kind: 'num', wrong: [mu, dG, dG * 100 / c, dG * 100 / (100 - c), dG * c / 100], steps: [`Differentiate both sides in G and collect dY/dG`, `Multiplier: ${st} = ${dec(mu)}`, `× ${dG} = ${dec(dG * mu)}`], sim: () => { let r = dG, s = 0; for (let i = 0; i < 600; i++) { s += r; r *= 1 - left / 100; } return s; } };
  });
  skill('env', 'ev_env', 'The envelope theorem', () => {
    const t = ri(0, 3), fc = ri(1, 9) * 5; let s, V, ans, w, st, at, l;
    if (t === 0) { const b = ri(1, 3), q = ri(1, 9), p = 2 * b * q; l = 'p'; at = p; s = `pq − ${b === 1 ? '' : b}q² − ${fc}, with q chosen`; V = P => top(q => P * q - b * q * q, 0, 40)[1]; ans = q; w = [p, p * q - b * q * q - fc, 2 * b]; st = [`Best q: p = ${2 * b}q, so q = ${q}`, `Partial in p: q`, `${q}. (The ${fc} has no p in it)`]; }
    else if (t === 1) { const r = ri(1, 6), p = r * r; l = 'p'; at = p; s = 'pq − q³/3, with q chosen'; V = P => top(q => P * q - q ** 3 / 3, 0, 12)[1]; ans = r; w = [p, 2 * r, p * r]; st = [`Best q: p = q², so q = ${r}`, 'Partial in p: q', String(r)]; }
    else if (t === 2) { const k = nz(-2, 3), R = 2 * ri(1, 5); l = 'r'; at = R; s = `${terms([[1, 'rx'], [-1, 'x²'], [k, 'r²']])}, with x chosen`; V = r => top(x => r * x - x * x, 0, 12)[1] + k * r * r; ans = R / 2 + 2 * k * R; w = [2 * k * R, R / 2, R + 2 * k * R]; st = [`Best x: r − 2x = 0, so x = ${R / 2}`, `Partial in r: ${terms([[1, 'x'], [2 * k, 'r']])}`, `${R / 2} ${k < 0 ? '−' : '+'} ${2 * Math.abs(k) * R} = ${m(ans)}`]; }
    else { const W = ri(1, 5), k = ri(1, 5), p = 2 * W * k; l = 'w'; at = W; s = `${p}√L − wL, with L chosen`; V = w => top(L => p * Math.sqrt(L) - w * L, 0, 60)[1]; ans = -k * k; w = [k * k, -W, -k]; st = [`Best L: ${p / 2}/√L = ${W}, so √L = ${k} and L = ${k * k}`, 'Partial in w: −L', m(ans)]; }
    return { text: `Profit = ${s} to make it as big as possible. At ${l} = ${at}, how fast does the best profit change with ${l}?`, ans, kind: 'int', wrong: w, steps: st, sim: () => (V(at + .002) - V(at - .002)) / .004 };
  });
  skill('env', 'ev_guess', 'Good guesses near a point', () => {
    const t = ri(0, 3), bent = t > 1 || t === 1 && Math.random() < .4, d = pick([.1, .2, .3, .4]); let s, f, a, x;
    if (t === 0) { const r = pick([2, 4, 5, 10]); a = r * r; s = '√x'; f = [r, 1 / (2 * r)]; }
    else if (t === 1) { a = ri(1, 4); s = 'x³'; f = [a ** 3, 3 * a * a, 6 * a]; }
    else if (t === 2) { a = 0; s = 'eˣ'; f = [1, 1, 1]; }
    else { a = 0; s = 'ln(1 + x)'; f = [0, 1, -1]; }
    x = a + d; const lin = f[0] + f[1] * d, ans = lin + (bent ? f[2] / 2 * d * d : 0), g0 = { '√x': Math.sqrt, 'x³': v => v ** 3, 'eˣ': Math.exp, 'ln(1 + x)': v => Math.log(1 + v) }[s];
    return { text: `f = ${s}. Use the ${bent ? 'quadratic estimate (slope and bend)' : 'straight-line estimate'} at x = ${a} to guess f(${dec(x, 1)}). Give the estimate, not the exact value.`, ans: +ans.toFixed(6), kind: 'num', tol: 6e-4, wrong: [lin, bent ? lin + f[2] * d * d : f[0] + d, bent ? lin - f[2] / 2 * d * d : f[0] + 2 * f[1] * d],
      steps: [`f(${a}) = ${f[0]} and f'(${a}) = ${dec(f[1], 4)}${bent ? `, f''(${a}) = ${m(f[2])}` : ''}`, `${f[0]} + ${dec(f[1], 4)} × ${d}${bent ? ` ${f[2] < 0 ? '−' : '+'} ½ × ${Math.abs(f[2])} × ${d}²` : ''} = ${dec(ans, 5)}`, `(Exact: ${dec(g0(x), 5)})`],
      sim: () => { const h = .01, s1 = (g0(a + h) - g0(a - h)) / (2 * h), s2 = (g0(a + h) - 2 * g0(a) + g0(a - h)) / (h * h); return g0(a) + s1 * d + (bent ? s2 / 2 * d * d : 0); } };
  });
  skill('env', 'ev_deg', 'What degree?', () => {
    const t = ri(0, 3); let s, f, k, st, w;
    if (t === 0) { const a = ri(1, 9), b = ri(1, 9); s = `K^${a / 10} × L^${b / 10}`; f = (x, y) => x ** (a / 10) * y ** (b / 10); k = (a + b) / 10; w = [a * b / 100, a / 10, b / 10]; st = [`Add the powers: ${a / 10} + ${b / 10} = ${k}`]; }
    else if (t === 1) { const n = ri(2, 5), i = ri(0, n - 1), j = ri(i + 1, n), c = ri(2, 6), mon = (p, q) => (p ? 'x' + SUP[p] : '') + (q ? 'y' + SUP[q] : ''); s = `${mon(n - i, i)} + ${c}${mon(n - j, j)}`; f = (x, y) => x ** (n - i) * y ** i + c * x ** (n - j) * y ** j; k = n; w = [2 * n, n - 1, n + 1]; st = [`Every term has powers adding to ${n}`, `So t${n === 1 ? '' : SUP[n]} comes out`]; }
    else if (t === 2) { const a = ri(1, 5), b = ri(1, 4); s = `x${SUP[a]}/y${SUP[b]}`; f = (x, y) => x ** a / y ** b; k = a - b; w = [a + b, b - a, a]; st = [`Dividing subtracts: ${a} − ${b} = ${m(k)}`]; }
    else { const n = ri(1, 3), r = ri(2, 4), v = ri(2, 9), x = ri(1, 5), y = ri(1, 5), ans = v * r ** n; return { text: `f is homogeneous of degree ${n}, and f(${x}, ${y}) = ${v}. What is f(${r * x}, ${r * y})?`, ans, kind: 'int', wrong: [v * r, v * n * r, v + r ** n, v * r ** (n + 1)], steps: [`Both inputs × ${r}, so f is × ${r}${n > 1 ? SUP[n] : ''} = ${r ** n}`, `${v} × ${r ** n} = ${ans}`], sim: () => { let s = v; for (let i = 0; i < n; i++) s *= r; return s; } }; }
    return { text: `What degree is f = ${s}?`, ans: k, kind: 'num', wrong: w, steps: st, sim: () => Math.log(f(3 * 1.7, 2 * 1.7) / f(3, 2)) / Math.log(1.7) };
  });
  const RTS = ['Increasing', 'Constant', 'Decreasing'];
  skill('env', 'ev_rts', 'Returns to scale', () => {
    const t = ri(0, 2); let s, f, a, b, why;
    if (t < 2) { const want = ri(0, 2); do { a = ri(1, 9); b = ri(1, 9); } while (Math.sign(10 - a - b) !== want - 1); const A = ri(2, 20); s = `${A} × K^${a / 10} × L^${b / 10}`; f = (K, l) => A * K ** (a / 10) * l ** (b / 10); why = [`Add the powers: ${(a + b) / 10}`, `The ${A} in front changes nothing`]; }
    else { const p = pick([[(K, l) => K * l, 'KL', 2], [(K, l) => Math.sqrt(K * l), '√(KL)', 1], [(K, l) => Math.sqrt(K) + Math.sqrt(l), '√K + √L', .5], [(K, l) => 2 * K + 5 * l, '2K + 5L', 1], [(K, l) => K * K / l, 'K²/L', 1], [(K, l) => K * K + K * l, 'K² + KL', 2], [(K, l) => Math.min(K, l), 'min(K, L)', 1], [(K, l) => (K * l) ** (1 / 3), '(KL)^(1/3)', 2 / 3]]); [f, s] = p; why = [`Replace K, L by tK, tL: t${p[2] === 1 ? '' : `^${p[2] === 2 / 3 ? '(2/3)' : p[2]}`} comes out`]; }
    const r = f(2 * 3, 2 * 5) / f(3, 5), ans = r > 2 + 1e-9 ? 0 : r < 2 - 1e-9 ? 2 : 1;
    return { text: `Q = ${s}. Returns to scale?`, options: RTS, ans, kind: 'choice', steps: [...why, `Doubling both gives ${dec(r, 2)} times the output: ${RTS[ans].toLowerCase()}`] };
  });
  skill('env', 'ev_euler', 'Euler\'s theorem', () => {
    const k = ri(1, 3); let K, l, fk, fl, V; do { K = ri(1, 9); l = ri(1, 9); fk = ri(1, 9); fl = ri(1, 9); V = (K * fk + l * fl) / k; } while (!Number.isInteger(V)); const t = ri(0, 2), ret = k === 1 ? 'constant returns (degree 1)' : `degree ${k}`;
    const ans = [fl, V, k][t];
    return { text: t === 2 ? `f is homogeneous. At (${K}, ${l}), f = ${V}, fx = ${fk} and fy = ${fl}. What is its degree?` : `f has ${ret}. At (${K}, ${l}), ${t ? `fx = ${fk} and fy = ${fl}. What is f` : `f = ${V} and fx = ${fk}. What is fy`}?`, ans, kind: 'int', wrong: [[V - K * fk, (V - K * fk) / l, fk], [V * k, fk + fl, V * k * k], [k + 1, k - 1, k + 2]][t].filter(x => Number.isInteger(x) && x >= 0),
      steps: ['x fx + y fy = k f', `${K} × ${fk} + ${l} × ${t ? fl : 'fy'} = ${t === 2 ? 'k' : k} × ${t === 1 ? 'f' : V}`, `So ${['fy', 'f', 'k'][t]} = ${ans}`],
      sim: () => { const al = K * fk / V, be = l * fl / V, A = V / (K ** al * l ** be), h = (x, y) => A * x ** al * y ** be; return t === 0 ? dnum(y => h(K, y), l) : t === 1 ? (K * fk + l * fl) / k : Math.log(h(2 * K, 2 * l) / h(K, l)) / Math.LN2; } };
  });

  g.PIC.PICS.ineq = {
    'Binding or slack': { try: 'Slide the limit up from 1. The best point climbs with it, until 6. After that the limit moves and the best point stays put.',
      ctl: [{ label: 'You can make at most', min: 1, max: 10, val: 3, unit: '' }],
      draw: ([c]) => { const f = q => 12 * q - q * q, X = q => 24 + q * 24, Y = v => 160 - v * 3.7, q = Math.min(c, 6), lam = 12 - 2 * q;
        return [svg(ln(X(0), Y(0), X(12), Y(0), 'var(--line)', 1) + curve(f, 0, 12, X, Y, 'var(--line)') + curve(f, 0, c, X, Y, 'var(--acc)') + `<g stroke-dasharray="4 5">${ln(X(c), 8, X(c), Y(0), 'var(--mut)', 2)}</g><circle cx="${X(q).toFixed(1)}" cy="${Y(f(q)).toFixed(1)}" r="7" fill="var(--hot)"/>` + txt(X(c) + (c > 7 ? -6 : 6), 18, `limit ${c}`, c > 7 ? 'end' : 'start') + txt(X(6), Y(0) + 15, 'Q = 6', 'middle'), 'The profit curve 12Q minus Q squared, with a movable limit on Q'),
          `λ = ${lam}`, c < 6 ? `Binding. You make ${q}, profit ${f(q)}. A slightly higher limit is worth about ${lam} per unit.` : c === 6 ? 'Exactly what you want anyway. More room is worth nothing.' : `Slack. You make 6, profit 36, and leave ${c - 6} unused. More room is worth nothing.`]; } },
  };
  g.PIC.PICS.env = {
    'The envelope theorem': { try: 'Change q. Each q gives a straight line that touches the curve at one price only, p = 2q. Everywhere else, that q is the wrong choice.',
      ctl: [{ label: 'Stick with q =', min: 1, max: 5, val: 2, unit: '' }],
      draw: ([q]) => { const X = p => 24 + p * 25, Y = v => 150 - v * 5, l = p => p * q - q * q, lo = Math.max(0, (q * q - 4) / q), hi = Math.min(11, (q * q + 29) / q);
        return [svg(ln(X(0), Y(0), X(11.4), Y(0), 'var(--line)', 1) + curve(p => p * p / 4, 0, 10.7, X, Y, 'var(--acc)') + ln(X(lo), Y(l(lo)), X(hi), Y(l(hi)), 'var(--mut)', 3) + `<circle cx="${X(2 * q)}" cy="${Y(q * q)}" r="7" fill="var(--hot)"/>` + txt(12, 16, 'best profit, p²/4', 'start', 'var(--acc)') + txt(12, 32, `q stuck at ${q}`) + txt(X(11.4), Y(0) + 15, 'price p', 'end'), 'The best profit curve, and the straight profit line for one fixed quantity touching it'),
          `Slope at p = ${2 * q}: ${q}`, `At p = ${2 * q} the best q is ${q}, so the line and the curve touch and have the same slope. That's why you can freeze q.`]; } },
  };
})(typeof window !== 'undefined' ? window : globalThis);
