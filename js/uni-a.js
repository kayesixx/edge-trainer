'use strict';
// Uni maths, Maths A part two: constrained optimisation, systems with Cramer's rule, max/min with elasticity, growth and present values. Loads after uni.js and adds to its list.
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

  // ================================================================ Maths A: max and min in one letter, and elasticity
  add({ id: 'opt', mod: 'Maths A', name: 'Max, Min and Elasticity', tag: 'Find the top, then ask how sensitive it is',
    lesson: `
<ul>
<li><b>f' &gt; 0:</b> going up. <b>f' &lt; 0:</b> going down. <b>f' = 0:</b> flat.</li>
<li><b>f'' &gt; 0:</b> convex, bends up like a cup. <b>f'' &lt; 0:</b> concave, bends down like a cap.</li>
<li><b>Inflection point:</b> where f'' <b>changes sign</b>. f'' = 0 alone isn't enough.</li>
<li><b>Max or min:</b> solve f' = 0, put each x into f''. Negative is a max, positive is a min.</li>
<li><b>Cubic check:</b> +x³ has its max on the left. −x³ has its min on the left.</li>
<li><b>e^(inside):</b> flat exactly where the inside is flat.</li>
<li><b>Elasticity:</b> dy/dx × x/y, all at the same point. It's the % change in y when x goes up 1%.</li>
<li><b>q = Apᵇ:</b> elasticity is b everywhere.</li>
<li><b>Demand:</b> below −1 is elastic, between −1 and 0 is inelastic. Revenue peaks at −1.</li>
</ul>` });
  L.opt = [
    { t: 'Up, down, flat', h: `
<p>f' is the slope. So its <b>sign</b> tells you which way the curve is heading.</p>
<pre>f  = x² − 6x + 4
f' = 2x − 6

x = 1:  f' = −4   going down
x = 3:  f' = 0    flat
x = 5:  f' = 4    going up</pre>
<p>Down, flat, up. So x = 3 must be the bottom.</p>
<p>That's the whole idea of this topic: <b>tops and bottoms are flat</b>, so look for f' = 0.</p>`,
      q: Q('f = x² + 4x. What is the slope at x = −3?', -2, 'int', 'f\' = 2x + 4 = −6 + 4 = −2. Negative, so it\'s still going down there.') },
    { t: 'Which way does it bend?', h: `
<p>Differentiate again and you get f''. It tells you how the <b>slope itself</b> is changing.</p>
<ul>
<li><b>f'' &gt; 0:</b> slope rising. Bends up like a cup. <b>Convex.</b></li>
<li><b>f'' &lt; 0:</b> slope falling. Bends down like a cap. <b>Concave.</b></li>
</ul>
<pre>f   = x³ − 3x
f'  = 3x² − 3
f'' = 6x

x = −2:  f'' = −12  concave
x = 2:   f'' = 12   convex</pre>
<p>It swaps over at x = 0. A place where f'' <b>changes sign</b> is an <b>inflection point</b>.</p>
<p><b>The trap:</b> f'' = 0 isn't enough. x⁴ has f'' = 12x², which is 0 at x = 0 but positive on both sides. No swap, so no inflection point.</p>`,
      q: Q('f = x³ − 6x² + 2x. At which x is the inflection point?', 2, 'int', 'f\' = 3x² − 12x + 2, so f\'\' = 6x − 12. That\'s negative before 2 and positive after it.') },
    { t: 'Max or min', h: `
<p>Now put them together. This is an exam question every year.</p>
<pre>f  = x³ − 3x² − 9x + 5
f' = 3x² − 6x − 9
   = 3(x − 3)(x + 1)</pre>
<p>Flat at x = 3 and x = −1. Which is which? Put each one into f'':</p>
<pre>f'' = 6x − 6

x = 3:   f'' = 12    cup, so a min
x = −1:  f'' = −12   cap, so a max</pre>
<p><b>It feels backwards:</b> negative means max. Think of the shape. A cap has its top in the middle.</p>
<p>If they want the value, go back to <b>f</b>, not f'. f(−1) = −1 − 3 + 9 + 5 = 10.</p>
<p>If f'' = 0, this test can't tell you. Check the sign of f' on each side instead.</p>`,
      q: Q('f = x³ − 12x + 1. At which x is the local max?', -2, 'int', 'f\' = 3x² − 12 = 0 gives x = 2 or −2. f\'\' = 6x, which is −12 at x = −2. Negative, so that\'s the max.') },
    { t: 'Three ways they disguise it', h: `
<p><b>1. A minus on the x³.</b></p>
<pre>f   = −x³ + 3x²
f'  = −3x(x − 2)
f'' = −6x + 6
x = 0:  6   min
x = 2:  −6  max</pre>
<p>With +x³ the max is on the left. With −x³ it's the <b>min</b> on the left. Good for a quick check.</p>
<p><b>2. Hidden in an e.</b></p>
<pre>f  = 5e^(x³ − 3x)
f' = (3x² − 3) × 5e^(x³ − 3x)</pre>
<p>e to anything is positive, so only 3x² − 3 can be 0. Forget the e and do x³ − 3x: max at −1, min at 1. (A minus in front of the e would swap them.)</p>
<p><b>3. In brackets.</b> Multiply out first:</p>
<pre>(x − 1)(x² − 5x + 4)
= x³ − 6x² + 9x − 4</pre>`,
      q: Q('f = e^(6x − x²). At which x is the max?', 3, 'int', 'Only the inside matters: 6 − 2x = 0, so x = 3. The inside is a cap, so it\'s a max.', { sim: once(() => top(x => 6 * x - x * x, -10, 10)) }) },
    { t: 'Profit and average cost', h: `
<p>Same method, with a story round it. A firm faces price P = 20 − q, and its costs are TC = 4q + 10.</p>
<pre>revenue = Pq = 20q − q²
profit  = 20q − q² − 4q − 10
        = 16q − q² − 10

slope:  16 − 2q = 0,  q = 8
bend:   −2, so a max
profit: 128 − 64 − 10 = 54</pre>
<p>The fixed cost of 10 disappears when you differentiate. It changes the profit, not the best q.</p>
<p><b>Average cost</b> is TC ÷ q. With TC = q² + 100:</p>
<pre>AC    = q + 100/q
slope = 1 − 100/q² = 0
q² = 100,  q = 10,  AC = 20</pre>
<p>Divide by q <b>first</b>, then differentiate.</p>`,
      q: Q('P = 30 − 2q and TC = 6q. Which q gives the most profit?', 6, 'int', 'Profit = 30q − 2q² − 6q = 24q − 2q². Slope 24 − 4q = 0, so q = 6.', { sim: once(() => top(q => (30 - 2 * q) * q - 6 * q, 0, 15)) }) },
    { t: 'Elasticity', h: `
<p>Demand is q = 100 − 2p. The price is 20, so q = 60. Put the price up <b>1%</b>. What happens to q, in %?</p>
<pre>price up 1%:   20 → 20.20
quantity:      60 → 59.60
that's a fall of 0.4 out of 60
= about −0.67%</pre>
<p>That −0.67 is the <b>elasticity</b>. The quick way:</p>
<pre>elasticity = dy/dx × x/y

= −2 × 20/60 = −2/3</pre>
<p>Why not just use the slope? Because the slope depends on units. Pounds or pence, kilos or tonnes, it changes. Percentages don't, so you can compare bread with cars.</p>
<p><b>All three pieces come from the same point.</b> People forget to work out y.</p>`,
      q: Q('q = 90 − 3p. What is the elasticity at p = 10?', F(-1, 2), 'frac', 'q = 60 and dq/dp = −3. So −3 × 10/60 = −1/2.') },
    { t: 'Elasticity with ln and e', h: `
<p>Exams like points where the ln or the e goes quiet: ln 1 = 0 and e⁰ = 1.</p>
<pre>y = 5 + 2e^(x² − 9)  at x = 3

y:      5 + 2e⁰ = 7
slope:  2x × 2e^(x² − 9) = 12
elasticity: 12 × 3/7 = 36/7</pre>
<p><b>Sometimes they give you y, not x.</b> Don't solve for x. Watch what happens with y = 4 + 6 ln x, at y = 3:</p>
<pre>slope = 6/x
elasticity = 6/x × x/y = 6/y
= 6/3 = 2</pre>
<p>The x cancels, so y is all you needed.</p>
<p><b>Powers are free.</b> q = 50p^(−0.5) has elasticity −0.5 at every price. Just read the power.</p>`,
      q: Q('y = 2 + 4 ln(x − 4). What is the elasticity at x = 5?', 10, 'frac', 'ln 1 = 0, so y = 2. The slope is 4/(x − 4) = 4. Then 4 × 5/2 = 10.') },
    { t: 'What it does to revenue', h: `
<p>You raise the price. You get more per sale but make fewer sales. Who wins? Elasticity tells you.</p>
<ul>
<li><b>Between −1 and 0, inelastic:</b> people barely react. Revenue goes <b>up</b>.</li>
<li><b>Below −1, elastic:</b> they leave quickly. Revenue goes <b>down</b>.</li>
<li><b>Exactly −1:</b> the two cancel. Revenue is at its <b>peak</b>.</li>
</ul>
<p>Say it's −0.4 and the price rises 10%. Quantity falls about 4%. You sell 0.96 as much at 1.1 times the price: 1.056, so revenue is up.</p>
<p>In the picture, demand is q = 100 − 2p and the shaded box is revenue. By calculus:</p>
<pre>R  = 100p − 2p²
R' = 100 − 4p = 0,  p = 25</pre>
<p>And there, −2 × 25/50 = −1. It matches.</p>`,
      q: MC('Elasticity is −1.8 and you raise the price a little. What happens to revenue?', ['It goes up', 'It goes down', 'It stays the same'], 1, 'A 1% higher price loses about 1.8% of sales. You lose more than you gain, so revenue falls.') },
  ];
  // flat(f, w, a, b): the x where f has a local max (w = 1) or min (w = −1), by walking along the curve. No calculus.
  function flat(f, w, a, b) { const s = .01, k = x => w * f(x); for (let x = a + .0037; x < b; x += s) if (k(x) > k(x - s) && k(x) >= k(x + s)) return top(k, x - s, x + s); return NaN; }
  const poly = c => x => ((c[0] * x + c[1]) * x + c[2]) * x + c[3], show = c => terms([[c[0], 'x³'], [c[1], 'x²'], [c[2], 'x'], [c[3], '']]);
  // A cubic with f' = c(x − r)(x − s), r < s, and whole-number coefficients.
  const cubic = (lo, hi, small) => { let r, s, c; do { r = ri(lo, hi); s = ri(lo, hi); c = pick(small ? [3, 6, -3, -6] : [3, 6, 6, -3, -6]); } while (r >= s || (c % 2 && (r + s) % 2)); return { r, s, c, co: [c / 3, 0 - c * (r + s) / 2 + 0, c * r * s + 0, small ? 0 : ri(-9, 20)] }; };
  const fac = (c, r, s) => { const b = v => v ? `(x ${v > 0 ? '−' : '+'} ${Math.abs(v)})` : 'x', p = r ? [r, s] : [0, s]; return m(c) + (s && r ? b(p[0]) + b(p[1]) : `x${b(r || s)}`); };
  const d1 = ([a, b, c]) => terms([[3 * a, 'x²'], [2 * b, 'x'], [c, '']]), d2 = ([a, b]) => terms([[6 * a, 'x'], [2 * b, '']]);

  skill('opt', 'op_sign', 'Up or down, cup or cap', () => {
    let c, k, a, b; do { c = [nz(-2, 2), ri(-6, 6), ri(-9, 9), ri(-9, 9)]; k = ri(-3, 4); a = 3 * c[0] * k * k + 2 * c[1] * k + c[2]; b = 6 * c[0] * k + 2 * c[1]; } while (!a || !b || !(c[1] || c[2]));
    return { text: `f = ${show(c)}. What is it doing at x = ${m(k)}?`, options: ['Going up, convex', 'Going up, concave', 'Going down, convex', 'Going down, concave'], ans: (a < 0 ? 2 : 0) + (b < 0 ? 1 : 0), kind: 'choice', f: poly(c), at: k,
      steps: [`f' = ${d1(c)} = ${m(a)} at x = ${m(k)}, so it's going ${a > 0 ? 'up' : 'down'}`, `f'' = ${d2(c)} = ${m(b)} there, so it's ${b > 0 ? 'convex (a cup)' : 'concave (a cap)'}`] };
  });
  skill('opt', 'op_cub', 'Max or min of a cubic', () => {
    const { r, s, c, co } = cubic(-6, 7), w = pick([1, -1]), ans = (c > 0) === (w > 0) ? r : s, oth = ans === r ? s : r, f = poly(co), dd = x => 2 * c * x - c * (r + s), val = Math.abs(f(ans)) <= 120 && Math.random() < .4, nm = w > 0 ? 'max' : 'min';
    return { text: `f = ${show(co)}. ${val ? `What is the value of f at its local ${nm}?` : `At which x is the local ${nm}?`}`, ans: val ? f(ans) : ans, kind: 'int', wrong: val ? [f(oth), ans, oth] : [oth, 0 - ans, 0 - oth],
      steps: [`f' = ${d1(co)} = ${fac(c, r, s)}`, `Flat at x = ${m(r)} and x = ${m(s)}`, `f'' = ${d2(co)}: ${m(dd(r))} at x = ${m(r)}, and ${m(dd(s))} at x = ${m(s)}`, `${w > 0 ? 'Negative means max' : 'Positive means min'}: x = ${m(ans)}`, ...(val ? [`Put it back into f: f(${m(ans)}) = ${m(f(ans))}`] : [])],
      sim: once(() => { const x = flat(f, w, -9, 10); return val ? f(x) : x; }) };
  });
  skill('opt', 'op_infl', 'Where the bend changes', () => {
    let a, k; do { a = nz(-3, 3); k = ri(-5, 6); } while (!k && Math.random() < .8); const c = [a, 0 - 3 * a * k + 0, ri(-9, 9), ri(-9, 9)], t = Math.random() < .5, f = poly(c);
    return { text: `f = ${show(c)}. ${t ? 'At which x is the inflection point?' : `It's ${a > 0 ? 'convex' : 'concave'} for x > k and ${a > 0 ? 'concave' : 'convex'} for x < k. What is k?`}`, ans: k, kind: 'int', wrong: [0 - k, 3 * k, 2 * k],
      steps: [`f' = ${d1(c)}`, `f'' = ${d2(c)}`, `f'' = 0 at x = ${m(k)}`, `It's ${a > 0 ? 'negative before and positive after' : 'positive before and negative after'}, so the bend really does change there`],
      sim: once(() => { const s = x => f(x + .1) - 2 * f(x) + f(x - .1); let lo = -20, hi = 20; const up = s(hi) > 0; for (let i = 0; i < 60; i++) { const q = (lo + hi) / 2; if ((s(q) > 0) === up) hi = q; else lo = q; } return lo; }) };
  });
  skill('opt', 'op_exp', 'Max or min with an e', () => {
    const n = nz(-3, 6), lead = n === 1 ? '' : n === -1 ? '−' : m(n);
    if (Math.random() < .5) {
      const { r, s, c, co } = cubic(-3, 3, true), w = pick([1, -1]), in1 = w * Math.sign(n), ans = (c > 0) === (in1 > 0) ? r : s, nm = w > 0 ? 'max' : 'min';
      return { text: `f = ${lead}e^(${show(co)}). At which x is the local ${nm}?`, ans, kind: 'int', wrong: [ans === r ? s : r, 0 - ans, 0],
        steps: ['e to a power is never 0, so only the inside matters', `Inside' = ${d1(co)} = ${fac(c, r, s)}, so x = ${m(r)} or ${m(s)}`, `Inside'' = ${d2(co)}. The inside has its max at x = ${m(c > 0 ? r : s)} and its min at x = ${m(c > 0 ? s : r)}`, n > 0 ? `f goes up when the inside does, so the ${nm} is at x = ${m(ans)}` : `The ${m(n)} in front turns it upside down, so f has its ${nm} at x = ${m(ans)}`],
        sim: once(() => { const g1 = poly(co); return flat(x => Math.sign(n) * g1(x), w, -6, 6); }) };
    }
    const a = nz(-5, 6), k = ri(1, 4), ans = F(a * k + 1, k), A = Math.abs(n), br2 = `(x ${a > 0 ? '−' : '+'} ${Math.abs(a)})`;
    return { text: `f = ${A === 1 ? '' : A}${br2}e^(−${k === 1 ? '' : k}x). At which x is it flat?`, ans, kind: 'frac', wrong: [F(a), F(a * k - 1, k), F(1, k)],
      steps: ['Product rule, then pull the e out', `f' = ${A === 1 ? '' : A}e^(−${k === 1 ? '' : k}x) × (1 − ${k === 1 ? '' : k}${br2})`, 'The e is never 0, so the bracket has to be', `x ${a > 0 ? '−' : '+'} ${Math.abs(a)} = ${m(F(1, k))}, so x = ${m(ans)}`],
      sim: once(() => flat(x => (x - a) * Math.exp(-k * (x - a)), 1, a - 3, a + 5)) };
  });
  skill('opt', 'op_econ', 'Profit and average cost', () => {
    if (Math.random() < .55) {
      const B = ri(1, 4), q = ri(3, 12), c = ri(2, 12), A = c + 2 * B * q, K = 5 * ri(1, 8), w = Math.random() < .55 ? 0 : 1, pr = x => (A - B * x) * x - c * x - K;
      return { text: `Price is P = ${A} − ${per(B, 'q')} and costs are TC = ${c}q + ${K}. What is the ${w ? 'highest profit' : 'profit-maximising q'}?`, ans: w ? pr(q) : q, kind: 'int', wrong: w ? [pr(q) + K, q, B * q * q + K * 2] : [2 * q, A, F(A, 2 * B)],
        steps: [`Profit = (${A} − ${per(B, 'q')})q − ${c}q − ${K} = ${terms([[A - c, 'q'], [0 - B, 'q²'], [0 - K, '']])}`, `Slope: ${A - c} − ${2 * B}q = 0, so q = ${q}`, `Second derivative is −${2 * B}, so it's a max`, ...(w ? [`Profit there: ${(A - c) * q} − ${B * q * q} − ${K} = ${m(pr(q))}`] : [])],
        sim: once(() => { const v = top(pr, 0, A / B); return w ? pr(v) : v; }) };
    }
    const a = ri(1, 4), q = ri(2, 12), K = a * q * q, b = ri(0, 9), w = Math.random() < .55 ? 0 : 1, ac = x => a * x + b + K / x;
    return { text: `TC = ${terms([[a, 'q²'], [b, 'q'], [K, '']])}. What is the ${w ? 'lowest average cost' : 'q with the lowest average cost'}?`, ans: w ? 2 * a * q + b : q, kind: 'int', wrong: w ? [q, a * q + b, 2 * a * q + b + K] : [K, 2 * q, q * q],
      steps: [`Divide by q first: AC = ${per(a, 'q')}${b ? ` + ${b}` : ''} + ${K}/q`, `Slope: ${a} − ${K}/q² = 0, so q² = ${q * q} and q = ${q}`, `Second derivative is ${2 * K}/q³, positive, so it's a min`, ...(w ? [`AC there: ${a * q}${b ? ` + ${b}` : ''} + ${a * q} = ${2 * a * q + b}`] : [])],
      sim: once(() => { const v = top(x => -ac(x), .01, 60); return w ? ac(v) : v; }) };
  });
  skill('opt', 'el_pt', 'Elasticity at a point', () => {
    const t = ri(0, 4); let text, y, x, s, f, st, wr = [];
    if (t === 0) { const b = ri(1, 6); x = ri(2, 15); y = 2 * ri(5, 40); const A = y + b * x; s = F(0 - b); f = v => A - b * v; text = `q = ${A} − ${per(b, 'p')}. What is the elasticity at p = ${x}?`; st = [`q = ${A} − ${b * x} = ${y}`, `dq/dp = ${m(s)}`]; }
    if (t === 1) { const k = nz(-6, 8), A = ri(1, 9), b = nz(-6, 6); y = nz(-5, 8); x = null; f = v => A + k * Math.log(v); // given y, not x
      const X = Math.exp((y - A) / k), ans = F(k, y);
      return { text: `y = ${terms([[A, ''], [k, ' ln x']])}. What is the elasticity where y = ${m(y)}?`, ans, kind: 'frac', wrong: [F(k, A), F(y, k), F(k * y), F(b, A)], steps: [`dy/dx = ${m(k)}/x`, `× x/y: the x cancels and leaves ${m(k)}/y`, `y = ${m(y)}, so it's ${m(ans)}. No need to find x`], sim: once(() => elas(f, X)) }; }
    if (t === 2) { const r = ri(2, 9), A = pick([1, 2, 3, 4, 5].concat([12, 15, 20])), k = ri(1, 3), sg = pick([1, -1]); x = r * r; y = A + sg * k * r; if (!y) return SKgen('el_pt'); s = F(sg * k, 2 * r); f = v => A + sg * k * Math.sqrt(v); text = `y = ${A} ${sg > 0 ? '+' : '−'} ${per(k, '√x')}. What is the elasticity at x = ${x}?`; st = [`y = ${A} ${sg > 0 ? '+' : '−'} ${k * r} = ${m(y)}`, `dy/dx = ${sg > 0 ? '' : '−'}${k}/(2√x) = ${m(s)}`]; }
    if (t === 3) { const a = ri(1, 4), k = nz(-5, 6), X = ri(2, 6), b = a * X - 1; x = X; y = nz(-6, 8); s = F(k * a); f = v => y + k * Math.log(a * v - b); text = `y = ${m(y)} ${k > 0 ? '+' : '−'} ${per(Math.abs(k), '')}${Math.abs(k) > 1 ? ' ' : ''}ln(${per(a, 'x')} − ${b}). What is the elasticity at x = ${x}?`; st = [`The inside is ${a * X} − ${b} = 1, and ln 1 = 0, so y = ${m(y)}`, `dy/dx = ${m(k * a)}/(${per(a, 'x')} − ${b}) = ${m(s)}`]; }
    if (t === 4) { const X = pick([-3, -2, 2, 3]), k = ri(1, 5), A = ri(1, 9); x = X; y = A + k; s = F(2 * X * k); f = v => A + k * Math.exp(v * v - X * X); text = `y = ${A} + ${per(k, '')}e^(x² − ${X * X}). What is the elasticity at x = ${m(x)}?`; st = [`The power is 0 and e⁰ = 1, so y = ${A} + ${k} = ${y}`, `dy/dx = 2x × ${per(k, '')}e^(x² − ${X * X}) = ${m(s)}`]; }
    const ans = s.mul(F(x, y)); wr = [s.mul(F(y, x)), s, F(0).sub(ans)];
    return { text, ans, kind: 'frac', wrong: wr, steps: [...st, `Slope × x/y: ${br2f(s)} × ${br(x)}/${br(y)} = ${m(ans)}`], sim: once(() => elas(f, x)) };
  });
  // elas(f, x): nudge x by a tiny percentage and see the percentage y moves.
  function elas(f, x) { const e = 1e-5, y = f(x); return (f(x * (1 + e)) - f(x * (1 - e))) / y / (2 * e); }
  function br2f(s) { return s.n < 0 ? `(${m(s)})` : m(s); }
  function SKgen(id) { return g.CUR.SK[id].gen(); }
  skill('opt', 'el_rev', 'Elasticity and revenue', () => {
    const t = ri(0, 3);
    if (t === 0) { const B = ri(1, 5), p = ri(4, 30), A = 2 * B * p, w = Math.random() < .5, R = v => v * (A - B * v);
      return { text: `q = ${A} − ${per(B, 'p')}. ${w ? 'What is the highest revenue?' : 'Which price gives the most revenue?'}`, ans: w ? R(p) : p, kind: 'int', wrong: w ? [A, 2 * R(p), B * p] : [2 * p, A, B * p], steps: [`R = pq = ${A}p − ${per(B, 'p²')}`, `Slope: ${A} − ${2 * B}p = 0, so p = ${p}`, `Check: q = ${B * p}, and −${B} × ${p}/${B * p} = −1`, ...(w ? [`R = ${p} × ${B * p} = ${R(p)}`] : [])], sim: once(() => { const v = top(R, 0, A / B); return w ? R(v) : v; }) }; }
    if (t === 1) { const A = 10 * ri(2, 20), b = pick([-3, -2, -1.5, -1.2, -.8, -.6, -.5, -.4, -.25]), p = ri(2, 20);
      return { text: `q = ${A}p^(${m(b)}). What is the elasticity at p = ${p}?`, ans: b, kind: 'num', wrong: [A * b, b - 1, b * p], steps: ['For Apᵇ the elasticity is just the power, at every price', `So it's ${m(b)}, and the ${p} doesn't matter`], sim: once(() => elas(v => A * v ** b, p)) }; }
    if (t === 2) { const e = pick([-.2, -.3, -.4, -.5, -.6, -.8, -1.2, -1.5, -2, -2.5]), d = pick([2, 3, 4, 5, 10]), up = Math.random() < .6, ans = +(e * d * (up ? 1 : -1)).toFixed(2);
      return { text: `Elasticity of demand is ${m(e)}. The price goes ${up ? 'up' : 'down'} ${d}%. By about what % does quantity change? (A fall is negative. Type just the number.)`, ans, kind: 'num', tol: .001, wrong: [0 - ans, up ? 0 - d : d, +(d / e).toFixed(2)], steps: [`Each 1% on the price moves quantity by ${m(e)}%`, `${m(e)} × ${up ? d : `(−${d})`} = ${m(ans)}%`] }; }
    const e = pick([-.2, -.4, -.5, -.7, -.9, -1, -1.1, -1.3, -1.6, -2, -3]), up = Math.random() < .5, s = Math.sign(1 + e) * (up ? 1 : -1);
    return { text: `Elasticity of demand is ${m(e)}, and the price ${up ? 'rises' : 'falls'} a tiny bit. What happens to revenue?`, options: ['It goes up', 'It goes down', 'It barely moves'], ans: s > 0 ? 0 : s < 0 ? 1 : 2, kind: 'choice', e, up,
      steps: [`${m(e)} is ${e === -1 ? 'exactly −1' : e < -1 ? 'below −1, so demand is elastic' : 'between −1 and 0, so demand is inelastic'}`, e === -1 ? 'The two effects cancel. Revenue is at its peak' : `Quantity moves ${e < -1 ? 'more' : 'less'} than the price in % terms, so revenue follows the ${e < -1 ? 'quantity' : 'price'}: ${s > 0 ? 'up' : 'down'}`] };
  });

  // ================================================================ Maths A: growth and present values
  add({ id: 'pv', mod: 'Maths A', name: 'Growth and Present Values', tag: 'What is money later worth now?',
    lesson: `
<ul>
<li><b>Discrete growth:</b> × (1 + g) each year. After n years: y(1 + g)ⁿ.</li>
<li><b>Continuous:</b> y × e^(gn).</li>
<li><b>Find g:</b> discrete is ratio^(1/n) − 1. Continuous is ln(ratio) ÷ n.</li>
<li><b>Find the time:</b> ln(ratio) ÷ g if continuous, ln(ratio) ÷ ln(1 + g) if discrete. "First year above" rounds <b>up</b>.</li>
<li><b>Present value:</b> divide by (1 + r) once for each year you wait.</li>
<li><b>NPV:</b> present value of what you get, minus what you pay. Go ahead if it's above 0.</li>
<li><b>Any stream:</b> A(1 − Rⁿ)/(1 − R). A is the first term in today's money, R is what you multiply by each time, n is how many payments.</li>
<li><b>For ever, first in a year:</b> C/r. <b>First today:</b> C + C/r. <b>First in year k:</b> C/r ÷ (1 + r)^(k − 1).</li>
<li><b>Growing payments:</b> R = (1 + g)/(1 + r). <b>Every other year:</b> R = 1/(1 + r)².</li>
</ul>` });
  L.pv = [
    { t: 'Growth multiplies', h: `
<p>200 grows 10% a year. Each year, multiply by 1.1:</p>
<pre>now:      200
1 year:   220
2 years:  242
3 years:  266.2

200 × 1.1³ = 266.2</pre>
<p>It isn't +20 every year. The growth grows too. So after n years:</p>
<pre>y × (1 + g)ⁿ</pre>
<p>Shrinking 10% a year is the same with × 0.9.</p>
<p><b>The trap:</b> you can't add the percentages up. Up 50% then down 50% sounds like nothing happened. But 100 → 150 → 75.</p>
<p>Keep a calculator handy for this topic.</p>`,
      q: Q('500 grows 20% a year. What is it after 2 years?', 720, 'int', '500 × 1.2 × 1.2 = 500 × 1.44 = 720.') },
    { t: 'Growing all the time', h: `
<p>£1 at 100% a year. Pay it once and you have £2. Now pay the same 100% in smaller, more frequent bits:</p>
<pre>once a year:   2.00
twice:         1.5² = 2.25
monthly:       2.61
daily:         2.71
non-stop:      2.718... = e</pre>
<p>That's where e comes from. Growth that never pauses is called <b>continuous</b>:</p>
<pre>y × e^(gn)</pre>
<p>£400 at 5% for 10 years:</p>
<pre>discrete:    400 × 1.05¹⁰ = 651.56
continuous:  400 × e^0.5  = 659.49</pre>
<p>Continuous gives a bit more. <b>Always check which one the question says.</b></p>`,
      q: Q('£100 grows continuously at 4% for 25 years. What is it worth?', 100 * Math.E, 'money', 'g × n = 0.04 × 25 = 1, so 100 × e = £271.83.', { tol: .5, sim: once(() => 100 * (1 + .04 / 1e6) ** 25e6) }) },
    { t: 'Finding the growth rate', h: `
<p>Something goes from 80 to 120 in 6 years. What's the yearly rate? Start with the <b>ratio</b>: 120/80 = 1.5.</p>
<p><b>Discrete:</b> undo the power of 6 with a sixth root.</p>
<pre>(1 + g)⁶ = 1.5
g = 1.5^(1/6) − 1 = 6.99%</pre>
<p><b>Continuous:</b> undo the e with ln.</p>
<pre>e^(6g) = 1.5
g = ln(1.5) ÷ 6 = 6.76%</pre>
<p>Continuous needs a slightly lower rate to get to the same place, because it never stops working.</p>
<p><b>The trap:</b> 50% ÷ 6 = 8.3% is wrong. It ignores growth on growth.</p>
<p>Count the gaps, not the dates. 2010 to 2022 is 12 years.</p>`,
      q: Q('100 grows to 160 in 5 years, continuously. What is g in %? (For 4.2%, type 4.2)', 20 * Math.log(1.6), 'num', 'ln(1.6) ÷ 5 = 0.094, so about 9.4%.') },
    { t: 'How long will it take?', h: `
<p>From 40 to 70, growing at 3%. The ratio is 1.75. The years are stuck up in a power, and ln brings them down.</p>
<pre>continuous:  e^(0.03n) = 1.75
n = ln(1.75) ÷ 0.03 = 18.65

discrete:    1.03ⁿ = 1.75
n = ln(1.75) ÷ ln(1.03) = 18.93</pre>
<p><b>"First year above 70"</b> means round <b>up</b>. Starting in 2010, that's 19 years: 2029.</p>
<p><b>Doubling</b> is just ratio 2: ln 2 ÷ g.</p>
<p><b>Catching up.</b> A is 3 times B. A grows at 1%, B at 4%, both continuous:</p>
<pre>3e^(0.01t) = e^(0.04t)
3 = e^(0.03t)
t = ln 3 ÷ 0.03 = 36.6 years</pre>
<p>Only the <b>gap</b> between the two rates matters.</p>`,
      q: Q('How many years to double at 3.5% continuous?', Math.log(2) / .035, 'num', 'ln 2 ÷ 0.035 = 0.6931 ÷ 0.035 = 19.8 years.') },
    { t: 'Money later is worth less', h: `
<p>The bank pays 5%. Would you take £100 now or £100 in a year? Now, because it would be £105 by then.</p>
<p>So go backwards. What do you need <b>today</b> to have £1,000 in 3 years?</p>
<pre>1000 ÷ 1.05³ = £863.84</pre>
<p>That's its <b>present value</b>. Divide by (1 + r) once for every year you wait.</p>
<p><b>Is a deal worth it?</b> Pay £500 now, get £300 in a year and £300 the year after.</p>
<pre>at 10%:  272.73 + 247.93 − 500
         = +20.66
at 15%:  260.87 + 226.84 − 500
         = −12.29</pre>
<p>That's the <b>NPV</b>. Above 0, do it. Same deal, but a higher rate killed it. That's why high interest rates put firms off investing, and why bond prices fall when rates rise.</p>`,
      q: Q('The rate is 10%. What is £242 in 2 years worth today?', 200, 'money', '242 ÷ 1.1² = 242 ÷ 1.21 = £200.', { tol: .5 }) },
    { t: 'A stream of payments', h: `
<p>£100 a year for 4 years, starting next year, at 10%. The long way:</p>
<pre>100/1.1  = 90.91
100/1.1² = 82.64
100/1.1³ = 75.13
100/1.1⁴ = 68.30
total      316.99</pre>
<p>Each one is the last one × the same number, 1/1.1. So there's a shortcut:</p>
<pre>A × (1 − Rⁿ) / (1 − R)

A = first one, in today's money
R = the multiplier each time
n = how many payments</pre>
<p>When the first one is next year, this tidies up to 100 × (1 − 1.1⁻⁴)/0.1.</p>
<p><b>The trap: today or next year?</b> If the first payment is <b>today</b>, everything comes a year sooner. So × 1.1: £348.69. Always check, it's their favourite trick.</p>`,
      q: Q('£200 a year, 4 payments, the first one today, at 10%. What is it worth?', stream(200, 4, .1, 0), 'money', '200 × (1 − 1.1⁻⁴)/0.1 = 633.97 if it starts next year. Starting today, × 1.1 = £697.37.', { tol: .5 }) },
    { t: 'For ever', h: `
<p>£60 a year, for ever, at 5%. Endless money, but it isn't worth an endless amount:</p>
<pre>C/r = 60/0.05 = £1,200</pre>
<p>Why? Put £1,200 in the bank at 5% and it pays you £60 every year, for ever. Same thing.</p>
<p>C/r is for when the first payment is <b>a year from now</b>. The other two cases:</p>
<p><b>First payment today:</b> it's just one extra payment.</p>
<pre>60 + 1200 = £1,260</pre>
<p><b>First payment in 4 years:</b> stand in year <b>3</b>. From there it starts next year, so it's worth £1,200. Then bring that back 3 years:</p>
<pre>1200 ÷ 1.05³ = £1,036.61</pre>
<p><b>The trap</b> is dividing by 1.05⁴. It's always one year <b>less</b> than the first payment.</p>`,
      q: Q('£80 a year for ever, the first one today, at 4%. What is it worth?', 2080, 'money', '80/0.04 = 2000 for the ones from next year on, plus the 80 today: £2,080.', { tol: .5 }) },
    { t: 'The harder last part', h: `
<p>One habit handles all of these: <b>write the first three terms</b>, spot A and R, then use the shortcut.</p>
<p><b>Payments that grow.</b> 20 payments, the first is £100 next year, growing 2%, at 5%:</p>
<pre>100/1.05,  100×1.02/1.05²,  ...
A = 100/1.05,  R = 1.02/1.05
worth £${stream(100, 20, .05, 1, .02).toFixed(2)}</pre>
<p><b>Every other year.</b> £100 today, in 2 years, in 4 years...</p>
<pre>100,  100/1.05²,  100/1.05⁴
A = 100,  R = 1/1.05²</pre>
<p><b>"What payment makes it worth £1,000?"</b> Work out what £1 a year is worth, then divide. 20 years at 5%, from next year:</p>
<pre>£1 a year is worth ${stream(1, 20, .05, 1).toFixed(3)}
1000 ÷ ${stream(1, 20, .05, 1).toFixed(3)} = £${(1000 / stream(1, 20, .05, 1)).toFixed(2)}</pre>`,
      q: Q('£1 a year for 10 years is worth £8 today. What yearly payment is worth £1,200?', 150, 'money', '1200 ÷ 8 = £150 a year.') },
  ];
  // What a stream is worth, by adding up one payment at a time: n payments of C, first in year k, growing at gr, every `gap` years.
  function stream(C, n, r, k = 1, gr = 0, gap = 1) { let s = 0; for (let i = 0; i < n; i++) s += C * (1 + gr) ** i / (1 + r) ** (k + i * gap); return s; }
  const RATE = [2, 2.5, 3, 4, 5, 6, 8], gbp = v => '£' + v.toLocaleString('en-GB', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }), whole = n => n.toLocaleString('en-GB');
  const onep = (r, k = 1) => g.U.dec(1 + k * r / 100, 4), YRS = n => `${n} year${n === 1 ? '' : 's'}`;
  // Closed forms used for the answers; the tests add the payments up one by one instead.
  const ann = (C, n, r) => C * (1 - (1 + r) ** -n) / r, geo = (A, R, n) => A * (1 - R ** n) / (1 - R);

  skill('pv', 'gr_fwd', 'Grow it forward', () => {
    const y = 50 * ri(2, 20), n = ri(3, 25), c = Math.random() < .5, down = Math.random() < .25, r = pick(RATE), s = down ? -1 : 1, a = c ? y * Math.exp(s * r * n / 100) : y * (1 + s * r / 100) ** n;
    return { text: `£${whole(y)} ${down ? 'shrinks' : 'grows'} at ${r}% a year (${c ? 'continuous' : 'discrete'}) for ${n} years. What is it worth then?`, ans: a, kind: 'money', wrong: [y * (1 + s * r * n / 100), c ? y * (1 + s * r / 100) ** n : y * Math.exp(s * r * n / 100), y * (1 - s * r / 100) ** n],
      steps: c ? [`Continuous: £${whole(y)} × e^(${down ? '−' : ''}${r / 100} × ${n})`, `= ${whole(y)} × e^(${m(g.U.dec(s * r * n / 100, 3))}) = ${gbp(a)}`] : [`Discrete: multiply by ${onep(r, s)} once for each year`, `${whole(y)} × ${onep(r, s)}^${n} = ${gbp(a)}`],
      sim: once(() => { let v = y; if (c) return y * (1 + s * r / 1e8) ** (n * 1e6); for (let i = 0; i < n; i++) v += s * v * r / 100; return v; }) };
  });
  skill('pv', 'gr_rate', 'Find the growth rate', () => {
    let a, b, n, R; do { a = 10 * ri(2, 40); b = 10 * ri(2, 90); n = ri(4, 15); R = b / a; } while (R < 1.15 || R > 5 || Math.log(R) / n < .02); const c = Math.random() < .6, y0 = ri(1995, 2012), con = 100 * Math.log(R) / n, dis = 100 * (R ** (1 / n) - 1), ans = c ? con : dis;
    return { text: `GDP goes from $${a}bn in ${y0} to $${b}bn in ${y0 + n}. What is the ${c ? 'continuous' : 'discrete'} growth rate in %, to 2 decimals? (For 4.25%, type 4.25)`, ans, kind: 'num', tol: .012, wrong: [100 * (R - 1) / n, 100 * Math.log(R) / (n + 1), 100 * Math.log(R)],
      steps: [`Ratio: ${b}/${a} = ${g.U.dec(R, 4)}, over ${n} years`, c ? `Continuous: ln(${g.U.dec(R, 4)}) ÷ ${n}` : `Discrete: ${g.U.dec(R, 4)}^(1/${n}) − 1`, `= ${g.U.dec(ans / 100, 4)}, so ${g.U.dec(ans, 2)}%`],
      sim: once(() => { let lo = 0, hi = 60; for (let i = 0; i < 60; i++) { const q = (lo + hi) / 2, k = c ? 1e6 : 1; if (a * (1 + q / 100 / k) ** (n * k) > b) hi = q; else lo = q; } return lo; }) };
  });
  skill('pv', 'gr_time', 'How long will it take?', () => {
    const t = ri(0, 3);
    if (t === 3) { let k, a, b, T; do { k = ri(2, 6); a = pick([1, 1.5, 2, 2.5]); b = a + pick([1, 1.5, 2, 3, 4]); T = 100 * Math.log(k) / (b - a); } while (T > 120);
      return { text: `Country A's GDP is ${k} times country B's. A grows at ${a}% and B at ${b}%, both continuous. In how many years does B catch up?`, ans: T, kind: 'num', wrong: [100 * Math.log(k) / b, 100 * Math.log(k) / a, 100 * (k - 1) / (b - a)], steps: [`${k}e^(${a / 100}t) = e^(${b / 100}t)`, `Divide by e^(${a / 100}t): ${k} = e^(${g.U.dec((b - a) / 100, 4)}t)`, `t = ln ${k} ÷ ${g.U.dec((b - a) / 100, 4)} = ${g.U.dec(T, 2)} years`],
        sim: once(() => { let A = k, B = 1, i = 0; const s = 1e-4; while (B < A) { A *= Math.exp(a / 100 * s); B *= Math.exp(b / 100 * s); i++; } return i * s; }) }; }
    let a, b, r, n; do { a = 10 * ri(2, 30); b = Math.random() < .25 ? 2 * a : 10 * ri(3, 90); r = pick([1.5, 2, 2.4, 3, 3.5, 4, 5, 6]); n = Math.log(b / a) / (t ? Math.log(1 + r / 100) : r / 100); } while (b / a < 1.2 || b / a > 4 || n % 1 < .08 || n % 1 > .92 || n > 70);
    const R = g.U.dec(b / a, 4), y0 = ri(2000, 2024), w = Math.ceil(n);
    if (t === 2) return { text: `GDP is $${a}bn in ${y0} and grows ${r}% a year (discrete). What is the first year it's above $${b}bn?`, ans: y0 + w, kind: 'int', wrong: [y0 + w - 1, y0 + w + 1, y0 + Math.round(100 * (b / a - 1) / r)], steps: [`${onep(r)}ⁿ has to pass ${b}/${a} = ${R}`, `n = ln(${R}) ÷ ln(${onep(r)}) = ${g.U.dec(n, 2)}`, `Round up to ${w}: ${y0} + ${w} = ${y0 + w}`], sim: once(() => { let y = a, i = y0; while (y <= b) { y *= 1 + r / 100; i++; } return i; }) };
    return { text: `$${a}bn grows at ${r}% a year (${t ? 'discrete' : 'continuous'}). How many years until it's $${b}bn?`, ans: n, kind: 'num', wrong: [100 * (b / a - 1) / r, 100 * b / a / r, n / 2], steps: [`Ratio: ${b}/${a} = ${R}`, t ? `Discrete: ln(${R}) ÷ ln(${onep(r)})` : `Continuous: ln(${R}) ÷ ${g.U.dec(r / 100, 4)}`, `= ${g.U.dec(n, 2)} years`],
      sim: once(() => { let lo = 0, hi = 200; for (let i = 0; i < 60; i++) { const q = (lo + hi) / 2; if (a * (t ? (1 + r / 100) ** q : (1 + r / 1e8) ** (q * 1e6)) > b) hi = q; else lo = q; } return lo; }) };
  });
  skill('pv', 'pv_one', 'Bring it back to today', () => {
    const r = pick(RATE), two = Math.random() < .6, now = two && Math.random() < .5 ? 500 * ri(1, 12) : 0, n1 = ri(2, 6), n2 = n1 + ri(2, 8), c1 = 500 * ri(1, 20), c2 = 1000 * ri(1, 30), P = [[now, 0], [c1, n1], [two ? c2 : 0, n2]].filter(p => p[0]), at = ([c, n]) => c / (1 + r / 100) ** n, ans = P.reduce((s, p) => s + at(p), 0);
    return { text: `You get ${P.map(([c, n]) => `£${whole(c)} ${n ? `in ${n} years` : 'today'}`).join(P.length > 2 ? ', ' : ' and ')}. The rate is ${r}%. What is ${P.length > 1 ? 'it all' : 'that'} worth today?`, ans, kind: 'money', wrong: [P.reduce((s, [c, n]) => s + c / (1 + r * n / 100), 0), P.reduce((s, [c, n]) => s + c / (1 + r / 100) ** (n + 1), 0), P.reduce((s, p) => s + p[0], 0)],
      steps: [...P.map(p => p[1] ? `£${whole(p[0])} ÷ ${onep(r)}^${p[1]} = ${gbp(at(p))}` : `£${whole(p[0])} today is just £${whole(p[0])}`), ...(P.length > 1 ? [`Add them up: ${gbp(ans)}`] : [])],
      sim: once(() => { let v = 0; for (let y = n2; y >= 0; y--) { if (y < n2) v /= 1 + r / 100; P.forEach(([c, n]) => { if (n === y) v += c; }); } return v; }) };
  });
  skill('pv', 'pv_npv', 'Is the deal worth it?', () => {
    let r, n, c, K, V; do { r = pick([3, 4, 5, 6, 8, 10, 12, 15]); n = ri(2, 4); c = 50 * ri(4, 40); K = 100 * Math.round(c * n * (.72 + .28 * Math.random()) / 100); V = ann(c, n, r / 100) - K; } while (Math.abs(V) < 12 || K >= c * n); const mc = Math.random() < .4, all = Array.from({ length: n }, (_, i) => c / (1 + r / 100) ** (i + 1));
    const st = [`Bring each one back: ${all.map(v => v.toFixed(2)).join(' + ')} = ${gbp(V + K)}`, `Take off the £${whole(K)} you pay today: NPV = ${g.U.money(V)}`], q = `Pay £${whole(K)} now and get £${whole(c)} a year for ${n} years, starting in a year. The rate is ${r}%.`;
    return mc ? { text: `${q} Worth it?`, options: ['Yes, NPV is above 0', 'No, NPV is below 0'], ans: V > 0 ? 0 : 1, kind: 'choice', npv: [K, c, n, r], steps: [...st, V > 0 ? 'Above 0, so do it' : `Below 0, so don't, even though you get back more pounds than you put in`] }
      : { text: `${q} What is the NPV? (Negative if it loses.)`, ans: V, kind: 'money', wrong: [c * n - K, 0 - V, V * (1 + r / 100) + K * r / 100], steps: st, sim: once(() => stream(c, n, r / 100) - K) };
  });
  skill('pv', 'pv_ann', 'A fixed number of payments', () => {
    const r = pick(RATE), n = ri(5, 25), C = 50 * ri(1, 12), k = Math.random() < .55 ? 1 : 0, nx = ann(C, n, r / 100), ans = k ? nx : nx * (1 + r / 100);
    return { text: `£${whole(C)} a year, ${n} payments, the first one ${k ? 'in a year' : 'today'}. The rate is ${r}%. What is it worth today?`, ans, kind: 'money', wrong: [k ? nx * (1 + r / 100) : nx, C * n, C * 100 / r],
      steps: [`Starting next year: ${C} × (1 − ${onep(r)}^(−${n}))/${g.U.dec(r / 100, 4)} = ${gbp(nx)}`, k ? 'The first one is in a year, so that\'s it' : `The first one is today, so everything is a year sooner: × ${onep(r)} = ${gbp(ans)}`], sim: once(() => stream(C, n, r / 100, k)) };
  });
  skill('pv', 'pv_perp', 'Payments for ever', () => {
    const r = pick(RATE), C = 20 * ri(1, 20), k = pick([0, 0, 1, 2, 3, 4, 5, 6]), base = 100 * C / r;
    if (Math.random() < .2) { const R = pick([2, 2.5, 4, 5, 8]), V = 100 * C / R; return { text: `£${C} a year for ever, the first one in a year, is worth £${whole(V)}. What is the interest rate in %? (For 4.2%, type 4.2)`, ans: R, kind: 'num', wrong: [2 * R, R + 1, 10 / R], steps: ['Worth = C/r, so r = C ÷ worth', `${C} ÷ ${whole(V)} = ${g.U.dec(R / 100, 4)}, so ${R}%`], sim: once(() => { let lo = 1, hi = 30; for (let i = 0; i < 40; i++) { const q = (lo + hi) / 2; if (stream(C, 3000, q / 100) > V) lo = q; else hi = q; } return lo; }) }; }
    const ans = k ? base / (1 + r / 100) ** (k - 1) : base + C;
    return { text: `£${C} a year for ever, the first one ${k ? `in ${YRS(k)}` : 'today'}. The rate is ${r}%. What is it worth today?`, ans, kind: 'money', wrong: [k === 1 ? base + C : base, base / (1 + r / 100) ** Math.max(k, 1), base * (1 + r / 100) ** k + C],
      steps: [`If the first one were in a year: ${C} ÷ ${g.U.dec(r / 100, 4)} = ${gbp(base)}`, ...(k === 1 ? ['It is, so that\'s the answer'] : k ? [`Stand in year ${k - 1}: from there the first one is a year away, so it's worth ${gbp(base)} then`, `Bring that back ${YRS(k - 1)}: ÷ ${onep(r)}${k > 2 ? '^' + (k - 1) : ''} = ${gbp(ans)}`] : [`Plus the one you get today: ${gbp(base)} + £${C} = ${gbp(ans)}`])],
      sim: once(() => stream(C, 3000, r / 100, k)) };
  });
  skill('pv', 'pv_grow', 'The harder last part', () => {
    const t = ri(0, 2), r = pick(RATE), i = r / 100, C = 50 * ri(1, 10), n = ri(5, 20);
    if (t === 0) { const gr = pick([1, 1.5, 2, 3, 4].filter(x => x < r - .4).concat(r < 3 ? [4] : [])), k = Math.random() < .5 ? 1 : 0, A = k ? C / (1 + i) : C, R = (1 + gr / 100) / (1 + i), ans = geo(A, R, n);
      return { text: `${n} yearly payments. The first is £${C} ${k ? 'in a year' : 'today'}, and each one is ${gr}% bigger than the last. The rate is ${r}%. What are they worth today?`, ans, kind: 'money', wrong: [k ? ans * (1 + i) : ans / (1 + i), stream(C, n, i, k), stream(C, n, gr / 100, k)],
        steps: [`A is the first one in today's money: ${k ? `${C}/${onep(r)} = ${g.U.dec(A, 2)}` : C}`, `R = ${onep(gr)}/${onep(r)} = ${g.U.dec(R, 5)}`, `A(1 − R^${n})/(1 − R) = ${gbp(ans)}`], sim: once(() => stream(C, n, i, k, gr / 100)) }; }
    if (t === 1) { const c = ri(4, 10), Rr = 1 / (1 + i) ** 2, ans = geo(C, Rr, c);
      return { text: `£${C} today, then another £${C} every 2 years, ${c} payments in all. The rate is ${r}%. What are they worth today?`, ans, kind: 'money', wrong: [stream(C, c, i, 0), C * c, stream(C, 2 * c, i, 0)],
        steps: [`First three: ${C}, ${C}/${onep(r)}², ${C}/${onep(r)}⁴`, `A = ${C} and R = 1/${onep(r)}² = ${g.U.dec(Rr, 5)}`, `A(1 − R^${c})/(1 − R) = ${gbp(ans)}`], sim: once(() => stream(C, c, i, 0, 0, 2)) }; }
    const V = 1000 * ri(1, 50), k = Math.random() < .5 ? 1 : 0, one = ann(1, n, i) * (k ? 1 : 1 + i), ans = V / one;
    return { text: `You want ${n} equal yearly payments, the first one ${k ? 'in a year' : 'today'}, worth £${whole(V)} today. The rate is ${r}%. How big is each payment?`, ans, kind: 'money', wrong: [V / n, k ? ans / (1 + i) : ans * (1 + i), V * i],
      steps: [`£1 a year is worth (1 − ${onep(r)}^(−${n}))/${g.U.dec(i, 4)}${k ? '' : ` × ${onep(r)}`} = ${g.U.dec(one, 4)}`, `${whole(V)} ÷ ${g.U.dec(one, 4)} = ${gbp(ans)}`], sim: once(() => { let lo = 0, hi = V; for (let j = 0; j < 80; j++) { const q = (lo + hi) / 2; if (stream(q, n, i, k) > V) hi = q; else lo = q; } return lo; }) };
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
  g.PIC.PICS.opt = {
    'What it does to revenue': { try: 'Start at £10 and raise the price. The box grows until £25, where elasticity hits −1. After that every rise shrinks it.',
      ctl: [{ label: 'Price', min: 5, max: 45, val: 10, unit: '' }],
      draw: ([p]) => { const q = 100 - 2 * p, X = v => 34 + v * 2.9, Y = v => H - 22 - v * 3.1, e = -p / (50 - p);
        return [svg(`<rect x="${X(0)}" y="${Y(p).toFixed(1)}" width="${(X(q) - X(0)).toFixed(1)}" height="${(Y(0) - Y(p)).toFixed(1)}" fill="var(--acc)" opacity=".35"/>` + ln(X(0), Y(0), X(101), Y(0), 'var(--line)', 1) + ln(X(0), Y(0), X(0), Y(52), 'var(--line)', 1) + ln(X(0), Y(50), X(100), Y(0), 'var(--mut)', 3) + `<circle cx="${X(q).toFixed(1)}" cy="${Y(p).toFixed(1)}" r="6" fill="var(--hot)"/>` + txt(X(100), H - 5, 'quantity', 'end') + txt(X(0) + 26, 16, 'price') + txt(X(100), 16, `sold: ${q}`, 'end', 'var(--hot)'), 'A demand line with a box for price times quantity'),
          `Revenue ${p * q}, elasticity ${m(g.U.dec(e, 2))}`, p === 25 ? 'Exactly −1. This is the biggest box you can get.' : p < 25 ? 'Inelastic: raise the price and revenue goes up.' : 'Elastic: raise the price and revenue goes down.']; } },
  };
  g.PIC.PICS.pv = {
    'A stream of payments': { try: 'Slide the rate up and watch the later payments shrink most. Then switch the first payment to today: every bar moves one place earlier and the total goes up.',
      ctl: [{ label: 'Interest rate', min: 0, max: 20, val: 5, unit: '%' }, { label: 'First payment', opts: ['in a year', 'today'], val: 0 }],
      draw: ([r, now]) => { const k = now ? 0 : 1, X = v => 14 + v * 29, bh = v => v * 1.35, base = H - 24, vals = Array.from({ length: 10 }, (_, i) => 100 / (1 + r / 100) ** (k + i)), tot = vals.reduce((a, b) => a + b, 0);
        return [svg(vals.map((v, i) => { const x = X(i + k); return `<rect x="${x}" y="${base - bh(100)}" width="23" height="${bh(100)}" rx="3" fill="var(--card)" stroke="var(--line)"/><rect x="${x}" y="${(base - bh(v)).toFixed(1)}" width="23" height="${bh(v).toFixed(1)}" rx="3" fill="${i ? 'var(--acc)' : 'var(--hot)'}"/>`; }).join('') + Array.from({ length: 11 }, (_, i) => txt(X(i) + 11.5, H - 8, String(i), 'middle')).join('') + txt(W - 6, 16, '10 payments of £100, by year', 'end'), 'Ten payments of 100, each shrunk to what it is worth today'),
          `Worth £${tot.toFixed(2)} today`, r ? `You get £1,000 in all. The last £100 is worth £${vals[9].toFixed(2)} today.` : 'With no interest, waiting costs nothing: the full £1,000.']; } },
  };
})(typeof window !== 'undefined' ? window : globalThis);
