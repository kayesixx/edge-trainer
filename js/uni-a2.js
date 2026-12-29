'use strict';
// Uni maths, Maths A part three: powers, logs and inverses, contour lines with implicit differentiation, and the algebra warm-up. Loads after uni-a.js.
(function (g) {
  const { F, ri, pick, dec, shuffle, gcd, lcm } = g.U, L = g.LESSONS, K = g.UNIKIT, { Q, MC, nz, m, br, terms, W, H, svg, txt, ln, curve } = K;
  // These sims are exact recomputations, not random draws, so each one is worked out once and remembered. Wrong options too close to the answer are dropped.
  const skill = (unit, id, name, gen) => K.skill(unit, id, name, () => { const q = gen(), f = q.sim; if (q.wrong) q.wrong = q.wrong.filter(w => Math.abs(g.U.val(w) - g.U.val(q.ans)) > 2 * g.U.tolFor(q)); if (f) { let v; q.sim = () => v === undefined ? v = f() : v; } return q; });

  const put = (u, id, after) => g.UNI.splice(g.UNI.findIndex(x => x.id === id) + after, 0, u); // place a topic next to an existing one
  const SUP = { 1: '', 2: '²', 3: '³', 4: '⁴', 5: '⁵' }, SUB = { 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 10: '₁₀' };
  const bisect = (f, lo, hi) => { const up = f(hi) > 0; for (let i = 0; i < 80; i++) { const q = (lo + hi) / 2; if ((f(q) > 0) === up) hi = q; else lo = q; } return (lo + hi) / 2; };
  // Slope of the contour through (x, y), found by stepping along it: move x a touch, then find the y that keeps f the same.
  // Slope by walking a tiny way along the curve. Where it's steep, walk up instead of across and turn the answer over.
  const walk = (f, x, y) => { const c = f(x, y), h = 1e-4, at = X => { let v = y; for (let i = 0; i < 30; i++) v -= (f(X, v) - c) / ((f(X, v + 1e-6) - f(X, v - 1e-6)) / 2e-6); return v; }; return (at(x + h) - at(x - h)) / (2 * h); };
  const along = (f, x, y) => Math.abs(f(x + 1e-5, y) - f(x - 1e-5, y)) > Math.abs(f(x, y + 1e-5) - f(x, y - 1e-5)) ? 1 / walk((v, u) => f(u, v), y, x) : walk(f, x, y);
  // A multiple-choice question whose options carry functions, so the tests can check that only the marked one works.
  const choose = (text, t, extra) => { const o = shuffle(t.o); return Object.assign({ text, options: o.map(x => x[0]), ans: o.indexOf(t.o[0]), kind: 'choice', fs: o.map(x => x[1]), steps: [...t.why, `So it's ${t.o[0][0]}`] }, extra); };

  // ================================================================ Maths A: powers, logs, inverses
  put({ id: 'log', mod: 'Maths A', name: 'Powers, Logs and Inverses', tag: 'Undoing things, one step at a time',
    lesson: `
<ul>
<li><b>Multiply:</b> add the powers. <b>Divide:</b> subtract them. <b>Power of a power:</b> multiply.</li>
<li><b>Minus power:</b> 1 over it. <b>Power 1/n:</b> the nth root. a^(m/n): root first, then power.</li>
<li><b>Log:</b> log₂ 8 asks "2 to the what is 8?" So 3. And ln is log base e.</li>
<li><b>Log rules:</b> ln(ab) = ln a + ln b. ln(a/b) = ln a − ln b. ln(aⁿ) = n ln a.</li>
<li><b>No rule</b> for ln(a + b). You can't split it.</li>
<li><b>Letter in the power?</b> Take ln. aˣ = b gives x = ln b/ln a.</li>
<li><b>Logs only take positive numbers.</b> Check every answer in the original.</li>
<li><b>Inverse:</b> solve for x. Undo the last thing done first.</li>
<li><b>Base below 1</b> (like ½): the log goes <b>down</b> as x goes up.</li>
</ul>` }, 'rules', 0);
  L.log = [
    { t: 'What a power means', h: `
<p>2³ is 2 × 2 × 2. Go down the list and halve each time:</p>
<pre>2³  = 8
2²  = 4
2¹  = 2
2⁰  = 1
2⁻¹ = 1/2
2⁻² = 1/4</pre>
<p>So anything to the 0 is 1, and a <b>minus power</b> means 1 over it.</p>
<p>The rules are just counting:</p>
<pre>2³ × 2² = 2⁵    (add)
2⁵ ÷ 2² = 2³    (subtract)
(2³)²   = 2⁶    (multiply)</pre>
<p><b>The trap:</b> they only work with the <b>same base</b>. You can't join up 2³ × 5².</p>`,
      q: Q('What is 2⁷ × 2⁻³?', 16, 'int', 'Add the powers: 7 − 3 = 4, and 2⁴ = 16.') },
    { t: 'Fractions in the power', h: `
<p>What is 9^(1/2)? Use the rule for a power of a power:</p>
<pre>9^(1/2) squared = 9¹ = 9</pre>
<p>So 9^(1/2) is the thing that squares to 9. It's 3, the square root. In the same way, 1/3 is the cube root.</p>
<p>For 27^(2/3), the bottom is the root and the top is the power. Do the <b>root first</b>, it keeps the numbers small:</p>
<pre>cube root of 27 = 3
3² = 9</pre>
<p><b>Going backwards.</b> x^(3/2) = 27? Raise both sides to the flipped power:</p>
<pre>x = 27^(2/3) = 9</pre>
<p><b>The trap:</b> x² = 9 has two answers, 3 and −3. So does any even power of x that equals something positive.</p>`,
      q: Q('What is 16^(3/4)?', 8, 'int', 'Fourth root of 16 is 2, and 2³ = 8.') },
    { t: 'A log is a question', h: `
<p>log₂ 8 asks: <b>2 to the what is 8?</b> The answer is 3. That's all a log is.</p>
<pre>log₂ 8     = 3    2³ = 8
log₁₀ 100  = 2    10² = 100
log₁₀ 0.01 = −2   10⁻² = 0.01
log₅ 1     = 0    5⁰ = 1</pre>
<p><b>ln</b> is a log with base e (about 2.718). So ln(e³) = 3.</p>
<p>What about log₂(−4)? 2 to the what is −4? Nothing works, because powers of 2 are always positive. So <b>you can only log a positive number</b>.</p>
<p>Not a nice one? Use ln on your calculator:</p>
<pre>log₃ 7 = ln 7 ÷ ln 3 = 1.771</pre>`,
      q: Q('What is log₂(1/16)?', -4, 'int', '2 to the what is 1/16? 2⁴ = 16, so 2⁻⁴ = 1/16.') },
    { t: 'The three log rules', h: `
<p>Try log₂(4 × 8). That's log₂ 32 = 5. But log₂ 4 = 2 and log₂ 8 = 3, and 2 + 3 = 5.</p>
<p>Logs <b>are</b> powers, so they follow the power rules:</p>
<pre>ln(ab)  = ln a + ln b
ln(a/b) = ln a − ln b
ln(aⁿ)  = n × ln a</pre>
<p>Use them to squash things together:</p>
<pre>ln(x²y) − ln(xy)
= ln(x²y/(xy))
= ln x</pre>
<p><b>The trap:</b> ln(a + b) is <b>not</b> ln a + ln b. Check it: ln(1 + 1) = 0.69, but ln 1 + ln 1 = 0. There's no rule for a plus inside.</p>`,
      q: Q('What is log₆ 4 + log₆ 9?', 2, 'int', 'Multiply the insides: log₆ 36, and 6² = 36.') },
    { t: 'Letter in the power', h: `
<p>5 × 2ˣ = 40. Get the power on its own first:</p>
<pre>2ˣ = 8
x = 3</pre>
<p>What if it isn't a nice number? 3ˣ = 20. Take ln of both sides, and x drops down:</p>
<pre>x × ln 3 = ln 20
x = ln 20 ÷ ln 3 = 2.727</pre>
<p>With e it's even shorter, because ln undoes e:</p>
<pre>e^(2x) = 5
2x = ln 5
x = ln 5 ÷ 2 = 0.805</pre>
<p><b>The trap:</b> ln 20 ÷ ln 3 is not ln(20/3). Work out each ln, then divide.</p>`,
      q: Q('4e^(3x) = 24. What is x?', Math.log(6) / 3, 'num', 'Divide by 4: e^(3x) = 6. So 3x = ln 6 and x = ln 6 ÷ 3 = 0.597.') },
    { t: 'Equations full of logs', h: `
<p>ln x + ln(x − 1) = ln 6. Squash the left into one log:</p>
<pre>ln(x(x − 1)) = ln 6
x² − x = 6
x² − x − 6 = 0
(x − 3)(x + 2) = 0</pre>
<p>So x = 3 or x = −2. <b>Now check both in the original.</b></p>
<p>x = −2 needs ln(−2), which doesn't exist. Bin it. The answer is <b>x = 3</b>.</p>
<p>That's the whole trick of these questions. One root nearly always gets thrown out.</p>
<p><b>What x is allowed?</b> That's the <b>domain</b>. The three things to watch:</p>
<pre>ln(x + 3)   needs x &gt; −3
1/(x − 5)   needs x ≠ 5
√(x − 2)    needs x ≥ 2</pre>`,
      q: Q('ln x + ln(x − 2) = ln 15. What is x?', 5, 'int', 'x² − 2x − 15 = 0, so (x − 5)(x + 3) = 0. x = −3 can\'t go in a log, so x = 5.') },
    { t: 'Undoing a function', h: `
<p>Socks on, then shoes on. To undo it, shoes come off <b>first</b>. An inverse works the same way.</p>
<p>Take y = (4 + ln(3x))/2. What happens to x, in order?</p>
<pre>× 3,  ln,  + 4,  ÷ 2</pre>
<p>Now undo it from the end:</p>
<pre>× 2:   2y = 4 + ln(3x)
− 4:   2y − 4 = ln(3x)
e^:    e^(2y − 4) = 3x
÷ 3:   x = e^(2y − 4)/3</pre>
<p>What undoes what:</p>
<pre>ln      ↔  e^
log₃    ↔  3^
cube    ↔  cube root</pre>
<p><b>The trap:</b> the ÷ 3 is outside the e^, because × 3 was the very first thing.</p>
<p>An inverse only exists if each y comes from <b>one</b> x. y = x² fails: 9 comes from both 3 and −3.</p>`,
      q: MC('What is the inverse of y = 1 + 2e^x?', ['x = ln((y − 1)/2)', 'x = ln(y − 1)/2', 'x = ln(2(y − 1))', 'x = e^((y − 1)/2)'], 0, 'Take off 1, divide by 2, then ln. The ÷ 2 happens before the ln, so it stays inside.') },
    { t: 'When you can\'t solve it', h: `
<p>For which x is 2ˣ &gt; log½(x) + 5? (That's log base ½.) No algebra will crack this. So <b>sketch</b> it.</p>
<p><b>Left side:</b> 2ˣ always goes up.</p>
<p><b>Right side:</b> base ½ is odd. ½ to the what is 4? −2. The bigger x is, the lower it goes:</p>
<pre>log½(1) = 0
log½(2) = −1
log½(4) = −2</pre>
<p>One goes up, one goes down. They can only cross <b>once</b>. Find it by trying easy numbers:</p>
<pre>x = 1:  2  against  0 + 5 = 5
x = 2:  4  against −1 + 5 = 4  ✓</pre>
<p>They meet at 2. After that the left is bigger, so the answer is <b>x &gt; 2</b>.</p>
<p><b>The trap:</b> thinking every log goes up. If the base is below 1, it goes down.</p>`,
      q: Q('3ˣ > log½(x) + 3. The answer is x > what?', 1, 'int', 'Try x = 1: 3 against 0 + 3 = 3. They meet there, the left goes up and the right goes down, so x > 1.') },
  ];

  skill('log', 'lg_pow', 'Fraction and minus powers', () => {
    let r, d, p; do { r = ri(2, 5); d = ri(2, 4); p = ri(1, 4); } while (gcd(p, d) !== 1 || r ** d > 256 || r ** p > 130);
    const b = r ** d, root = ['', '', 'Square', 'Cube', 'Fourth'][d], up = r ** p;
    if (Math.random() < .4 && p > 1) return { text: `x^(${p}/${d}) = ${up} and x > 0. What is x?`, ans: b, kind: 'int', wrong: [up ** 2, r, up],
      steps: [`Raise both sides to the flipped power: x = ${up}^(${d}/${p})`, `${['', '', 'Square', 'Cube', 'Fourth'][p]} root of ${up} is ${r}, and ${r}^${d} = ${b}`], sim: () => bisect(x => x ** (p / d) - up, 0, 300) };
    const neg = Math.random() < .5, ans = neg ? F(1, up) : up;
    return { text: `What is ${b}^(${neg ? '−' : ''}${p}/${d})?`, ans, kind: neg ? 'frac' : 'int', wrong: neg ? [up, F(1, b), F(1, r)] : [r, b, b * p],
      steps: [`${root} root of ${b} is ${r}`, ...(p > 1 ? [`${r}^${p} = ${up}`] : []), ...(neg ? [`The minus means 1 over it: 1/${up}`] : [])], sim: () => Math.exp((neg ? -1 : 1) * p / d * Math.log(b)) };
  });
  skill('log', 'lg_val', 'Work out a log', () => {
    const t = ri(0, 4), half = t === 4, e = t === 3, b = half ? 2 : e ? 0 : pick([2, 3, 4, 5, 10]), k = e ? nz(-5, 6) : b === 2 ? nz(-5, 6) : nz(-3, 4), v = b ** Math.abs(k);
    const inside = e ? (k < 0 ? `1/e${k === -1 ? '' : '^' + -k}` : `e${k === 1 ? '' : '^' + k}`) : k < 0 ? `1/${v}` : String(v), ans = half ? -k : k, name = half ? 'log½' : e ? 'ln' : 'log' + SUB[b], base = half ? '½' : e ? 'e' : String(b);
    return { text: `What is ${name}(${inside})?`, ans, kind: 'int', wrong: [-ans, ans + 1, e ? 1 : v],
      steps: [`Ask: ${base} to the what is ${inside}?`, half ? `2 to the ${m(k)} is ${inside}. Base ½ flips the sign` : `${base} to the ${m(k)}`, `So it's ${m(ans)}`], sim: () => Math.log((e ? Math.E : b) ** k) / (half ? Math.log(.5) : e ? 1 : Math.log(b)) };
  });
  skill('log', 'lg_rule', 'Squash the logs', () => {
    if (Math.random() < .45) { const p = nz(-4, 7), q = nz(-4, 7), a = ri(2, 4), b = ri(1, 3), over = Math.random() < .5, ans = a * p + (over ? -1 : 1) * b * q;
      return { text: `ln a = ${m(p)} and ln b = ${m(q)}. What is ln(a${SUP[a]}${over ? '/' : ''}b${SUP[b]})?`, ans, kind: 'int', wrong: [a * p - (over ? -1 : 1) * b * q, p ** a + q ** b, p + q],
        steps: [`Split it: ${a} ln a ${over ? '−' : '+'} ${b === 1 ? '' : b + ' '}ln b`, `${a} × ${br(p)} ${over ? '−' : '+'} ${b} × ${br(q)} = ${m(ans)}`], sim: () => { const A = Math.exp(p), B = Math.exp(q); return Math.log(A ** a * B ** (over ? -b : b)); } }; }
    let b, k, u, v, w; do { b = pick([2, 3, 4, 5, 6, 10]); k = ri(1, 4); w = ri(1, 6); v = ri(2, 20); u = b ** k * w / v; } while (u % 1 || u < 2 || u > 120 || b ** k > 1000);
    const n = 'log' + SUB[b];
    return { text: `What is ${n}(${u}) + ${n}(${v})${w > 1 ? ` − ${n}(${w})` : ''}?`, ans: k, kind: 'int', wrong: [b ** k, k + 1, k - 1],
      steps: [`Plus means multiply${w > 1 ? ', minus means divide' : ''}: ${n}(${u} × ${v}${w > 1 ? ` ÷ ${w}` : ''}) = ${n}(${b ** k})`, `${b} to the ${k} is ${b ** k}, so ${k}`], sim: () => (Math.log(u) + Math.log(v) - Math.log(w)) / Math.log(b) };
  });
  skill('log', 'lg_solve', 'Letter in the power', () => {
    const t = ri(0, 2), a = ri(2, 9);
    if (t === 0) { const b = pick([2, 3, 4, 5]), k = ri(2, b === 2 ? 6 : 3), s = nz(-3, 4), ans = k - s;
      return { text: `${a} × ${b}^(x ${s < 0 ? '−' : '+'} ${Math.abs(s)}) = ${a * b ** k}. What is x?`, ans, kind: 'int', wrong: [k, k + s, b ** k - s],
        steps: [`Divide by ${a}: the power of ${b} is ${b ** k}`, `${b}^${k} = ${b ** k}, so x ${s < 0 ? '−' : '+'} ${Math.abs(s)} = ${k}`, `x = ${m(ans)}`], sim: () => bisect(x => a * b ** (x + s) - a * b ** k, -20, 20) }; }
    let c; const k = ri(2, 6), b = pick([2, 3, 5, 6, 7]); do c = ri(3, 60); while (Number.isInteger(+(Math.log(c) / Math.log(b)).toFixed(9)) || c === b);
    if (t === 1) { const ans = Math.log(c) / k; return { text: `${a}e^(${k}x) = ${a * c}. What is x, to 3 decimals?`, ans, kind: 'num', wrong: [Math.log(a * c) / k, Math.log(c), Math.log(c / k)],
      steps: [`Divide by ${a}: e^(${k}x) = ${c}`, `ln undoes e: ${k}x = ln ${c} = ${dec(Math.log(c))}`, `x = ${dec(ans)}`], sim: () => bisect(x => a * Math.exp(k * x) - a * c, -5, 10) }; }
    const ans = Math.log(c) / Math.log(b);
    return { text: `${b}ˣ = ${c}. What is x, to 3 decimals?`, ans, kind: 'num', wrong: [Math.log(c / b), Math.log(c) / b, c / b],
      steps: [`Take ln: x × ln ${b} = ln ${c}`, `x = ln ${c} ÷ ln ${b} = ${dec(Math.log(c))} ÷ ${dec(Math.log(b))} = ${dec(ans)}`], sim: () => bisect(x => b ** x - c, -5, 10) };
  });
  skill('log', 'lg_eq', 'Log equations', () => {
    if (Math.random() < .5) { const d = nz(-6, 6), r = Math.max(d, 0) + ri(1, 7), N = r * (r - d), o = d - r;
      return { text: `ln x + ln(x ${d < 0 ? '+' : '−'} ${Math.abs(d)}) = ln ${N}. What is x?`, ans: r, kind: 'int', wrong: [-o, r + Math.abs(d), N],
        steps: [`One log: x(x ${d < 0 ? '+' : '−'} ${Math.abs(d)}) = ${N}`, `${terms([[1, 'x²'], [-d, 'x'], [-N, '']])} = 0, so x = ${r} or x = ${m(o)}`, `You can't take ln of ${m(o)}, so x = ${r}`], sim: () => bisect(x => Math.log(x) + Math.log(x - d) - Math.log(N), Math.max(d, 0) + 1e-9, 100) }; }
    let r, s; do { r = ri(2, 9); s = ri(1, 9); } while (r === s); const a = r - s, b = r * s;
    return { text: `2 ln x = ln(${terms(a > 0 ? [[a, 'x'], [b, '']] : [[b, ''], [a, 'x']])}). What is x?`, ans: r, kind: 'int', wrong: [s, b, r + s],
      steps: [`2 ln x is ln(x²), so x² = ${terms(a > 0 ? [[a, 'x'], [b, '']] : [[b, ''], [a, 'x']])}`, `${terms([[1, 'x²'], [-a, 'x'], [-b, '']])} = 0, so x = ${r} or x = −${s}`, `You can't take ln of −${s}, so x = ${r}`], sim: () => bisect(x => x * x - a * x - b, 1e-9, 200) };
  });
  // Each template: the function, some x values it's happy with, and options with the right inverse first.
  const INV = [
    (a, b, c) => ({ y: `(${a} + ln(${b}x))/${c}`, f: x => (a + Math.log(b * x)) / c, xs: [.7, 1.4, 2.3], why: [`× ${c}, then − ${a}: ${c}y − ${a} = ln(${b}x)`, `e^ undoes ln, then ÷ ${b}`],
      o: [[`x = e^(${c}y − ${a})/${b}`, y => Math.exp(c * y - a) / b], [`x = e^(${c}y + ${a})/${b}`, y => Math.exp(c * y + a) / b], [`x = ${b}e^(${c}y − ${a})`, y => b * Math.exp(c * y - a)], [`x = ln(${c}y − ${a})/${b}`, y => Math.log(c * y - a) / b]] }),
    (a, b, c) => ({ y: `(${a}x^(1/3) − ${b})/${c}`, f: x => (a * Math.cbrt(x) - b) / c, xs: [.7, 1.4, 2.3], why: [`× ${c}, then + ${b}: ${c}y + ${b} = ${a}x^(1/3)`, `÷ ${a}, then cube all of it`],
      o: [[`x = ((${c}y + ${b})/${a})³`, y => ((c * y + b) / a) ** 3], [`x = ((${c}y − ${b})/${a})³`, y => ((c * y - b) / a) ** 3], [`x = ((${c}y + ${b})/${a})^(1/3)`, y => Math.cbrt((c * y + b) / a)], [`x = (${c}y + ${b})³/${a}`, y => (c * y + b) ** 3 / a]] }),
    (a, b, c) => { const k = pick([2, 3, 5]); return { y: `log${SUB[k]}(${a}x − ${b})/${c}`, f: x => Math.log(a * x - b) / Math.log(k) / c, xs: [b / a + .6, b / a + 1.3, b / a + 2.2], why: [`× ${c}: ${c}y = log${SUB[k]}(${a}x − ${b})`, `${k}^ undoes log${SUB[k]}: ${k}^(${c}y) = ${a}x − ${b}`, `+ ${b}, then ÷ ${a}`],
      o: [[`x = (${k}^(${c}y) + ${b})/${a}`, y => (k ** (c * y) + b) / a], [`x = (${k}^(${c}y) − ${b})/${a}`, y => (k ** (c * y) - b) / a], [`x = (${k}^(y/${c}) + ${b})/${a}`, y => (k ** (y / c) + b) / a], [`x = ${k}^(${c}y)/${a} + ${b}`, y => k ** (c * y) / a + b]] }; },
    (a, b) => ({ y: `${a} + ${b}e^(−x)`, f: x => a + b * Math.exp(-x), xs: [.4, 1.1, 1.9], why: [`− ${a}, then ÷ ${b}: (y − ${a})/${b} = e^(−x)`, 'ln undoes e^, and the minus on x moves to the front'],
      o: [[`x = −ln((y − ${a})/${b})`, y => -Math.log((y - a) / b)], [`x = ln((y − ${a})/${b})`, y => Math.log((y - a) / b)], [`x = −ln(y − ${a})/${b}`, y => -Math.log(y - a) / b], [`x = −ln((y + ${a})/${b})`, y => -Math.log((y + a) / b)]] }),
    (a, b) => { const k = pick([3, 4, 5]); return { y: `${k}^(ln(${a}x + ${b}))`, f: x => k ** Math.log(a * x + b), xs: [.4, 1.1, 1.9], why: [`log${SUB[k]} undoes ${k}^: log${SUB[k]}(y) = ln(${a}x + ${b})`, `e^ undoes ln, then − ${b}, then ÷ ${a}`],
      o: [[`x = (e^(log${SUB[k]}(y)) − ${b})/${a}`, y => (y ** (1 / Math.log(k)) - b) / a], [`x = (${k}^(ln y) − ${b})/${a}`, y => (k ** Math.log(y) - b) / a], [`x = (e^(y/${k}) − ${b})/${a}`, y => (Math.exp(y / k) - b) / a], [`x = (e^(log${SUB[k]}(y)) + ${b})/${a}`, y => (y ** (1 / Math.log(k)) + b) / a]] }; },
    (a, b) => ({ y: `${a}/(x + ${b})`, f: x => a / (x + b), xs: [.4, 1.1, 1.9], why: [`× (x + ${b}), then ÷ y: x + ${b} = ${a}/y`, `− ${b}`],
      o: [[`x = ${a}/y − ${b}`, y => a / y - b], [`x = ${a}/y + ${b}`, y => a / y + b], [`x = ${a}/(y + ${b})`, y => a / (y + b)], [`x = y/${a} − ${b}`, y => y / a - b]] }),
  ];
  skill('log', 'lg_inv', 'Find the inverse', () => { const a = ri(2, 6), t = pick(INV)(a, ri(2, 9), ri(2, 5)); return choose(`y = ${t.y}. What is the inverse?`, t, { ys: t.xs.map(x => [x, t.f(x)]) }); });
  skill('log', 'lg_ineq', 'Sketch and find the crossing', () => {
    let B, j, x0, a; do { B = pick([2, 2, 3]); j = ri(0, 2); x0 = B ** j; a = ri(2, 6); } while (x0 > 4 || a ** x0 > 260); const k = a ** x0 + j, more = Math.random() < .7, n = B === 2 ? 'log½' : 'log⅓', b = B === 2 ? '½' : '⅓';
    return { text: `${a}ˣ ${more ? '>' : '<'} ${n}(x) + ${k}, with x > 0. ${more ? 'The answer is x > what?' : 'It holds for x between 0 and what?'}`, ans: x0, kind: 'int', wrong: [x0 + 1, x0 + 2, k],
      steps: [`${a}ˣ goes up. ${n} goes down, because its base is below 1. So they cross once`, `Try easy numbers. At x = ${x0}: ${a}^${x0} = ${a ** x0}, and ${n}(${x0}) + ${k} = ${m(-j)} + ${k} = ${a ** x0} ✓`, more ? `To the right the left side is bigger: x > ${x0}` : `To the left the right side is bigger: 0 < x < ${x0}`],
      sim: () => bisect(x => a ** x + Math.log(x) / Math.log(B) - k, 1e-6, 10) };
  });

  // ================================================================ Maths A: contour lines and implicit differentiation
  put({ id: 'contour', mod: 'Maths A', name: 'Contours and Implicit Slopes', tag: 'Lines of equal height, and how steep they are',
    lesson: `
<ul>
<li><b>Contour:</b> every (x, y) where f gives the same number c.</li>
<li><b>Find it:</b> set f = c and solve for y.</li>
<li><b>Two contours never cross.</b> A point can't have two heights.</li>
<li><b>Names:</b> same utility is an indifference curve. Same output is an isoquant. Same cost is an isocost.</li>
<li><b>Returns to scale</b> of KᵃLᵇ: a + b = 1 constant, above 1 increasing, below 1 decreasing.</li>
<li><b>Implicit:</b> differentiate both sides in x. Every y term gets × dy/dx. xy needs the product rule.</li>
<li><b>Shortcut:</b> dy/dx = −fx/fy. Everything on one side first.</li>
<li><b>MRS</b> = MUx/MUy, how much y you'd swap for one more x. The slope is minus that.</li>
</ul>` }, 'partial', 1);
  L.contour = [
    { t: 'Lines of equal height', h: `
<p>On a walking map, each brown line joins places at the same height. A function of two letters has a map like that too.</p>
<p>Take f = xy. Which points have height 12?</p>
<pre>(1, 12)  →  12
(2, 6)   →  12
(3, 4)   →  12
(4, 3)   →  12</pre>
<p>Join them up and you have the <b>contour</b> at 12. Pick another height, like 20, and you get another curve further out.</p>
<p><b>Can two contours cross?</b> No. The point where they met would have to be at height 12 and height 20 at once.</p>`,
      q: Q('A contour of f = x²y goes through (2, 5). It also goes through (1, y). What is y?', 20, 'int', 'The height is 4 × 5 = 20. At x = 1, 1 × y = 20.') },
    { t: 'Write the contour as y = ...', h: `
<p>Always the same two moves: <b>set f = c, then solve for y</b>.</p>
<p>f = 2 + e^(x + 3y), at height 9:</p>
<pre>2 + e^(x + 3y) = 9
e^(x + 3y) = 7
x + 3y = ln 7
y = (ln 7 − x)/3</pre>
<p>With logs, squash them first. f = 2 ln y + 5 ln x, at height 4:</p>
<pre>ln(y²x⁵) = 4
y²x⁵ = e⁴
y = √(e⁴/x⁵)</pre>
<p><b>The trap:</b> take the 2 off <b>before</b> using ln. ln(9) − 2 isn't ln(7).</p>
<p>In a multiple choice, work it out yourself before you look. The wrong options are built from the usual slips.</p>`,
      q: MC('f = 5 − 2xy³. What is the contour at height 1?', ['y = (2/x)^(1/3)', 'y = (−2/x)^(1/3)', 'y = 2/(3x)', 'y = (2x)^(1/3)'], 0, '5 − 2xy³ = 1, so 2xy³ = 4 and y³ = 2/x. Cube root.') },
    { t: 'The economics names', h: `
<p>You already know contours. Economists just call them different things:</p>
<pre>same utility:  indifference curve
same output:   isoquant
same cost:     isocost</pre>
<p>Isoquant of Q = K^0.5 × L^0.5 at 6: square both sides, KL = 36, so <b>K = 36/L</b>.</p>
<p><b>Returns to scale.</b> What happens if you double everything? Try Q = K^0.5 × L^0.7:</p>
<pre>(2K)^0.5 × (2L)^0.7
= 2^0.5 × 2^0.7 × Q
= 2^1.2 × Q
= 2.30 × Q</pre>
<p>Double the inputs, more than double the output. That's <b>increasing</b>. So just add the powers: above 1 increasing, exactly 1 constant, below 1 decreasing.</p>
<p>A number in front, like 10K^0.5L^0.7, changes nothing.</p>`,
      q: MC('Q = 8K^0.6 × L^0.3. Returns to scale?', ['Increasing', 'Constant', 'Decreasing'], 2, '0.6 + 0.3 = 0.9, below 1. Double the inputs and you get less than double. The 8 doesn\'t matter.') },
    { t: 'When y won\'t come out', h: `
<p>x² + y² = 25 is a circle. How steep is it at (3, 4)? You could solve for y, but it's messy. For y⁵ + xy = 3 you <b>can't</b> solve at all.</p>
<p>So leave y where it is, and differentiate both sides in x. The idea: <b>y changes when x does</b>. So every y term gets an extra × dy/dx. That's the chain rule.</p>
<pre>x²   →  2x
y²   →  2y × dy/dx
25   →  0</pre>
<p>Put it together and solve for dy/dx:</p>
<pre>2x + 2y × dy/dx = 0
dy/dx = −2x/(2y) = −x/y</pre>
<p>At (3, 4) that's −3/4. An answer with y in it is normal, because the steepness depends on where you're standing.</p>`,
      q: Q('x² + y² = 100. What is dy/dx at (8, 6)?', F(-4, 3), 'num', '−x/y = −8/6 = −4/3.') },
    { t: 'x and y multiplied', h: `
<p>xy is two things multiplied, and both are moving. So it's the <b>product rule</b>:</p>
<pre>xy  →  1 × y + x × dy/dx</pre>
<p>Now a full one: x² + xy + y² = 7, at (1, 2).</p>
<pre>2x + y + x(dy/dx) + 2y(dy/dx) = 0</pre>
<p>Get the dy/dx terms together, everything else on the other side:</p>
<pre>(x + 2y) × dy/dx = −(2x + y)
dy/dx = −(2x + y)/(x + 2y)</pre>
<p>At (1, 2): −4/5.</p>
<p><b>The trap:</b> turning xy into just x × dy/dx. You lose the y, and it's the most common slip on these.</p>`,
      q: Q('xy + y² = 10. What is dy/dx at (3, 2)?', F(-2, 7), 'num', 'y + x(dy/dx) + 2y(dy/dx) = 0, so dy/dx = −y/(x + 2y) = −2/7.') },
    { t: 'The shortcut', h: `
<p>There's a one-line version, using partial derivatives:</p>
<pre>dy/dx = −fx/fy</pre>
<p>Same example, x² + xy + y²:</p>
<pre>fx = 2x + y     (y frozen)
fy = x + 2y     (x frozen)
dy/dx = −(2x + y)/(x + 2y)  ✓</pre>
<p><b>Why the minus?</b> On a contour the height can't change. Going right changes it by fx, so y has to move the other way to cancel that out.</p>
<p>Three traps:</p>
<ul><li>Move <b>everything to one side</b> first.</li>
<li>x goes on <b>top</b>. It's upside down compared with dy/dx.</li>
<li>Don't write any dy/dx while you do fx and fy. That's the other method.</li></ul>
<p>If the question says "use implicit differentiation", show the long way. Then check it with this.</p>`,
      q: Q('x³ − y² = 4. What is dy/dx at (2, 2)?', 3, 'num', 'fx = 3x² = 12 and fy = −2y = −4. So −12/(−4) = 3. The two minuses cancel.') },
    { t: 'With e and ln', h: `
<p>Nothing new, just take care with the inside. 2 ln x + e^(y + 1) = x:</p>
<pre>ln term:  2/x
e term:   e^(y + 1) × dy/dx
right:    1</pre>
<pre>dy/dx = (1 − 2/x)/e^(y + 1)</pre>
<p>What about e^(xy)? The inside is xy, so its derivative is a product rule:</p>
<pre>e^(xy) × (y + x × dy/dx)</pre>
<p>With the shortcut, that's fx = y e^(xy) and fy = x e^(xy). The e^(xy) cancels, so the slope of e^(xy) = 5 is just <b>−y/x</b>.</p>
<p>Makes sense: if e^(xy) is stuck at 5, then xy is stuck at ln 5. It's the same curve.</p>`,
      q: Q('x² + 4 ln y = 9. What is dy/dx at (3, 1)?', -1.5, 'num', '2x + (4/y) × dy/dx = 0, so dy/dx = −2xy/4 = −6/4 = −1.5.') },
    { t: 'What the slope tells you', h: `
<p>u = xy, and you have 4 of x and 8 of y. The slope of your indifference curve:</p>
<pre>−MUx/MUy = −y/x = −8/4 = −2</pre>
<p>So for one more x, you'd give up about <b>2</b> of y and feel the same. That 2 is the <b>MRS</b> (the slope without its minus).</p>
<p>Now move along to 8 of x and 4 of y. The MRS is 0.5. You have loads of x, so another one isn't worth much to you.</p>
<p>For any xᵃyᵇ there's a quick form:</p>
<pre>MRS = (a/b) × (y/x)</pre>
<p>It's −fx/fy every time:</p>
<pre>budget line:  −px/py
isoquant:     −MPL/MPK
isocost:      −w/r</pre>
<p>(With L along the bottom and K up the side for the last two.)</p>`,
      q: Q('u = x^0.6 × y^0.2. What is the MRS at x = 3, y = 5?', 5, 'num', '(0.6/0.2) × (5/3) = 3 × 5/3 = 5.') },
  ];

  const CON = [
    () => { let a, d; do { a = ri(2, 6); d = ri(2, 7); } while (gcd(a, d) > 1); const p = ri(2, 4), c = ri(1, 6), k = c + d; return { y: `${k} − ${a}x${SUP[p]}y³`, c, f: (x, y) => k - a * x ** p * y ** 3, why: [`${a}x${SUP[p]}y³ = ${k} − ${c} = ${d}`, `y³ = ${d}/(${a}x${SUP[p]}), then cube root`],
      o: [[`y = (${d}/(${a}x${SUP[p]}))^(1/3)`, x => Math.cbrt(d / a / x ** p)], [`y = (−${d}/(${a}x${SUP[p]}))^(1/3)`, x => -Math.cbrt(d / a / x ** p)], [`y = ${d}/(${3 * a}x${SUP[p]})`, x => d / (3 * a * x ** p)], [`y = (${d}x${SUP[p]}/${a})^(1/3)`, x => Math.cbrt(d * x ** p / a)]] }; },
    () => { const k = ri(1, 6), v = ri(2, 9), a = ri(2, 5), c = k + v; return { y: `${k} + e^(x + ${a}y)`, c, f: (x, y) => k + Math.exp(x + a * y), why: [`e^(x + ${a}y) = ${c} − ${k} = ${v}`, `x + ${a}y = ln ${v}`],
      o: [[`y = (ln ${v} − x)/${a}`, x => (Math.log(v) - x) / a], [`y = ln ${v} − x/${a}`, x => Math.log(v) - x / a], [`y = (ln ${c} − ${k} − x)/${a}`, x => (Math.log(c) - k - x) / a], [`y = (ln ${v} + x)/${a}`, x => (Math.log(v) + x) / a]] }; },
    () => { let a, b; do { a = ri(2, 4); b = ri(2, 5); } while (gcd(a, b) > 1); const c = ri(2, 9); return { y: `${a} ln y + ${b} ln x`, c, f: (x, y) => a * Math.log(y) + b * Math.log(x), why: [`One log: ln(y${SUP[a]}x${SUP[b]}) = ${c}`, `y${SUP[a]} = e^${c}/x${SUP[b]}, then the ${['', '', 'square', 'cube', 'fourth'][a]} root`],
      o: [[`y = (e^${c}/x${SUP[b]})^(1/${a})`, x => (Math.exp(c) / x ** b) ** (1 / a)], [`y = (e^${c} − x${SUP[b]})^(1/${a})`, x => (Math.exp(c) - x ** b) ** (1 / a)], [`y = e^${c}/(${a}x${SUP[b]})`, x => Math.exp(c) / (a * x ** b)], [`y = (e^${c} × x${SUP[b]})^(1/${a})`, x => (Math.exp(c) * x ** b) ** (1 / a)]] }; },
    () => { const a = ri(2, 5), b = ri(2, 5), d = ri(1, 5), e = ri(2, 6), c = ri(8, 20); return { y: `${a}e^(${b}y − ${d}) − ${e}x²`, c, f: (x, y) => a * Math.exp(b * y - d) - e * x * x, why: [`e^(${b}y − ${d}) = (${c} + ${e}x²)/${a}`, `ln, then + ${d}, then ÷ ${b}`],
      o: [[`y = (ln((${c} + ${e}x²)/${a}) + ${d})/${b}`, x => (Math.log((c + e * x * x) / a) + d) / b], [`y = (ln((${c} − ${e}x²)/${a}) + ${d})/${b}`, x => (Math.log((c - e * x * x) / a) + d) / b], [`y = ln((${c} + ${e}x²)/${a}) + ${d}/${b}`, x => Math.log((c + e * x * x) / a) + d / b], [`y = (ln((${c} + ${e}x²)/${a}) − ${d})/${b}`, x => (Math.log((c + e * x * x) / a) - d) / b]] }; },
  ];
  skill('contour', 'co_level', 'Write the contour as y = ...', () => { const t = pick(CON)(); return choose(`f = ${t.y}. What is the contour at height ${t.c}?`, t, { f: t.f, c: t.c }); });
  skill('contour', 'co_same', 'Stay on the same contour', () => {
    const t = ri(0, 2);
    if (t === 2) { const [a, b, r] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25]]), zero = Math.random() < .5, s = Math.random() < .5, x0 = s ? b : a, y0 = s ? a : b, X = zero ? 0 : y0, ans = zero ? r : x0;
      return { text: `A contour of f = x² + y² goes through (${x0}, ${y0}). It also goes through (${X}, y) with y > 0. What is y?`, ans, kind: 'int', wrong: [r * r, x0 + y0, y0], steps: [`Height: ${x0 * x0} + ${y0 * y0} = ${r * r}`, `y² = ${r * r} − ${X * X} = ${ans * ans}, so y = ${ans}`], sim: () => bisect(y => X * X + y * y - x0 * x0 - y0 * y0, 0, 100) }; }
    if (t === 1) { let a, b, x0, y0, X; do { a = nz(-4, 6); b = ri(2, 6); x0 = ri(0, 6); y0 = ri(-4, 6); X = ri(0, 9); } while (X === x0); const c = a * x0 + b * y0, ans = F(c - a * X, b), s = terms([[a, 'x'], [b, 'y']]);
      return { text: `A contour of f = ${s} goes through (${x0}, ${m(y0)}). It also goes through (${X}, y). What is y?`, ans, kind: 'num', wrong: [c, F(c + a * X, b), F(c, b)], steps: [`Height: ${a} × ${x0} + ${b} × ${br(y0)} = ${m(c)}`.replace(/^Height: -/, 'Height: −'), `${b}y = ${m(c)} − ${br(a * X)} = ${m(c - a * X)}, so y = ${m(ans)}`], sim: () => bisect(y => a * X + b * y - c, -100, 100) }; }
    let p, x0, y0, X; do { p = ri(1, 3); x0 = ri(1, 5); y0 = ri(2, 9); X = ri(1, 6); } while (X === x0 || x0 ** p * y0 > 300); const c = x0 ** p * y0, ans = F(c, X ** p), s = `x${SUP[p]}y`;
    return { text: `A contour of f = ${s} goes through (${x0}, ${y0}). It also goes through (${X}, y). What is y?`, ans, kind: 'num', wrong: [c, y0 + x0 - X, F(c, X * p + 1)], steps: [`Height: ${x0 ** p} × ${y0} = ${c}`, `${X ** p} × y = ${c}, so y = ${ans}`], sim: () => bisect(y => X ** p * y - c, 0, 1000) };
  });
  skill('contour', 'co_scale', 'Returns to scale', () => {
    const a = ri(2, 9), b = Math.random() < .3 ? 10 - a : ri(1, 9), s = a + b, A = ri(2, 20), q = `Q = ${A}K^${a / 10} × L^${b / 10}`, sum = `Add the powers: ${a / 10} + ${b / 10} = ${s / 10}`;
    if (Math.random() < .5) return { text: `${q}. Returns to scale?`, options: ['Increasing', 'Constant', 'Decreasing'], ans: s > 10 ? 0 : s === 10 ? 1 : 2, kind: 'choice', cd: [A, a / 10, b / 10], steps: [sum, `${s > 10 ? 'Above 1: increasing' : s === 10 ? 'Exactly 1: constant' : 'Below 1: decreasing'}. The ${A} in front doesn't matter`] };
    const k = pick([2, 3, 4]), ans = k ** (s / 10);
    return { text: `${q}. You multiply both inputs by ${k}. Output gets multiplied by what? (2 decimals)`, ans, kind: 'num', tol: Math.max(.006, ans * .005), wrong: [k * s / 10, k, A * ans], steps: [sum, s === 10 ? 'So output goes up by exactly as much as the inputs' : `${k}^${s / 10} = ${dec(ans, 2)}`], sim: () => { const f = (K, l) => A * K ** (a / 10) * l ** (b / 10); return f(3 * k, 5 * k) / f(3, 5); } };
  });
  skill('contour', 'im_poly', 'Slope at a point', () => {
    let a, b, c, p, q, x, y, fx, fy; do { a = nz(-3, 4); b = ri(-3, 4); c = nz(-3, 4); p = ri(2, 3); q = ri(2, 3); x = nz(-3, 4); y = nz(-3, 4); fx = a * p * x ** (p - 1) + b * y; fy = b * x + c * q * y ** (q - 1); } while (!fx || !fy || Math.abs(fx) > 60 || Math.abs(fy) > 60);
    const f = (u, v) => a * u ** p + b * u * v + c * v ** q, ans = F(-fx, fy), s = terms([[a, 'x' + SUP[p]], [b, 'xy'], [c, 'y' + SUP[q]]]);
    return { text: `${s} = ${m(f(x, y))}. What is dy/dx at (${m(x)}, ${m(y)})?`, ans, kind: 'num', wrong: [F(fx, fy), F(-fy, fx), fy - b * x ? F(-fx, fy - b * x) : 0],
      steps: [`fx = ${terms([[a * p, 'x' + SUP[p - 1]], [b, 'y']])} = ${m(fx)}`, `fy = ${terms([[b, 'x'], [c * q, 'y' + SUP[q - 1]]])} = ${m(fy)}`, `dy/dx = −fx/fy = −${br(fx)}/${br(fy)}${fx > 0 && m(ans) === `−${fx}/${fy}` ? '' : ' = ' + m(ans)}`], sim: () => along(f, x, y) };
  });
  const FORM = [
    () => { const a = ri(1, 4), b = ri(2, 6), c = ri(1, 4), T = `${3 * a}x² + ${b}y`, B = `${b}x + ${3 * c}y²`, t = (x, y) => 3 * a * x * x + b * y, d = (x, y) => b * x + 3 * c * y * y; return { y: `${terms([[a, 'x³'], [b, 'xy'], [c, 'y³']])} = 40`, f: (x, y) => a * x ** 3 + b * x * y + c * y ** 3, why: [`x³ and xy give ${T}, plus the dy/dx terms`, `(${B}) × dy/dx = −(${T})`],
      o: [[`−(${T})/(${B})`, (x, y) => -t(x, y) / d(x, y)], [`(${T})/(${B})`, (x, y) => t(x, y) / d(x, y)], [`−(${B})/(${T})`, (x, y) => -d(x, y) / t(x, y)], [`−${3 * a}x²/(${B})`, (x, y) => -3 * a * x * x / d(x, y)]] }; },
    () => { const a = ri(2, 6), b = ri(1, 5), E = `e^(y + ${b})`, t = x => 1 - a / x, e = y => Math.exp(y + b); return { y: `${a} ln x + ${E} = x`, f: (x, y) => a * Math.log(x) + e(y) - x, why: [`Differentiate: ${a}/x + ${E} × dy/dx = 1`, `Move ${a}/x over, then divide by ${E}`],
      o: [[`(1 − ${a}/x)/${E}`, (x, y) => t(x) / e(y)], [`(${a}/x − 1)/${E}`, (x, y) => -t(x) / e(y)], [`${E}/(1 − ${a}/x)`, (x, y) => e(y) / t(x)], [`(1 − ${a}/x)/(y + ${b})`, (x, y) => t(x) / (y + b)]] }; },
    () => { const p = ri(4, 5), b = ri(2, 7), B = `${p}y${SUP[p - 1]} + ${b}x`, d = (x, y) => p * y ** (p - 1) + b * x; return { y: `y${SUP[p]} + ${b}xy = 3`, f: (x, y) => y ** p + b * x * y, why: [`Product rule on ${b}xy: ${b}y + ${b}x × dy/dx`, `(${B}) × dy/dx = −${b}y`],
      o: [[`−${b}y/(${B})`, (x, y) => -b * y / d(x, y)], [`−${b}/(${p}y${SUP[p - 1]})`, (x, y) => -b / (p * y ** (p - 1))], [`${b}y/(${B})`, (x, y) => b * y / d(x, y)], [`−(${B})/(${b}y)`, (x, y) => -d(x, y) / (b * y)]] }; },
    () => { let p, q; do { p = ri(2, 5); q = ri(2, 5); } while (gcd(p, q) > 1); return { y: `x${SUP[p]}y${SUP[q]} = 9`, f: (x, y) => x ** p * y ** q, why: [`fx = ${p}x${SUP[p - 1]}y${SUP[q]} and fy = ${q}x${SUP[p]}y${SUP[q - 1]}`, 'Put −fx over fy and cancel'],
      o: [[`−${p}y/(${q}x)`, (x, y) => -p * y / (q * x)], [`−${q}y/(${p}x)`, (x, y) => -q * y / (p * x)], [`${p}y/(${q}x)`, (x, y) => p * y / (q * x)], [`−${p}x/(${q}y)`, (x, y) => -p * x / (q * y)]] }; },
  ];
  skill('contour', 'im_form', 'Which dy/dx is right?', () => { const t = pick(FORM)(); return choose(`${t.y}. What is dy/dx?`, t, { slope: (x, y) => along(t.f, x, y) }); });
  skill('contour', 'im_explog', 'Slopes with e and ln', () => {
    const t = ri(0, 2), a = ri(1, 5), b = ri(1, 6);
    if (t === 0) { const x = nz(-3, 4), y = ri(1, 5), ans = F(-2 * a * x * y, b);
      return { text: `What is the slope dy/dx of the contour of f = ${terms([[a, 'x²'], [b, 'ln y']]).replace(/(\d)ln/, '$1 ln')} at (${m(x)}, ${y})?`, ans, kind: 'num', wrong: [F(2 * a * x * y, b), F(-2 * a * x, b), F(-b, 2 * a * x * y)], steps: [`fx = ${2 * a}x = ${m(2 * a * x)}`, `fy = ${b}/y${y === 1 ? ` = ${b}` : ` = ${b}/${y}`}`, `−fx/fy = ${m(ans)}`], sim: () => along((u, v) => a * u * u + b * Math.log(v), x, y) }; }
    if (t === 1) { let x; do x = ri(-4, 9); while (x + b === 0); const ans = F(-1, x + b);
      return { text: `What is the slope dy/dx of the contour of f = xe^y + ${b === 1 ? '' : b}y at (${m(x)}, 0)?`, ans, kind: 'num', wrong: [F(1, x + b), -(x + b), x ? F(-1, x) : 0], steps: ['fx = e^y = e⁰ = 1', `fy = xe^y + ${b} = ${m(x)} + ${b} = ${m(x + b)}`, `−fx/fy = ${m(ans)}`], sim: () => along((u, v) => u * Math.exp(v) + b * v, x, 0) }; }
    const y = nz(-4, 5), ans = -(y * y + a);
    return { text: `What is the slope dy/dx of the contour of f = ye^(xy) + ${a === 1 ? '' : a}x at (0, ${m(y)})?`, ans, kind: 'int', wrong: [-ans, -a, -(y + a)], steps: [`fx = y × ye^(xy) + ${a}. At x = 0 the e part is 1, so ${y * y} + ${a} = ${y * y + a}`, 'fy = e^(xy) + xye^(xy). At x = 0 that\'s 1', `−fx/fy = ${m(ans)}`], sim: () => along((u, v) => v * Math.exp(u * v) + a * u, 0, y) };
  });
  skill('contour', 'im_mrs', 'MRS and isoquants', () => {
    const a = ri(1, 9), b = ri(1, 9), x = ri(1, 12), y = ri(1, 12), mrs = Math.random() < .6, one = d => d / 10, ans = F(a * y, b * x);
    if (mrs) return { text: `u = x^${one(a)} × y^${one(b)}. What is the MRS (MUx/MUy) at x = ${x}, y = ${y}?`, ans, kind: 'num', wrong: [F(b * y, a * x), F(a * x, b * y), F(b * x, a * y)], steps: [`MRS = (a/b) × (y/x)`, `(${one(a)}/${one(b)}) × (${y}/${x}) = ${ans}`], sim: () => -along((u, v) => u ** one(a) * v ** one(b), x, y) };
    // here x is labour (along the bottom) and y is capital
    return { text: `Q = K^${one(b)} × L^${one(a)}, with L along the bottom. What is the slope of the isoquant at L = ${x}, K = ${y}?`, ans: F(-a * y, b * x), kind: 'num', wrong: [F(-b * y, a * x), ans, F(-b * x, a * y)], steps: ['Slope = −MPL/MPK', `That's −(${one(a)}/${one(b)}) × (K/L)`, `= −(${one(a)}/${one(b)}) × (${y}/${x}) = ${m(F(-a * y, b * x))}`], sim: () => along((l, k) => k ** one(b) * l ** one(a), x, y) };
  });

  // ================================================================ Maths A: algebra warm-up
  put({ id: 'alg', mod: 'Maths A', name: 'Algebra Warm-up', tag: 'The moves everything else leans on',
    lesson: `
<ul>
<li><b>Add fractions:</b> same bottom first. <b>Divide:</b> flip the second one and multiply.</li>
<li><b>Cancel</b> only things that are multiplied. (x + 3)/x isn't 3.</li>
<li><b>Brackets:</b> (a + b)² = a² + 2ab + b². Don't lose the middle.</li>
<li><b>Two squares:</b> a² − b² = (a − b)(a + b)</li>
<li><b>Quadratic formula:</b> x = (−b ± √(b² − 4ac))/(2a)</li>
<li><b>b² − 4ac:</b> above 0 two roots, 0 one root, below 0 none.</li>
<li><b>Inequalities:</b> × or ÷ by a negative flips the sign.</li>
<li><b>Quadratic inequality:</b> find the roots, sketch, read it off.</li>
<li><b>Equilibrium:</b> demand = supply, solve for p, then put p back in for q.</li>
</ul>` }, 'log', 0);
  L.alg = [
    { t: 'Fractions', h: `
<p>You can only add pieces of the same size. So make the bottoms match:</p>
<pre>2/3 + 1/4
= 8/12 + 3/12
= 11/12</pre>
<p>Multiplying is easier. Top × top, bottom × bottom. Dividing is <b>flip the second one, then multiply</b>:</p>
<pre>2/3 ÷ 4/5
= 2/3 × 5/4
= 10/12 = 5/6</pre>
<p>Letters work the same way:</p>
<pre>1/x + 2/(x + 1)
= (x + 1 + 2x)/(x(x + 1))
= (3x + 1)/(x(x + 1))</pre>
<p><b>The trap:</b> adding the tops and the bottoms. 1/2 + 1/2 would be 2/4, which is a half.</p>`,
      q: Q('What is 3/4 ÷ 9/8? (Type a fraction like 5/6)', F(2, 3), 'frac', '3/4 × 8/9 = 24/36 = 2/3.') },
    { t: 'Multiplying brackets', h: `
<p>Everything in the first bracket hits everything in the second. Four little sums:</p>
<pre>(2x − 3)(x + 4)
= 2x² + 8x − 3x − 12
= 2x² + 5x − 12</pre>
<p>Two shapes to know on sight:</p>
<pre>(a + b)² = a² + 2ab + b²
(a − b)(a + b) = a² − b²</pre>
<p>Check the first with numbers. (3 + 4)² = 49. And 9 + 24 + 16 = 49.</p>
<p><b>The trap:</b> (x + 5)² is not x² + 25. You lose the 10x in the middle.</p>
<p>Also −3² is −9, but (−3)² is 9. Put brackets round a negative before you square it.</p>`,
      q: Q('Expand (3x − 2)(x + 5). What is the number in front of x?', 13, 'int', '3x × 5 = 15x and −2 × x = −2x. Together 13x.') },
    { t: 'Un-multiplying: factorising', h: `
<p>x² + 7x + 12. You want two numbers that <b>multiply to 12</b> and <b>add to 7</b>. That's 3 and 4:</p>
<pre>(x + 3)(x + 4)</pre>
<p>With a number in front, like 2x² + 7x + 3, multiply the ends: 2 × 3 = 6. Two numbers that multiply to 6 and add to 7: 6 and 1. Split the middle:</p>
<pre>2x² + 6x + x + 3
= 2x(x + 3) + (x + 3)
= (2x + 1)(x + 3)</pre>
<p>Now you can cancel things:</p>
<pre>(x² − 9)/(x² + 5x + 6)
= (x − 3)(x + 3)/((x + 2)(x + 3))
= (x − 3)/(x + 2)</pre>
<p><b>The trap:</b> you can only cancel what's <b>multiplied</b>. In (x + 3)/x the x on top is added, so it stays.</p>`,
      q: MC('Simplify (x² − 4)/(x² + x − 6).', ['(x + 2)/(x + 3)', '(x − 2)/(x + 3)', '−4/(x − 6)', '(x + 2)/(x − 2)'], 0, '(x − 2)(x + 2) over (x − 2)(x + 3). The x − 2 is multiplied top and bottom, so it cancels.') },
    { t: 'Solving a quadratic', h: `
<p>Get 0 on one side. Then factorise if you can see it:</p>
<pre>x² − 5x + 6 = 0
(x − 2)(x − 3) = 0
x = 2 or x = 3</pre>
<p>Two things multiply to 0, so one of them is 0. That's the whole idea.</p>
<p>Can't see it? The formula always works:</p>
<pre>x = (−b ± √(b² − 4ac))/(2a)</pre>
<p>2x² + 3x − 2 = 0, so a = 2, b = 3, c = −2:</p>
<pre>b² − 4ac = 9 + 16 = 25
x = (−3 ± 5)/4
x = 1/2 or x = −2</pre>
<p><b>The trap:</b> the sign of c. 4 × 2 × (−2) is −16, and taking it away makes it <b>+</b>16.</p>`,
      q: Q('x² + 2x − 15 = 0. What is the positive root?', 3, 'int', 'Multiply to −15, add to 2: that\'s 5 and −3. (x + 5)(x − 3) = 0, so x = −5 or x = 3.') },
    { t: 'How many roots?', h: `
<p>The bit under the root tells you before you do any more work:</p>
<pre>b² − 4ac &gt; 0   two roots
b² − 4ac = 0   one root
b² − 4ac &lt; 0   none</pre>
<p>Why? You can't square root a negative. And if it's 0, then + 0 and − 0 are the same thing.</p>
<p>Try x² + 2x + 5:</p>
<pre>4 − 20 = −16   →  none</pre>
<p>On a graph, "none" means the curve never touches the x-axis. Move the slider and watch the two crossing points come together, meet and vanish.</p>`,
      q: Q('x² + 6x + k = 0 has exactly one root. What is k?', 9, 'int', 'b² − 4ac = 36 − 4k = 0, so k = 9. (It\'s (x + 3)².)') },
    { t: 'Inequalities', h: `
<p>Treat them like equations, with one extra rule: <b>× or ÷ by a negative flips the sign</b>.</p>
<p>Why? 2 &lt; 3 is true. Times −1 gives −2 and −3, and −2 is the bigger one.</p>
<pre>−3x + 2 ≤ 11
−3x ≤ 9
x ≥ −3        (flipped)</pre>
<p>For a quadratic, find the roots and <b>sketch it</b>. x² − 4x − 5 &gt; 0:</p>
<pre>(x − 5)(x + 1) = 0
roots −1 and 5</pre>
<p>The curve is a cup. A cup is <b>below</b> 0 between its roots and <b>above</b> 0 outside them:</p>
<pre>&gt; 0:   x &lt; −1  or  x &gt; 5
&lt; 0:   −1 &lt; x &lt; 5</pre>
<p><b>The trap:</b> from (x − 5)(x + 1) &gt; 0, writing x &gt; 5 and x &gt; −1. Sketch it every time.</p>`,
      q: MC('Solve x² − x − 6 < 0.', ['−2 < x < 3', 'x < −2 or x > 3', 'x < 3', '−3 < x < 2'], 0, 'Roots of (x − 3)(x + 2) are 3 and −2. A cup is below 0 between them.') },
    { t: 'Two equations: equilibrium', h: `
<p>Demand q = 100 − 2p, supply q = 3p − 20. In equilibrium both q's are the same, so set them equal:</p>
<pre>100 − 2p = 3p − 20
120 = 5p
p = 24</pre>
<p>Put it back into <b>either</b> one:</p>
<pre>q = 100 − 48 = 52
q = 72 − 20  = 52  ✓</pre>
<p>Using both is a free check.</p>
<p>For any two lines, three things can happen: they cross (one answer), they're parallel (none), or they're the same line twice (endless).</p>
<p><b>The trap:</b> stopping at p when the question wants q.</p>`,
      q: Q('Demand is q = 80 − 4p and supply is q = 2p + 8. What is q in equilibrium?', 32, 'int', '80 − 4p = 2p + 8 gives p = 12. Then q = 80 − 48 = 32. Check: 24 + 8 = 32.') },
  ];
  const sgn = n => `${n < 0 ? '−' : '+'} ${Math.abs(n)}`, lin = n => n ? `(x ${sgn(n)})` : 'x', quad = (a, b, c) => terms([[a, 'x²'], [b, 'x'], [c, '']]);
  skill('alg', 'al_frac', 'Fractions', () => {
    let a, b, c, d; do { b = ri(2, 9); d = ri(2, 9); a = ri(1, b - 1); c = ri(1, d - 1); } while (b === d || gcd(a, b) > 1 || gcd(c, d) > 1); const t = ri(0, 2), ans = t === 0 ? F(a * d + b * c, b * d) : t === 1 ? F(a * d - b * c, b * d) : F(a * d, b * c), z = lcm(b, d);
    return { text: `What is ${a}/${b} ${['+', '−', '÷'][t]} ${c}/${d}? (A fraction is fine)`, ans, kind: 'frac', wrong: [t === 0 ? F(a + c, b + d) : t === 1 ? F(b * c - a * d, b * d) : F(a * c, b * d), F(b * c, a * d)],
      steps: t === 2 ? [`Flip the second one: ${a}/${b} × ${d}/${c}`, `= ${a * d}/${b * c}${String(ans) === `${a * d}/${b * c}` ? '' : ' = ' + ans}`] : [`Same bottom: ${a * z / b}/${z} ${t ? '−' : '+'} ${c * z / d}/${z}`, `= ${m(ans)}`], sim: () => t === 0 ? a / b + c / d : t === 1 ? a / b - c / d : a / b / (c / d) };
  });
  skill('alg', 'al_exp', 'Multiply out', () => {
    const a = ri(1, 4), c = ri(1, 3), sq = Math.random() < .3, b = nz(-7, 8), A = sq ? a : c, d = sq ? b : A === a ? pick([-6, -4, -2, 1, 3, 5].filter(v => v !== b)) : nz(-7, 8), mid = a * d + b * A, one = (k, n) => `(${terms([[k, 'x'], [n, '']])})`;
    return { text: `Expand ${sq ? one(a, b) + '²' : one(a, b) + one(A, d)}. What is the number in front of x?`, ans: mid, kind: 'int', wrong: [sq ? 0 : b + d, a * d - b * A, b * d], steps: [`The x terms are ${terms([[a * d, 'x']])} and ${terms([[b * A, 'x']])}`, `Together ${m(mid)}. The whole thing is ${quad(a * A, mid, b * d)}`], sim: () => { const f = x => (a * x + b) * (A * x + d); return (f(1) - f(-1)) / 2; } };
  });
  skill('alg', 'al_cancel', 'Factorise and cancel', () => {
    let p, q, r; do { p = nz(-6, 6); q = nz(-6, 6); r = nz(-6, 6); } while (p === q || p === r || q === r || q === -r || p === -q || p === -r); // shared factor x + p
    if (Math.random() < .3) q = -p; const top = quad(1, p + q, p * q), bot = quad(1, p + r, p * r), t = { why: [`Top: ${lin(p)}${lin(q)}`, `Bottom: ${lin(p)}${lin(r)}`, `${lin(p)} is in both, so it cancels`],
      o: [[`${lin(q)}/${lin(r)}`, x => (x + q) / (x + r)], [`${lin(r)}/${lin(q)}`, x => (x + r) / (x + q)], [`${lin(-q)}/${lin(-r)}`, x => (x - q) / (x - r)], [`${lin(p)}/${lin(r)}`, x => (x + p) / (x + r)]] };
    return choose(`Simplify (${top})/(${bot}).`, t, { f: x => (x * x + (p + q) * x + p * q) / (x * x + (p + r) * x + p * r) });
  });
  skill('alg', 'al_quad', 'Solve a quadratic', () => {
    let a, n, s; do { a = pick([1, 1, 2, 3]); n = nz(-7, 7); s = nz(-6, 7); } while (n === a * s || gcd(a, n) > 1); // roots n/a and s
    const r = F(n, a), b = -(n + a * s), c = n * s, big = Math.random() < .5, hi = n / a > s ? r : F(s), lo = n / a > s ? F(s) : r, ans = big ? hi : lo, D = b * b - 4 * a * c;
    return { text: `${quad(a, b, c)} = 0. What is the ${big ? 'bigger' : 'smaller'} root?`, ans, kind: 'num', wrong: [big ? lo : hi, F(0).sub(ans), F(0).sub(big ? lo : hi)],
      steps: [`b² − 4ac = ${b * b} − 4 × ${a} × ${br(c)} = ${D}, and its square root is ${Math.sqrt(D)}`, `x = (${m(-b)} ± ${Math.sqrt(D)})/${2 * a}`, `x = ${m(lo)} or x = ${m(hi)}`], sim: () => { const f = x => a * x * x + b * x + c, v = -b / (2 * a); return big ? bisect(f, v, 60) : bisect(f, -60, v); } };
  });
  skill('alg', 'al_disc', 'How many roots?', () => {
    const t = ri(0, 2), a = pick([1, 1, 2, 3]);
    if (t === 2) { const h = ri(1, 7), b = 2 * a * h * pick([-1, 1]); return { text: `${quad(a, b, 0)} + k = 0 has exactly one root. What is k?`, ans: a * h * h, kind: 'int', wrong: [b * b, 4 * a * h * h, h], steps: [`b² − 4ac = ${b * b} − ${4 * a}k = 0`, `k = ${b * b}/${4 * a} = ${a * h * h}`], sim: () => { let lo = Infinity; for (let i = -10000; i <= 10000; i++) { const x = i / 1000; lo = Math.min(lo, a * x * x + b * x); } return -lo; } }; }
    let b, c; if (Math.random() < .3) { const h = nz(-4, 4); b = 2 * a * h; c = a * h * h; } else { b = nz(-8, 8); c = nz(-8, 9); } const D = b * b - 4 * a * c;
    return { text: `How many different real roots does ${quad(a, b, c)} = 0 have?`, options: ['None', 'One', 'Two'], ans: D < 0 ? 0 : D ? 2 : 1, kind: 'choice', abc: [a, b, c], steps: [`b² − 4ac = ${b * b} − ${br(4 * a * c)} = ${m(D)}`, D < 0 ? 'Below 0: none' : D ? 'Above 0: two' : 'Exactly 0: one'] };
  });
  skill('alg', 'al_ineq', 'Inequalities', () => {
    const le = Math.random() < .5;
    if (Math.random() < .4) { const a = ri(2, 6), x0 = nz(-6, 7), b = nz(-9, 9), c = b - a * x0, o = [`x ${le ? '>' : '<'} ${m(x0)}`, `x ${le ? '<' : '>'} ${m(x0)}`, `x ${le ? '>' : '<'} ${m(-x0)}`, `x ${le ? '<' : '>'} ${m(-x0)}`], fs = [x => le ? x > x0 : x < x0, x => le ? x < x0 : x > x0, x => le ? x > -x0 : x < -x0, x => le ? x < -x0 : x > -x0];
      return choose(`Solve ${terms([[-a, 'x'], [b, '']])} ${le ? '<' : '>'} ${m(c)}.`, { why: [`−${a}x ${le ? '<' : '>'} ${m(c - b)}`, `Dividing by −${a} flips the sign`], o: o.map((s, i) => [s, fs[i]]) }, { holds: x => le ? b - a * x < c : b - a * x > c }); }
    let r, s; do { r = ri(-7, 6); s = ri(-6, 8); } while (r >= s || r === -s); const inn = `${m(r)} < x < ${m(s)}`, out = `x < ${m(r)} or x > ${m(s)}`, f = x => (x - r) * (x - s);
    return choose(`Solve ${quad(1, -(r + s), r * s)} ${le ? '<' : '>'} 0.`, { why: [`Roots: ${m(r)} and ${m(s)}`, `It's a cup, so it's ${le ? 'below 0 between them' : 'above 0 outside them'}`],
      o: [[le ? inn : out, x => le ? f(x) < 0 : f(x) > 0], [le ? out : inn, x => le ? f(x) > 0 : f(x) < 0], [le ? `x < ${m(s)}` : `x > ${m(s)}`, x => le ? x < s : x > s], [`${m(-s)} < x < ${m(-r)}`, x => x > -s && x < -r]] }, { holds: x => le ? f(x) < 0 : f(x) > 0 });
  });
  skill('alg', 'al_eqm', 'Find the equilibrium', () => {
    let a, b, c, d, p, q; do { b = ri(1, 6); d = ri(1, 6); p = ri(3, 25); c = ri(-20, 20); q = c + d * p; a = q + b * p; } while (q < 5 || !c || a > 200 || q === p); const askQ = Math.random() < .6;
    return { text: `Demand is q = ${terms([[a, ''], [-b, 'p']])} and supply is q = ${terms(c < 0 ? [[d, 'p'], [c, '']] : [[c, ''], [d, 'p']])}. What is the equilibrium ${askQ ? 'quantity' : 'price'}?`, ans: askQ ? q : p, kind: 'int', wrong: [askQ ? p : q, askQ ? d * p : a - c],
      steps: [`Set them equal: ${b + d}p = ${a} − ${br(c)} = ${a - c}`, `p = ${p}`, ...(askQ ? [`q = ${a} − ${b} × ${p} = ${q}`] : [])], sim: () => { const P = bisect(x => c + d * x - (a - b * x), 0, 300); return askQ ? a - b * P : P; } };
  });

  // ================================================================ pictures
  g.PIC.PICS.alg = {
    'How many roots?': { try: 'Slide c up from −5. The two crossing points move together, meet at c = 4, then vanish.',
      ctl: [{ label: 'c in x² − 4x + c', min: -5, max: 8, val: -5, unit: '' }],
      draw: ([c]) => { const D = 16 - 4 * c, f = x => x * x - 4 * x + c, X = t => 80 + t * 45, Y = v => 100 - v * 9.5, w = Math.min(3.9, Math.sqrt(13.5 - c)), rs = D < 0 ? [] : D ? [2 - Math.sqrt(D) / 2, 2 + Math.sqrt(D) / 2] : [2];
        return [svg(ln(10, Y(0), W - 10, Y(0), 'var(--line)', 1) + curve(f, 2 - w, 2 + w, X, Y, 'var(--acc)') + rs.map(x => `<circle cx="${X(x).toFixed(1)}" cy="${Y(0)}" r="6" fill="var(--hot)"/>`).join('') + txt(W - 10, Y(0) + 16, 'x', 'end'), 'A cup-shaped curve and the points where it crosses the x-axis'),
          `b² − 4ac = ${m(D)}`, D > 0 ? `Two roots: ${rs.map(x => m(dec(x, 2))).join(' and ')}.` : D ? 'Negative. The curve floats above the axis, so there are no roots.' : 'Zero. It just touches, at x = 2. One root.']; } },
  };
  g.PIC.PICS.log = {
    'Undoing a function': { try: 'Slide x. The green curve sends x up to 2ˣ. The orange one takes that answer and brings you back to where you started.',
      ctl: [{ label: 'x', min: -2, max: 3, val: 1, unit: '' }],
      draw: ([x]) => { const v = 2 ** x, X = t => 96 + t * 17.5, Y = t => 146 - t * 17.5, dotAt = (a, b, c) => `<circle cx="${X(a).toFixed(1)}" cy="${Y(b).toFixed(1)}" r="6" fill="${c}"/>`;
        return [svg(ln(X(-3), Y(0), X(9), Y(0), 'var(--line)', 1) + ln(X(0), Y(-2.3), X(0), Y(8.2), 'var(--line)', 1) + `<g stroke-dasharray="4 5">${ln(X(-2.3), Y(-2.3), X(8.2), Y(8.2), 'var(--mut)', 1)}</g>` + curve(t => 2 ** t, -3, 3.02, X, Y, 'var(--acc)') + curve(t => Math.log2(t), .21, 8.8, X, Y, 'var(--hot)') + ln(X(x), Y(v), X(v), Y(x), 'var(--mut)', 1) + dotAt(x, v, 'var(--acc)') + dotAt(v, x, 'var(--hot)') + txt(X(0) - 8, 16, '2ˣ', 'end', 'var(--acc)') + txt(X(9) + 4, Y(3.13) + 4, 'log₂ x', 'start', 'var(--hot)') + txt(X(8.4), 16, 'y = x'), 'The curves 2 to the x and log base 2, mirror images in the line y equals x'),
          `2^${m(x)} = ${dec(v, 2)}`, `And log₂(${dec(v, 2)}) = ${m(x)}. Swap the two coordinates and you're on the other curve, so they mirror each other.`]; } },
  };
  g.PIC.PICS.contour = {
    'What the slope tells you': { try: 'Slide x from 1 to 12 along the same curve. At first you\'d swap loads of y for one more x. By the end, hardly any.',
      ctl: [{ label: 'x', min: 1, max: 12, val: 3, unit: '' }, { label: 'Utility, xy', opts: ['12', '24'], val: 0 }],
      draw: ([x, i]) => { const c = [12, 24][i], y = c / x, s = y / x, X = t => 26 + t * 23, Y = t => H - 22 - t * 12, clip = Math.min(1.6, (13 - y) / s, y / s + 9), a = Math.max(.2, x - Math.max(clip, .12)), b = Math.min(12.8, x + Math.min(2.6, y / s)), high = y > 13, faint = [12, 24][1 - i];
        return [svg(ln(X(0), Y(0), X(13), Y(0), 'var(--line)', 1) + ln(X(0), Y(0), X(0), Y(13.5), 'var(--line)', 1) + curve(t => faint / t, faint / 13.2, 12.8, X, Y, 'var(--line)') + curve(t => c / t, c / 13.2, 12.8, X, Y, 'var(--acc)') + (high ? '' : ln(X(a), Y(y + s * (x - a)), X(b), Y(y - s * (b - x)), 'var(--hot)') + `<circle cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="6" fill="var(--hot)"/>`) + txt(W - 6, 16, `xy = ${c}`, 'end', 'var(--acc)') + txt(X(13), H - 5, 'x', 'end') + txt(X(0) - 8, 16, 'y', 'end'), 'An indifference curve with its slope at one point'),
          `MRS = ${dec(s, 2)}`, `You have ${x} of x and ${dec(y, 2)} of y${high ? ' (off the top of the picture)' : ''}. For a little more x, you'd swap y at a rate of ${dec(s, 2)} to 1.`]; } },
  };
})(typeof window !== 'undefined' ? window : globalThis);
