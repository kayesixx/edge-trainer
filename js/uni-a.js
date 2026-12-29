'use strict';
// Uni maths, Maths A part two: constrained optimisation, and systems with Cramer's rule. Loads after uni.js and adds to its list.
(function (g) {
  const { F, ri, pick, lcm } = g.U, L = g.LESSONS, { skill, Q, MC, nz, m, br, terms, grid, tr, det, rmat, W, H, svg, txt, ln, curve } = g.UNIKIT;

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

  // ================================================================ Maths A: systems, 3 × 3 determinants, Cramer
  add({ id: 'sys', mod: 'Maths A', name: 'Systems and Cramer\'s Rule', tag: 'Three equations, one letter at a time',
    lesson: `
<ul>
<li><b>Tidy first:</b> x, y, z in order on the left, plain numbers on the right, 0 for a missing letter.</li>
<li><b>Matrix form:</b> AX = B. A holds the numbers in front of the letters, B the right-hand sides.</li>
<li><b>3 × 3 determinant:</b> pick the row or column with most zeros. Each entry × its small 2 × 2, with signs + − + / − + − / + − +.</li>
<li><b>|A| ≠ 0:</b> exactly one solution. <b>|A| = 0:</b> none, or endless.</li>
<li><b>Cramer:</b> x = |Aₓ| ÷ |A|, where Aₓ is A with its x column swapped for B.</li>
<li><b>A letter in A:</b> work out |A| with the letter in it. No unique solution when that's 0.</li>
<li><b>2 × 2 inverse:</b> swap the diagonal, flip the other two signs, divide by |A|.</li>
<li><b>Solving with it:</b> X = A⁻¹B, in that order. |A⁻¹| = 1/|A|.</li>
</ul>` });
  L.sys = [
    { t: 'Tidy it first', h: `
<p>Exam questions hand you a mess on purpose:</p>
<pre>2x + y = z + 2
3z + x − 11 = 0
z − 2y + 3x = 7</pre>
<p>Put the letters in order on the left and the plain numbers on the right. Anything that crosses the = changes sign.</p>
<pre>2x +  y −  z = 2
 x + 0y + 3z = 11
3x − 2y +  z = 7</pre>
<p>Now read it straight off:</p>
<pre>A = | 2   1  −1 |    B = |  2 |
    | 1   0   3 |        | 11 |
    | 3  −2   1 |        |  7 |</pre>
<p><b>The trap</b> is the missing y in the second row. It's a <b>0</b>, not a gap. We'll use this system all the way through.</p>`,
      q: Q('Tidy 4x − 9 = 2z − y, with 4x in front. What goes in the z column?', -2, 'int', '4x + y − 2z = 9. The 2z crossed the =, so it turned negative.') },
    { t: 'A 3 × 3 determinant', h: `
<p>You can do 2 × 2: ad − bc. A 3 × 3 is just three of those.</p>
<p>Go along the top row. For each entry, cross out its row and its column. What's left is a small 2 × 2.</p>
<pre>| 2   1  −1 |
| 1   0   3 |
| 3  −2   1 |</pre>
<pre>2:   | 0  3 |  = 0 + 6  = 6
     |−2  1 |
1:   | 1  3 |  = 1 − 9  = −8
     | 3  1 |
−1:  | 1  0 |  = −2 − 0 = −2
     | 3 −2 |</pre>
<p>Put them together with signs <b>+ − +</b>:</p>
<pre>|A| = 2(6) − 1(−8) + (−1)(−2)
    = 12 + 8 + 2 = 22</pre>
<p>The <b>minus on the middle one</b> is what people forget.</p>`,
      q: Q('What is |A|?', 5, 'int', '1(1 × 1 − 0 × 4) − 2(3 × 1 − 0 × 2) + 1(3 × 4 − 1 × 2) = 1 − 6 + 10 = 5.', { pre: grid('A', [[1, 2, 1], [3, 1, 0], [2, 4, 1]]) }) },
    { t: 'Go where the zeros are', h: `
<p>You don't have to use the top row. Any row or column gives the same answer. So pick one with a <b>zero</b>: that piece vanishes.</p>
<p>The signs are a chessboard, starting with + in the corner:</p>
<pre>+ − +
− + −
+ − +</pre>
<p>Row 2 of our A is (1  0  3), so its signs are − + −:</p>
<pre>−1 × | 1 −1 |  = −1(1 − 2)  = 1
     |−2  1 |
 0 × anything             = 0
−3 × | 2  1 |  = −3(−4 − 3) = 21
     | 3 −2 |

|A| = 1 + 0 + 21 = 22</pre>
<p>Same 22, one less piece. If you've got time, doing it both ways is a proper check.</p>`,
      q: Q('Use column 2. What is |A|?', -14, 'int', 'Only the 2 matters, and its place has a − sign: −2 × (4 × 3 − 1 × 5) = −2 × 7 = −14.', { pre: grid('A', [[4, 2, 1], [1, 0, 6], [5, 0, 3]]) }) },
    { t: 'One answer, none, or endless', h: `
<p>With two letters each equation is a line, and the solution is where they cross.</p>
<pre>x + 2y = 8
2x + 4y = 12     |A| = 4 − 4 = 0</pre>
<p>Double the first one: 2x + 4y = 16. But the second says 12. They're <b>parallel</b>, so they never meet.</p>
<p>Change the 12 to 16 and both equations are the <b>same line</b>. Every point on it works.</p>
<ul>
<li><b>|A| ≠ 0:</b> exactly one solution, whatever is on the right.</li>
<li><b>|A| = 0:</b> none or endless. The right-hand side decides which.</li>
</ul>
<p>In an exam, write the sentence: "|A| ≠ 0, so there is a unique solution."</p>`,
      q: MC('x + 3y = 5 and 2x + 6y = 10. How many solutions?', ['None', 'Exactly one', 'Endless'], 2, '|A| = 6 − 6 = 0. The second equation is the first one doubled, right side too. Same line, so endless.') },
    { t: 'Cramer\'s rule', h: `
<p>A way to find <b>one letter on its own</b>, using only determinants.</p>
<pre>3x + 2y = 16
 x + 4y = 12</pre>
<p><b>1.</b> |A| = 3×4 − 2×1 = 10.</p>
<p><b>2.</b> For x, take A and swap its <b>x column</b> for the right-hand side:</p>
<pre>| 16  2 |
| 12  4 |  = 64 − 24 = 40</pre>
<p><b>3.</b> Divide: x = 40 ÷ 10 = 4.</p>
<p>For y, start from A again and swap the <b>y column</b>:</p>
<pre>| 3  16 |
| 1  12 |  = 36 − 16 = 20,  y = 2</pre>
<p>Check in an equation: 3 × 4 + 2 × 2 = 16 ✓</p>
<p>If |A| = 0 you'd be dividing by 0. That's the "no unique solution" case.</p>`,
      q: Q('2x + y = 7 and x + 3y = 11. What is y?', 3, 'int', '|A| = 6 − 1 = 5. Swap the y column: 2 × 11 − 7 × 1 = 15. y = 15 ÷ 5 = 3.', { sim: once(() => solve([[2, 1], [1, 3]], [7, 11])[1]) }) },
    { t: 'Cramer with three letters', h: `
<p>Exactly the same, with bigger determinants. Back to our system, where |A| = 22. Find <b>y</b>, so the middle column becomes B:</p>
<pre>| 2   2  −1 |
| 1  11   3 |
| 3   7   1 |</pre>
<pre>2(11 − 21) − 2(1 − 9) − 1(7 − 33)
= −20 + 16 + 26
= 22</pre>
<p>y = 22 ÷ 22 = <b>1</b>. You never needed x or z, which is why exams like it.</p>
<p>The other two come out as x = 2 and z = 3. Check in the last equation: 6 − 2 + 3 = 7 ✓</p>
<p><b>If the question says "use Cramer's rule", use it.</b> Another method gets no marks, even with the right answer.</p>`,
      q: Q('In the same system the z determinant is 66. What is z?', 3, 'int', 'z = 66 ÷ |A| = 66 ÷ 22 = 3.') },
    { t: 'A letter in the matrix', h: `
<p>The last part usually swaps a number for a letter. Say −z in the first equation becomes kz:</p>
<pre>| 2   1   k |
| 1   0   3 |
| 3  −2   1 |</pre>
<pre>|A| = 2(6) − 1(−8) + k(−2)
    = 20 − 2k</pre>
<p><b>Check it</b> with the old number: k = −1 gives 22 ✓</p>
<p><b>"When is there no unique solution?"</b> Set it to 0: 20 − 2k = 0, so k = 10.</p>
<p><b>"Solve in terms of k."</b> It's just Cramer with k left in. For x, the first column becomes (2, 11, 7):</p>
<pre>2(6) − 1(11 − 21) + k(−22)
= 22 − 22k

x = (22 − 22k)/(20 − 2k)
  = (11 − 11k)/(10 − k)</pre>
<p>Put k = −1 back in: 22/11 = 2 ✓</p>`,
      q: Q('For which k is there no unique solution?', -1, 'int', '1(1 − 3) − k(2 − 0) + 0 = −2 − 2k. Set it to 0: k = −1.', { pre: ' x + ky      = 4\n2x +  y +  z = 1\n     3y +  z = 6' }) },
    { t: 'Undoing a matrix', h: `
<p>With numbers, 2 × ½ = 1. A matrix can have one of those too: the <b>inverse</b>, A⁻¹, where AA⁻¹ = I. For a 2 × 2:</p>
<ul>
<li><b>Swap</b> the main diagonal.</li>
<li><b>Flip the signs</b> of the other two.</li>
<li><b>Divide</b> by |A|.</li>
</ul>
<pre>A = | 4  3 |     |A| = 8 − 6 = 2
    | 2  2 |

A⁻¹ = ½ |  2  −3 | = |  1  −1.5 |
        | −2   4 |   | −1   2   |</pre>
<p>Then AX = B gives X = A⁻¹B. For 4x + 3y = 10 and 2x + 2y = 6:</p>
<pre>x =  1×10 − 1.5×6 = 1
y = −1×10 + 2×6   = 2</pre>
<p>|A| = 0 means dividing by 0, so there's no inverse. Such a matrix is called <b>singular</b>.</p>
<p>Two facts to keep: |A⁻¹| = 1/|A|, and (AB)⁻¹ = B⁻¹A⁻¹. The order swaps, like it does for a transpose.</p>`,
      q: Q('What is the top-right entry of A⁻¹?', -2, 'int', '|A| = 15 − 14 = 1. The top right is 2 with its sign flipped, divided by 1: −2.', { pre: grid('A', [[3, 2], [7, 5]]) }) },
  ];
  // solve(A, b): elimination on decimals. A second way for the tests, with no determinants in it.
  function solve(A, b) { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let c = 0; c < n; c++) { let p = c; for (let i = c; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i; [M[c], M[p]] = [M[p], M[c]]; for (let i = 0; i < n; i++) if (i !== c) { const t = M[i][c] / M[c][c]; M[i] = M[i].map((v, j) => v - t * M[c][j]); } } return M.map((r, i) => r[n] / r[i]); }
  const XYZ = ['x', 'y', 'z'], SGN = (r, c) => (r + c) % 2 ? -1 : 1, less1 = (M, r, c) => M.filter((_, i) => i !== r).map(w => w.filter((_, j) => j !== c)), swapCol = (M, c, b) => M.map((r, i) => r.map((v, j) => j === c ? b[i] : v));
  const eqn = (r, d, k = -1) => `${terms(r.map((v, j) => j === k ? [1, 'k' + XYZ[j]] : [v, XYZ[j]]))} = ${m(d)}`, two = ([[a, b], [c, d]]) => `${br(a)} × ${br(d)} − ${br(b)} × ${br(c)}`;
  // Worked steps for a 3 × 3 determinant, along the row or column with most zeros.
  const expand = M => { const L6 = [0, 1, 2].map(i => ({ n: `row ${i + 1}`, at: [0, 1, 2].map(j => [i, j]) })).concat([0, 1, 2].map(j => ({ n: `column ${j + 1}`, at: [0, 1, 2].map(i => [i, j]) })));
    const zeros = l => l.at.filter(([i, j]) => !M[i][j]).length, best = L6.reduce((a, b) => zeros(b) > zeros(a) ? b : a), live = best.at.filter(([i, j]) => M[i][j]), val = ([i, j]) => SGN(i, j) * M[i][j] * det(less1(M, i, j));
    return [`Go along ${best.n}${zeros(best) ? ', which has a zero' : ''}. Signs: ${best.at.map(([i, j]) => SGN(i, j) > 0 ? '+' : '−').join(' ')}`, ...live.map(([i, j]) => `${SGN(i, j) > 0 ? '+' : '−'}${br(M[i][j])} × (${two(less1(M, i, j))}) = ${m(val([i, j]))}`), ...(live.length > 1 ? [`${live.map(p => br(val(p))).join(' + ')} = ${m(det(M))}`] : [])]; };
  const three = () => { let M; do { M = rmat(3, 3, -3, 4); if (Math.random() < .8) M[ri(0, 2)][ri(0, 2)] = 0; } while (!det(M) || Math.abs(det(M)) > 40 || M.some(r => r.filter(v => v).length < 2)); return M; };
  const triple = M => { const [a, b, c] = tr(M); return a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]); }; // columns as a box: its volume

  skill('sys', 'sy_tidy', 'Tidy it first', () => {
    const c = [ri(1, 6), nz(-6, 7), nz(-6, 7)], d = nz(-9, 12), side = [0, Math.random() < .5 ? 1 : 0, Math.random() < .5 ? 1 : 0, Math.random() < .5 ? 1 : 0]; if (!side[1] && !side[2]) side[ri(1, 2)] = 1;
    const all = [...c.map((v, i) => [v, XYZ[i]]), [0 - d, '']], put = s => g.U.shuffle(all.map(([v, l], i) => [side[i] ? 0 - v : v, l]).filter((_, i) => side[i] === s)), l = put(0), r = put(1), w = pick([1, 2, 3]), ans = w === 3 ? d : c[w];
    const f = p => { const at = ts => ts.reduce((s, [v, x]) => s + v * (x ? p[XYZ.indexOf(x)] : 1), 0); return at(l) - at(r); };
    return { text: `Tidy this so x, y and z are on the left, with ${terms([[c[0], 'x']])} in front. What ${w === 3 ? 'is left on the right-hand side' : `goes in the ${XYZ[w]} column`}?`, pre: `${terms(l)} = ${terms(r)}`, ans, kind: 'int', wrong: [0 - ans, w === 3 ? c[1] : c[3 - w]],
      steps: ['Letters to the left, plain numbers to the right. Whatever crosses the = changes sign', eqn(c, d), w === 3 ? `The right-hand side is ${m(d)}` : `The ${XYZ[w]} column gets ${m(ans)}`], sim: () => w === 3 ? 0 - f([0, 0, 0]) : f([0, 1, 2].map(i => i === w ? 1 : 0)) - f([0, 0, 0]) };
  });
  skill('sys', 'sy_det', '3 × 3 determinant', () => {
    const M = three(), ans = det(M), a = M[0];
    return { text: 'What is |A|?', pre: grid('A', M), ans, kind: 'int', wrong: [a[0] * det(less1(M, 0, 0)) + a[1] * det(less1(M, 0, 1)) + a[2] * det(less1(M, 0, 2)), 0 - ans, ans + 2 * nz(-3, 3)], steps: expand(M), sim: () => triple(M) };
  });
  skill('sys', 'sy_c2', 'Cramer with two letters', () => {
    let A, D; do { A = [[nz(-4, 6), nz(-4, 6)], [nz(-4, 6), nz(-4, 6)]]; D = det(A); } while (!D); const s = [nz(-5, 6), nz(-5, 6)], b = A.map(r => r[0] * s[0] + r[1] * s[1]), w = ri(0, 1), S = swapCol(A, w, b);
    return { text: `Use Cramer's rule. What is ${XYZ[w]}?`, pre: A.map((r, i) => eqn(r, b[i])).join('\n'), ans: s[w], kind: 'int', wrong: [s[1 - w], 0 - s[w], s[w] + 1],
      steps: [`|A| = ${two(A)} = ${m(D)}`, `Swap the ${XYZ[w]} column for the right-hand side: ${two(S)} = ${m(det(S))}`, `${XYZ[w]} = ${m(det(S))} ÷ ${br(D)} = ${m(s[w])}`], sim: once(() => solve(A, b)[w]) };
  });
  skill('sys', 'sy_c3', 'Cramer with three letters', () => {
    const A = three(), D = det(A), s = [ri(-3, 4), ri(-3, 4), ri(-3, 4)], b = A.map(r => r.reduce((t, v, j) => t + v * s[j], 0)), w = ri(0, 2), S = swapCol(A, w, b);
    return { text: `|A| = ${m(D)}. What is ${XYZ[w]}?`, pre: A.map((r, i) => eqn(r, b[i])).join('\n'), ans: s[w], kind: 'int', wrong: [s[(w + 1) % 3], 0 - s[w], s[(w + 2) % 3]],
      steps: [`Swap the ${XYZ[w]} column of A for (${b.map(m).join(', ')})`, ...expand(S), `${XYZ[w]} = ${m(det(S))} ÷ ${br(D)} = ${m(s[w])}`], sim: once(() => solve(A, b)[w]) };
  });
  skill('sys', 'sy_k', 'When is there no unique solution?', () => {
    let M, r, c, p, q; do { M = rmat(3, 3, -3, 4); r = ri(0, 2); c = ri(0, 2); M[r][c] = 0; const z = pick([0, 1, 2].filter(j => j !== c)); if (Math.random() < .7) M[r][z] = 0; p = det(M); q = SGN(r, c) * det(less1(M, r, c)); } while (!q || !p || p % q || Math.abs(p / q) > 9 || M.some((w, i) => w.filter(v => v).length < (i === r ? 1 : 2)));
    const ans = 0 - p / q, b = [ri(1, 9), ri(1, 9), ri(1, 9)], at = k => M.map((w, i) => w.map((v, j) => i === r && j === c ? k : v));
    return { text: 'For which k is there no unique solution?', pre: M.map((w, i) => eqn(w, b[i], i === r ? c : -1)).join('\n'), ans, kind: 'int', wrong: [0 - ans, p, q],
      steps: ['No unique solution means |A| = 0. Go along the row with k in it', `k's piece: ${SGN(r, c) > 0 ? '' : '−'}k × (${two(less1(M, r, c))}) = ${terms([[q, 'k']])}`, `The rest of that row adds up to ${m(p)}`, `|A| = ${terms([[p, ''], [q, 'k']])} = 0, so k = ${m(ans)}`], sim: () => { const u = triple(at(0)), v = triple(at(1)); return u / (u - v); } };
  });
  skill('sys', 'sy_par', 'Solve in terms of a', () => {
    let o, b, c, d, e, f, w; const lin = (p, q) => terms([[q, 'a'], [p, '']]);
    // (p + qa)/(r + sa), tidied: no common factor, and a positive number of a's on the bottom
    const fr = (p, q, r, s) => { let k = [p, q, r, s].reduce((x, y) => g.U.gcd(x, y)) || 1; if ((s || r) < 0) k = -k; [p, q, r, s] = [p, q, r, s].map(v => v / k + 0); const T = lin(p, q), B = lin(r, s), wrap = t => / /.test(t) ? `(${t})` : t; return { s: `${wrap(T)}/${wrap(B)}`, f: a => (p + q * a) / (r + s * a) }; };
    do { b = nz(-4, 5); c = nz(-4, 5); d = nz(-4, 5); e = nz(-6, 9); f = nz(-6, 9); w = ri(0, 1); const D = [0 - b * c, d], N = [[e * d - b * f, 0], [0 - e * c, f]];
      o = [fr(...N[w], ...D), fr(...N[1 - w], ...D), fr(...N[w], 0 - D[0], D[1]), fr(...D, ...N[w])]; } while (!(e * d - b * f) || new Set(o.map(x => x.s)).size < 4 || [.37, 1.9, -2.3].some(a => o.slice(1).some(x => Math.abs(x.f(a) - o[0].f(a)) < 1e-6)));
    const s = g.U.shuffle(o), top = w ? `a × ${br(f)} − ${br(e)} × ${br(c)}` : `${br(e)} × ${br(d)} − ${br(b)} × ${br(f)}`;
    return { text: `What is ${XYZ[w]} in terms of a?`, pre: `ax${b < 0 ? ' − ' : ' + '}${terms([[Math.abs(b), 'y']])} = ${m(e)}\n${eqn([c, d], f)}`, options: s.map(x => x.s), ans: s.indexOf(o[0]), kind: 'choice', A: a => [[a, b], [c, d]], b: [e, f], w, fs: s.map(x => x.f),
      steps: [`|A| = a × ${br(d)} − ${br(b)} × ${br(c)} = ${terms([[d, 'a'], [0 - b * c, '']])}`, `Swap the ${XYZ[w]} column for (${m(e)}, ${m(f)}): ${top} = ${w ? terms([[f, 'a'], [0 - e * c, '']]) : m(e * d - b * f)}`, `Divide and tidy up: ${XYZ[w]} = ${o[0].s}`] };
  });
  skill('sys', 'sy_inv', 'Inverses', () => {
    const t = ri(0, 2);
    if (t === 1) { const n = ri(2, 3), d = pick([-5, -4, -3, -2, 2, 3, 4, 5, 6, 8]), k = pick([1, 1, 2, 3]), ans = F(k ** n, d);
      return { text: `A is ${n} × ${n} and |A| = ${m(d)}. What is |${k > 1 ? k : ''}A⁻¹|?`, ans, kind: 'frac', wrong: [F(k, d === k ? d + 1 : d), k ** n * d, F(0 - k ** n, d)], steps: [`|A⁻¹| = 1/|A| = ${m(F(1, d))}`, ...(k > 1 ? [`The ${k} multiplies all ${n} rows, so × ${k}${n === 2 ? '²' : '³'}: ${m(ans)}`] : [])],
        sim: once(() => { const M = rmat(n, n, -3, 3).map((r, i) => r.map((v, j) => j > i ? 0 : j === i ? (i ? 1 : d) : v)), I = tr(M.map((_, j) => solve(M, M.map((_, i) => i === j ? 1 : 0)))); return det(I.map(r => r.map(v => k * v))); }) }; }
    let A, D; do { A = rmat(2, 2, -4, 6); D = det(A); } while (!D || Math.abs(D) > 6 || A.flat().includes(0)); const [[a, b], [c, d]] = A, J = [[d, 0 - b], [0 - c, a]], i = ri(0, 1), j = ri(0, 1), spot = ['top', 'bottom'][i] + '-' + ['left', 'right'][j];
    const ds = [`|A| = ${two(A)} = ${m(D)}`, `Swap the diagonal and flip the other two signs: (${J[0].map(m).join('  ')}) over (${J[1].map(m).join('  ')})`];
    if (!t) return { text: `What is the ${spot} entry of A⁻¹?`, pre: grid('A', A), ans: F(J[i][j], D), kind: 'frac', wrong: [F(0 - J[i][j], D), F(A[i][j], D), J[i][j]], steps: [...ds, `The ${spot} one is ${m(J[i][j])}. Divide by ${m(D)}: ${m(F(J[i][j], D))}`], sim: once(() => solve(A, [j ? 0 : 1, j ? 1 : 0])[i]) };
    const s = [nz(-4, 5), nz(-4, 5)], e = A.map(r => r[0] * s[0] + r[1] * s[1]);
    return { text: `AX = B. Use A⁻¹ to find the ${i ? 'bottom' : 'top'} entry of X.`, pre: grid('A', A) + '\n\n' + grid('B', e.map(v => [v])), ans: s[i], kind: 'int', wrong: [s[1 - i], 0 - s[i], s[i] * D],
      steps: [...ds, `X = A⁻¹B. ${i ? 'Bottom' : 'Top'} row on B: ${br(J[i][0])} × ${br(e[0])} + ${br(J[i][1])} × ${br(e[1])} = ${m(s[i] * D)}`, `Divide by ${m(D)}: ${m(s[i])}`], sim: once(() => solve(A, e)[i]) };
  });

  // ================================================================ pictures
  g.PIC.PICS.lag = {
    'Way 2: where they just touch': { try: 'Start at x = 2 and go up. The curve crosses the line in two places until x = 6, where it only touches. Go past 6 and it drops back.',
      ctl: [{ label: 'x, with y = 12 − x', min: 1, max: 11, val: 2, unit: '' }],
      draw: ([x]) => { const y = 12 - x, c = x * y, X = v => 24 + v * 24, Y = v => H - 20 - v * 13.3, dotAt = (a, b, col, r) => `<circle cx="${X(a).toFixed(1)}" cy="${Y(b).toFixed(1)}" r="${r}" fill="${col}"/>`;
        return [svg(ln(X(0), Y(0), X(12.6), Y(0), 'var(--line)', 1) + ln(X(0), Y(0), X(0), Y(12.4), 'var(--line)', 1) + curve(v => c / v, c / 12.2, 12.4, X, Y, 'var(--acc)') + ln(X(0), Y(12), X(12), Y(0), 'var(--mut)', 3) + (x === 6 ? '' : dotAt(y, x, 'var(--acc)', 5)) + dotAt(x, y, 'var(--hot)', 7) + txt(X(12.2), Y(12) + 4, 'x + y = 12', 'end') + txt(X(12.2), Y(10.8) + 4, `xy = ${c}`, 'end', 'var(--acc)') + txt(X(12), H - 5, '12', 'middle') + txt(X(0) - 6, Y(12) + 4, '12', 'end'), 'The line x plus y equals 12 and the curve of equal xy through your point'),
          `xy = ${c}`, x === 6 ? 'The curve just touches the line. No better curve reaches it, so this is the best.' : `This curve also crosses the line at x = ${y}. Everything on the line between the two dots is better.`]; } },
  };
  g.PIC.PICS.sys = {
    'One answer, none, or endless': { try: 'Move k up to 2 and the lines go parallel: no crossing. Then change the right side to 16, and the two lines sit on top of each other.',
      ctl: [{ label: 'k in kx + 4y', min: 0, max: 4, val: 0, unit: '' }, { label: 'Right side of that line', opts: ['12', '16'], val: 0 }],
      draw: ([k, i]) => { const c = [12, 16][i], D = 4 - 2 * k, x = D ? (32 - 2 * c) / D + 0 : 0, y = (8 - x) / 2, X = v => 120 + v * 21, Y = v => 160 - v * 21, seg = (f, col, w) => ln(X(-5), Y(f(-5)), X(10), Y(f(10)), col, w), same = !D && i;
        return [svg(ln(X(-5.5), Y(0), X(10.3), Y(0), 'var(--line)', 1) + ln(X(0), H - 2, X(0), 2, 'var(--line)', 1) + seg(v => (8 - v) / 2, 'var(--acc)', same ? 8 : 3) + seg(v => (c - k * v) / 4, 'var(--hot)', 3) + (D ? `<circle cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="6" fill="var(--txt)"/>` : '') + txt(W - 6, 16, 'x + 2y = 8', 'end', 'var(--acc)') + txt(W - 6, 32, `${k ? (k > 1 ? k : '') + 'x + ' : ''}4y = ${c}`, 'end', 'var(--hot)'), 'Two lines, and the point where they cross if there is one'),
          `|A| = ${m(D)}`, D ? `Not 0, so they cross exactly once, at (${m(g.U.dec(x, 2))}, ${m(g.U.dec(y, 2))}).` : i ? 'Zero, and it\'s the same line twice: endless solutions.' : 'Zero, and the lines are parallel: no solution.']; } },
  };
})(typeof window !== 'undefined' ? window : globalThis);
