'use strict';
// Uni maths, Maths A part two: constrained optimisation. Loads after uni.js and adds to its list.
(function (g) {
  const { F, ri, pick, lcm } = g.U, L = g.LESSONS, { skill, Q, MC, m, terms, W, H, svg, txt, ln, curve } = g.UNIKIT;

  const add = u => g.UNI.splice(g.UNI.map(x => x.mod).lastIndexOf(u.mod) + 1, 0, u); // keep each module's topics together
  add({ id: 'lag', mod: 'Maths A', name: 'Constrained Optimisation', tag: 'The best point you\'re allowed to reach',
    lesson: `
<ul>
<li><b>Objective f:</b> what you want big or small. <b>Rule g:</b> what must hold at the answer.</li>
<li><b>Substitution:</b> get one letter alone in the rule, put it into f, differentiate, set to 0.</li>
<li><b>Tangency:</b> fx/fy = gx/gy. That gives a link between x and y. Put the link into the <b>rule</b>.</li>
<li><b>Lagrange:</b> L = f − λ(rule moved to one side). Three derivatives = 0, divide to kill λ, then into the rule.</li>
<li><b>λ:</b> how much the best value rises if the rule's number goes up by 1.</li>
<li><b>xᵃyᵇ:</b> fx/fy = (a/b) × (y/x). Spend a/(a + b) of the budget on x.</li>
<li><b>e^(ax + by):</b> the e cancels. fx/fy = a/b.</li>
<li><b>Max or min?</b> Try a nearby point that still obeys the rule.</li>
<li><b>Squares give ±.</b> Keep both unless you're told x, y &gt; 0.</li>
</ul>` });

  // ================================================================ Maths A: constrained optimisation
  L.lag = [
    { t: 'The best you\'re allowed', h: `
<p>Make xy as big as you can. With no limits you'd just go on for ever. So there's always a <b>rule</b>:</p>
<pre>maximise xy  with  x + y = 12</pre>
<p>Now you have to choose. Try a few:</p>
<pre>x = 2, y = 10  →  20
x = 4, y = 8   →  32
x = 6, y = 6   →  36
x = 9, y = 3   →  27</pre>
<p>Think of £12 to split between two things you like. The thing you want big is the <b>objective</b>, called f. The rule is the <b>constraint</b>, called g.</p>
<p>36 looks best. The next pages find it without guessing.</p>`,
      q: Q('Same rule, x + y = 12. What is xy when x = 7?', 35, 'int', 'The rule forces y = 5. Then 7 × 5 = 35.') },
    { t: 'Way 1: substitute', h: `
<p>The rule lets you get rid of a letter. Then it's a one-letter problem, and you can already do those.</p>
<pre>maximise xy  with  x + y = 12

y = 12 − x
F = x(12 − x) = 12x − x²
F' = 12 − 2x = 0  →  x = 6
y = 12 − 6 = 6,  value 36</pre>
<p>F'' = −2, which is negative, so it's a maximum.</p>
<p>This is the quickest way when a letter comes out easily. When it doesn't, as in x²y + y³ = 12, you need the next page.</p>`,
      q: Q('Maximise xy with 2x + y = 12. What is x?', 3, 'int', 'y = 12 − 2x, so F = 12x − 2x². F\' = 12 − 4x = 0 gives x = 3 (and y = 6).', { sim: once(() => top(x => x * (12 - 2 * x), 0, 6)) }) },
    { t: 'Way 2: where they just touch', h: `
<p>Every point where xy = 27 makes a curve. So does xy = 36. Higher curves are better, and the rule is a line you can't leave.</p>
<p>If a curve <b>crosses</b> the line, you can slide along the line to a better one. At the best point the curve <b>just touches</b>. Move x in the picture and watch.</p>
<p>Touching means <b>same slope</b>. Any curve's slope is −fx/fy, so the minuses cancel:</p>
<pre>fx/fy = gx/gy</pre>
<p>Try max xy with x + 4y = 40:</p>
<pre>f:  fx/fy = y/x
g:  gx/gy = 1/4
link:  y/x = 1/4, so x = 4y
into the rule:  4y + 4y = 40
y = 5, x = 20</pre>
<p><b>The trap</b> is stopping at x = 4y. That's only a link. It has to go back into the <b>rule</b>.</p>`,
      q: Q('Maximise xy with 3x + y = 24. What is x?', 4, 'int', 'y/x = 3/1, so y = 3x. Into the rule: 3x + 3x = 24, so x = 4 (and y = 12).', { sim: once(() => top(x => x * (24 - 3 * x), 0, 8)) }) },
    { t: 'Way 3: Lagrange', h: `
<p>Same idea, but the rule gets glued on with an extra letter, λ (lambda). Move everything in the rule to one side first.</p>
<pre>maximise xy  with  2x + y = 12

L = xy − λ(2x + y − 12)</pre>
<p>Differentiate once for each letter and set each to 0:</p>
<pre>x:  y − 2λ = 0   →  y = 2λ
y:  x − λ = 0    →  x = λ
λ:  2x + y = 12     the rule</pre>
<p>Divide the first by the second and λ cancels: y/x = 2, so y = 2x. Then the rule gives 4x = 12, so x = 3 and y = 6.</p>
<p>That's the touching condition again. Exams often name the method, so use the one they ask for. Some people write + λ(12 − 2x − y). It's the same thing.</p>`,
      q: Q('In that example, what is λ?', 3, 'int', 'x = λ, and x = 3. So λ = 3.') },
    { t: 'What λ is telling you', h: `
<p>In the last example the best value was 3 × 6 = 18, and λ = 3. Now loosen the rule from 12 to 13:</p>
<pre>rule = 12:  best value 18
rule = 13:  best value 21.125</pre>
<p>It went up by about 3. That's λ.</p>
<p><b>λ = how much the best value rises when the rule's number goes up by 1.</b></p>
<p>It's "about" because λ itself shifts a little as you go. In economics it has names:</p>
<ul>
<li><b>Utility with a budget:</b> what one more £1 is worth to you.</li>
<li><b>Cheapest way to make Q:</b> the cost of one more unit, so marginal cost.</li>
</ul>`,
      q: Q('With a budget of £100 your best utility is 40, and λ = 0.5. About what is it with £104?', 42, 'int', '£4 more, each worth about 0.5: 40 + 4 × 0.5 = 42.') },
    { t: 'Powers', h: `
<p>Utility and production often look like xᵃyᵇ. The ratio always tidies up the same way:</p>
<pre>fx/fy = (a/b) × (y/x)</pre>
<p>Try max x²y with x + y = 12:</p>
<pre>(2/1) × (y/x) = 1/1
2y = x
into the rule:  2y + y = 12
y = 4, x = 8</pre>
<p><b>Look at the spending.</b> x took 8 of the 12, which is 2/3. The powers are 2 and 1, and 2/(2 + 1) = 2/3. That always happens:</p>
<pre>spend a/(a + b) of the money on x
spend b/(a + b) of the money on y</pre>
<p>Then divide by the price. It's the fastest way to check an answer. Fractions as powers work just the same.</p>`,
      q: Q('Maximise x^(1/4) × y^(3/4) with 2x + 3y = 40. What is x?', 5, 'int', 'The powers add to 1, so spend 1/4 of 40 = 10 on x. Each one costs 2, so x = 5. (y = 30 ÷ 3 = 10.)', { sim: once(() => top(x => x ** .25 * ((40 - 2 * x) / 3) ** .75, 0, 20)) }) },
    { t: 'e, ±, and max or min', h: `
<p>Optimise e^(2x + y) with xy = 8. It looks nasty, but the e cancels:</p>
<pre>fx = 2 × e^(2x + y)
fy = 1 × e^(2x + y)
fx/fy = 2</pre>
<pre>gx/gy = y/x
link:  y = 2x
rule:  2x² = 8,  x² = 4
x = 2 or x = −2</pre>
<p><b>Don't lose the minus.</b> You get (2, 4) and (−2, −4). If the question says x, y &gt; 0, keep only the first.</p>
<p><b>Max or min?</b> The method doesn't say. Try a neighbour that still obeys the rule. A bigger 2x + y means a bigger e:</p>
<pre>(2, 4):  2x + y = 8
(1, 8):  2x + y = 10
(4, 2):  2x + y = 10</pre>
<p>Both neighbours are bigger, so (2, 4) is a <b>minimum</b>. For utility with a budget you don't need this: it's a max.</p>`,
      q: Q('Minimise x + y with xy = 25 and x, y > 0. What is the smallest value?', 10, 'int', '1 = y/x, so y = x and x² = 25. x = 5, y = 5, and 5 + 5 = 10.', { sim: once(() => { const x = top(v => -(v + 25 / v), .1, 60); return x + 25 / x; }) }) },
    { t: 'Swap a number for a letter', h: `
<p>The second half of the exam question usually swaps one number for a letter and asks you to do it again. <b>First look at where the letter is.</b></p>
<p><b>Just the rule's number?</b> Max xy with x + 4y = a. The slopes haven't changed, so the link is still x = 4y. Only the last step is new:</p>
<pre>8y = a
y = a/8,  x = a/2</pre>
<p><b>Next to an x or y?</b> Optimise e^(px + y) with xy = 8 and p &gt; 0. Now the link changes, so redo it:</p>
<pre>p = y/x,  so y = px
px² = 8,  so x = √(8/p)</pre>
<p>Then put the old number back in as a check. p = 2 gives √4 = 2, the same as the last page.</p>`,
      q: Q('Maximise xy with 3x + y = a. The best x is a ÷ k. What is k?', 6, 'int', 'y = 3x is still the link. 3x + 3x = a, so x = a/6. With a = 24 that\'s 4, as before.') },
  ];

  // top(f, a, b): where f is highest between a and b, by narrowing in. Used to work answers out a second way.
  function top(f, a, b) { for (let i = 0; i < 100; i++) { const p = a + (b - a) / 3, q = b - (b - a) / 3; if (f(p) < f(q)) a = p; else b = q; } return (a + b) / 2; }
  function once(f) { let v; return () => v === undefined ? v = f() : v; }
  const POW = ['', '', '²', '³'], rule = (p, q, r) => `${terms([[p, 'x'], [q, 'y']])} = ${r}`, frac = (a, b) => b === 1 ? String(a) : `${a}/${b}`, per = (k, s) => `${k === 1 ? '' : k}${s}`;

  skill('lag', 'lg_sub', 'Substitute', () => {
    const p = ri(1, 5), q = ri(1, 3), t = ri(1, 5), x = q * t, y = p * t, M = 2 * p * q * t, w = ri(0, 2), ans = [x, y, x * y][w], f = v => v * (M - p * v) / q;
    return { text: `Maximise xy with ${rule(p, q, M)}. What is ${['x', 'y', 'the largest value of xy'][w]}?`, ans, kind: 'int', wrong: w === 2 ? [x + y, M] : [[y, x][w], 2 * ans],
      steps: [`y = ${q === 1 ? '' : '('}${M} − ${per(p, 'x')}${q === 1 ? '' : `)/${q}`}`, `xy = ${q === 1 ? '' : '('}${M}x − ${per(p, 'x²')}${q === 1 ? '' : `)/${q}`}`, `Derivative = 0: ${M} − ${2 * p}x = 0, so x = ${x}`, `y = ${y}, and xy = ${x * y}`],
      sim: once(() => { const v = top(f, 0, M / p); return [v, (M - p * v) / q, f(v)][w]; }) };
  });
  skill('lag', 'lg_link', 'Find the link', () => {
    let a, b, p, q; do { a = ri(1, 3); b = ri(1, 3); p = ri(1, 5); q = ri(1, 5); } while (a === b && p === q);
    const M = 10 * ri(2, 9), ans = F(b * p, a * q);
    return { text: `Maximise x${POW[a]}y${POW[b]} with ${rule(p, q, M)}. The two slopes match when y = kx. What is k?`, ans, kind: 'num', wrong: [F(a * p, b * q), F(a * q, b * p), F(p, q)],
      steps: [`fx/fy = (${a}/${b}) × (y/x)`, `gx/gy = ${p}/${q}`, `Set them equal: y/x = (${p}/${q}) × (${b}/${a}) = ${m(ans)}`, `So y = ${String(ans) === '1' ? 'x' : m(ans) + ' × x'}. Next you'd put that into the rule`],
      sim: once(() => { const x = top(v => a * Math.log(v) + b * Math.log((M - p * v) / q), 1e-6, M / p - 1e-6); return (M - p * x) / q / x; }) };
  });
  skill('lag', 'lg_cd', 'Powers and a budget', () => {
    const [a, b] = pick([[1, 1], [1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2]]), d = a + b, p = ri(1, 5), q = ri(1, 5), s = lcm(p, q) * ri(1, 3), M = d * s, X = Math.random() < .5;
    const x = a * s / p, y = b * s / q, ans = X ? x : y, fr = Math.random() < .5, f = fr ? `x^(${a}/${d}) × y^(${b}/${d})` : `x${POW[a]}y${POW[b]}`, n = X ? a : b, c = X ? p : q;
    return { text: `Maximise ${f} with ${rule(p, q, M)}. What is ${X ? 'x' : 'y'}?`, ans, kind: 'int', wrong: [X ? y : x, F((X ? b : a) * s, c), F(M, c)],
      steps: [`Slopes match: (${a}/${b}) × (y/x) = ${p}/${q}. That always means spending ${a}/${d} on x and ${b}/${d} on y`, `Money on ${X ? 'x' : 'y'}: ${n}/${d} × ${M} = ${n * s}`, `Each one costs ${c}: ${n * s} ÷ ${c} = ${ans}`, `Check the rule: ${p} × ${x} + ${q} × ${y} = ${M}`],
      sim: once(() => { const v = top(u => a * Math.log(u) + b * Math.log((M - p * u) / q), 1e-6, M / p - 1e-6); return X ? v : (M - p * v) / q; }) };
  });
  skill('lag', 'lg_cost', 'Cheapest way', () => {
    const p = ri(1, 5), q = ri(1, 5), t = ri(1, 4), x = q * t, y = p * t, c = x * y, w = ri(0, 2), ans = [x, y, 2 * p * q * t][w], k = F(p, q);
    return { text: `Minimise ${terms([[p, 'x'], [q, 'y']])} with xy = ${c} and x, y > 0. What is ${['x', 'y', 'the smallest value'][w]}?`, ans, kind: 'int', wrong: [w === 2 ? x + y : [y, x][w], c],
      steps: [`fx/fy = ${p}/${q} and gx/gy = y/x`, `Link: y = ${String(k) === '1' ? 'x' : m(k) + ' × x'}`, `Into the rule: ${String(k) === '1' ? '' : m(k) + ' × '}x² = ${c}, so ${String(k) === '1' ? '' : `x² = ${x * x} and `}x = ${x}`, `y = ${y}, and the value is ${p} × ${x} + ${q} × ${y} = ${2 * p * q * t}`],
      sim: once(() => { const v = top(u => -(p * u + q * c / u), 1e-3, 10 * x); return [v, c / v, p * v + q * c / v][w]; }) };
  });
  skill('lag', 'lg_lam', 'What is λ?', () => {
    if (Math.random() < .5) {
      const p = ri(1, 4), q = ri(1, 4), t = ri(2, 6), M = 2 * p * q * t;
      return { text: `Maximise xy with ${rule(p, q, M)}, using L = xy − λ(${terms([[p, 'x'], [q, 'y']])} − ${M}). What is λ?`, ans: t, kind: 'int', wrong: [q * t, p * t, 2 * t],
        steps: [`x: y − ${per(p, 'λ')} = 0, so y = ${per(p, 'λ')}`, `y: x − ${per(q, 'λ')} = 0, so x = ${per(q, 'λ')}`, `Into the rule: ${p} × ${per(q, 'λ')} + ${q} × ${per(p, 'λ')} = ${2 * p * q}λ = ${M}`, `λ = ${t} (with x = ${q * t}, y = ${p * t})`],
        sim: once(() => { const best = R => { const v = top(u => u * (R - p * u) / q, 0, R / p); return v * (R - p * v) / q; }; return (best(M + .5) - best(M - .5)) / 1; }) }; // λ is how fast the best value grows
    }
    const M = 10 * ri(4, 30), V = ri(20, 200), l = pick([.2, .25, .5, 2, 3, 4]), d = l < 1 ? pick([4, 8, 12, 20]) : ri(2, 6), up = Math.random() < .7, s = up ? 1 : -1, ans = F(Math.round((V + s * l * d) * 100), 100);
    return { text: `With a budget of £${M} your best utility is ${V}, and λ = ${l}. The budget becomes £${M + s * d}. About what is your best utility now?`, ans, kind: 'num', tol: .001, wrong: [F(Math.round((V - s * l * d) * 100), 100), V + s * d, F(Math.round((V + s * l) * 100), 100)],
      steps: [`λ is what each extra £1 adds: about ${l}`, `The budget goes ${up ? 'up' : 'down'} by ${d}`, `${V} ${up ? '+' : '−'} ${l} × ${d} = ${m(g.U.dec(ans.v, 2))}`] };
  });
  // [a, b, x, y] with a·x = 2b·y, for e^(ax + by) with x²y = c
  const SQ = []; for (let a = 1; a < 6; a++) for (let b = 1; b < 6; b++) for (let x = 1; x < 7; x++) for (let y = 1; y < 7; y++) if (a * x === 2 * b * y && x * x * y <= 150 && x > 1 && !(a === 4 && b === 3)) SQ.push([a, b, x, y]);
  skill('lag', 'lg_exp', 'e to a power', () => {
    let a, b, x, y; const two = Math.random() < .5;
    if (two) [a, b, x, y] = pick(SQ); else { a = ri(1, 5); b = ri(1, 5); const t = ri(1, 3); x = b * t; y = a * t; }
    const c = two ? x * x * y : x * y, X = Math.random() < .5, k = two ? F(a, 2 * b) : F(a, b), ks = String(k) === '1' ? '' : m(k) + ' × ';
    return { text: `Minimise e^(${terms([[a, 'x'], [b, 'y']])}) with ${two ? 'x²y' : 'xy'} = ${c} and x, y > 0. What is ${X ? 'x' : 'y'}?`, ans: X ? x : y, kind: 'int', wrong: [X ? y : x, X ? 2 * x : 2 * y],
      steps: [`The e cancels: fx/fy = ${a}/${b}`, `gx/gy = ${two ? '2xy/x² = 2y/x' : 'y/x'}`, `Link: y = ${ks}x`, `Into the rule: ${ks}${two ? 'x³' : 'x²'} = ${c}, so x = ${x} and y = ${y}`],
      sim: once(() => { const Y = v => two ? c / v / v : c / v, v = top(u => -(a * u + b * Y(u)), 1e-3, 10 * x); return X ? v : Y(v); }) };
  });
  skill('lag', 'lg_par', 'A letter in the question', () => {
    if (Math.random() < .5) {
      let i, j, p; do { i = ri(1, 3); j = ri(1, 3); p = ri(1, 5); } while ((i + j) * p % i);
      const q = ri(1, 5), k = (i + j) * p / i;
      return { text: `Maximise x${POW[i]}y${POW[j]} with ${rule(p, q, 'a')}. The best x is a ÷ k. What is k?`, ans: k, kind: 'int', wrong: [(i + j) * p, p, F((i + j) * p, j), 2 * p],
        steps: ['a is only the rule\'s number, so the link is the usual one', `Spend ${i}/${i + j} of the budget on x: ${i}a/${i + j}`, `Divide by ${p}: x = ${i === 1 ? '' : i}a/${(i + j) * p}${i > 1 ? ` = a/${k}` : ''}`],
        sim: once(() => 60 / top(v => i * Math.log(v) + j * Math.log((60 - p * v) / q), 1e-6, 60 / p - 1e-6)) };
    }
    const u = ri(2, 6), v = ri(2, 6), n = 6 * ri(2, 6);
    // [objective, rule, does the link change?, why, (fx·gy)/(fy·gx) at a test point as a function of a]
    const [f, r, moves, why, ratio] = pick([
      ['xy', `x + ${v}y = a`, 0, 'a is just the rule\'s number. It vanishes when you differentiate', (a, x, y) => y / x * v],
      [`e^(${u}x + ${v}y)`, 'xy = a', 0, 'a is just the rule\'s number. It vanishes when you differentiate', (a, x, y) => u / v * x / y],
      [`x² + ${u}y²`, 'x + y = a', 0, 'a is just the rule\'s number. It vanishes when you differentiate', (a, x, y) => 2 * x / (2 * u * y)],
      ['xy', `ax + ${v}y = ${n}`, 1, 'a is a price, so it\'s in gx and the slope of the line moves', (a, x, y) => y / x * v / a],
      [`e^(ax + ${v}y)`, `xy = ${n}`, 1, 'a comes down in front when you differentiate, so it\'s in fx', (a, x, y) => a / v * x / y],
      [`x² + ay²`, `x + y = ${n}`, 1, 'fy = 2ay, so a is in the ratio', (a, x, y) => 2 * x / (2 * a * y)],
      [`xᵃy`, `x + ${v}y = ${n}`, 1, 'fx/fy = a × (y/x), so a is in the ratio', (a, x, y) => a * y / x * v],
    ]);
    return { text: `You've optimised ${f} with ${r} for one value of a. Now a changes. What happens to the link between x and y?`, options: ['It stays. Only the last step is new', 'It changes, so redo it'], ans: moves, kind: 'choice', ratio,
      steps: ['The link comes from fx/fy = gx/gy. Is a in there?', why, moves ? 'So the link changes: start again from the slopes' : 'So keep the link and put it into the new rule'] };
  });

  // ================================================================ pictures
  g.PIC.PICS.lag = {
    'Way 2: where they just touch': { try: 'Start at x = 2 and go up. The curve crosses the line in two places until x = 6, where it only touches. Go past 6 and it drops back.',
      ctl: [{ label: 'x, with y = 12 − x', min: 1, max: 11, val: 2, unit: '' }],
      draw: ([x]) => { const y = 12 - x, c = x * y, X = v => 24 + v * 24, Y = v => H - 20 - v * 13.3, dotAt = (a, b, col, r) => `<circle cx="${X(a).toFixed(1)}" cy="${Y(b).toFixed(1)}" r="${r}" fill="${col}"/>`;
        return [svg(ln(X(0), Y(0), X(12.6), Y(0), 'var(--line)', 1) + ln(X(0), Y(0), X(0), Y(12.4), 'var(--line)', 1) + curve(v => c / v, c / 12.2, 12.4, X, Y, 'var(--acc)') + ln(X(0), Y(12), X(12), Y(0), 'var(--mut)', 3) + (x === 6 ? '' : dotAt(y, x, 'var(--acc)', 5)) + dotAt(x, y, 'var(--hot)', 7) + txt(X(12.2), Y(12) + 4, 'x + y = 12', 'end') + txt(X(12.2), Y(10.8) + 4, `xy = ${c}`, 'end', 'var(--acc)') + txt(X(12), H - 5, '12', 'middle') + txt(X(0) - 6, Y(12) + 4, '12', 'end'), 'The line x plus y equals 12 and the curve of equal xy through your point'),
          `xy = ${c}`, x === 6 ? 'The curve just touches the line. No better curve reaches it, so this is the best.' : `This curve also crosses the line at x = ${y}. Everything on the line between the two dots is better.`]; } },
  };
})(typeof window !== 'undefined' ? window : globalThis);
