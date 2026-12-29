'use strict';
// Uni maths, more Maths B: convex and concave with global max/min. Loads after uni-a2.js; the first Maths B topic is in uni.js.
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
})(typeof window !== 'undefined' ? window : globalThis);
