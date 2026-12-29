'use strict';
// Uni maths: Maths A, Maths B and Linear. Same shape as the main path (lesson, picture, drills, boss) but kept
// separate from it: always open, and never mixed into the daily mix, the mock OAs or the SIG plan.
// Here sim() recomputes the answer a second way (nudging the function, or plugging back in) for the tests.
(function (g) {
  const { F, ri, pick } = g.U, { SK } = g.CUR, L = g.LESSONS;
  const skill = (unit, id, name, gen) => { SK[id] = { id, unit, name, gen }; };
  const Q = (text, ans, kind, why, extra) => Object.assign({ text, ans, kind, why }, extra || {});
  const MC = (text, options, ans, why) => ({ text, options, ans, kind: 'choice', why });
  const nz = (a, b) => { let x; do x = ri(a, b); while (!x); return x; };
  const m = x => String(x).replace('-', '−');                       // proper minus sign
  const br = x => x < 0 ? `(${m(x)})` : String(x);                  // brackets round negatives
  const vec = v => `(${v.map(m).join(', ')})`;
  const dot = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0);
  // terms([[3,'x²'],[-1,'xy']]) -> "3x² − xy"
  const terms = ts => ts.filter(t => t[0]).map(([c, s], i) => (i ? (c < 0 ? ' − ' : ' + ') : c < 0 ? '−' : '') + (Math.abs(c) === 1 && s ? '' : Math.abs(c)) + s).join('') || '0';
  const h = 1e-4;
  const dx = (f, x, y) => (f(x + h, y) - f(x - h, y)) / (2 * h), dy = (f, x, y) => (f(x, y + h) - f(x, y - h)) / (2 * h);
  const dxx = (f, x, y) => (f(x + .01, y) - 2 * f(x, y) + f(x - .01, y)) / 1e-4;
  const dxy = (f, x, y) => (f(x + .01, y + .01) - f(x + .01, y - .01) - f(x - .01, y + .01) + f(x - .01, y - .01)) / 4e-4;

  const UNI = [
    { id: 'partial', mod: 'Maths A', name: 'Partial Derivatives', tag: 'Move one letter, freeze the other',
      lesson: `
<ul>
<li><b>Power rule:</b> xⁿ becomes n × xⁿ⁻¹. So 4x³ becomes 12x².</li>
<li><b>fx:</b> treat y as a plain number and differentiate in x.</li>
<li><b>fy:</b> treat x as a plain number and differentiate in y.</li>
<li><b>No x in the term?</b> It vanishes from fx. Same for y and fy.</li>
<li><b>Brackets to a power:</b> bring the power down, drop it by one, then × the number in front of your letter.</li>
<li><b>Marginal product:</b> the partial derivative of output. How much more you get from a bit more K, with L fixed.</li>
<li><b>Critical point:</b> set fx = 0 and fy = 0 and solve both.</li>
</ul>` },
    { id: 'hess', mod: 'Maths B', name: 'Max, Min or Saddle', tag: 'What kind of flat spot is it?',
      lesson: `
<ul>
<li><b>fxx:</b> differentiate in x twice. <b>fyy:</b> in y twice. <b>fxy:</b> in x, then in y (either order gives the same).</li>
<li><b>D</b> = fxx × fyy − (fxy)²</li>
<li><b>D &gt; 0 and fxx &gt; 0:</b> minimum (a bowl).</li>
<li><b>D &gt; 0 and fxx &lt; 0:</b> maximum (a hill).</li>
<li><b>D &lt; 0:</b> saddle. No need to look at fxx.</li>
<li><b>D = 0:</b> the test can't tell you.</li>
<li><b>Order of work:</b> first partials = 0, solve, second partials, D, decide.</li>
</ul>` },
    { id: 'vec', mod: 'Linear', name: 'Vectors', tag: 'Lists of numbers with a direction',
      lesson: `
<ul>
<li><b>Add and scale</b> entry by entry: 2(1, 3) + (4, 0) = (6, 6).</li>
<li><b>Dot product:</b> multiply matching entries, add up. The answer is one number.</li>
<li><b>Length</b> = √(u · u). (3, 4) has length 5.</li>
<li><b>Perpendicular</b> means the dot product is 0.</li>
<li><b>Angle:</b> cos θ = u · v ÷ (length of u × length of v).</li>
<li><b>Dependent:</b> one vector can be built from the others. For (a, b) and (c, d), that's when ad − bc = 0.</li>
</ul>` },
  ];

  // ================================================================ Maths A: partial derivatives
  L.partial = [
    { t: 'Two inputs, one output', h: `
<p>You're used to f(x): one number in, one number out. Now there are two going in.</p>
<pre>f(x, y) = x² + 3y</pre>
<p>f(2, 1) means "put x = 2 and y = 1". The first number is always x.</p>
<pre>f(2, 1) = 2² + 3 × 1 = 7</pre>
<p>Think of a shop: profit depends on price <b>and</b> on advertising. That's all this is.</p>`,
      q: Q('f(x, y) = x²y + 2y. What is f(3, 2)?', 22, 'int', '3² × 2 = 18, and 2 × 2 = 4. 18 + 4 = 22.') },
    { t: 'The power rule again', h: `
<p>A derivative says <b>how fast the output changes</b> when you nudge the input. You only need one rule to start:</p>
<pre>xⁿ  →  n × xⁿ⁻¹      bring the power down, then drop it by 1</pre>
<pre>x²   →  2x
5x³  →  15x²
7x   →  7
9    →  0            a plain number never changes</pre>
<p>That last line matters. On the next page it does most of the work.</p>`,
      q: Q('What is the derivative of 4x³ when x = 2?', 48, 'int', '4x³ → 12x². At x = 2: 12 × 4 = 48.') },
    { t: 'Move one, freeze the other', h: `
<p>With two inputs, which one do you nudge? You pick one and <b>hold the other still</b>. That's a partial derivative.</p>
<p>Take f = x²y. Say y is stuck at 4. Then f is just 4x², and you know how to do that: 8x.</p>
<p>Now do the same without choosing a number for y. Treat y as if it were a number:</p>
<pre>f  = x² × y
fx = 2x × y = 2xy</pre>
<p><b>fx</b> means "x is moving, y is frozen". <b>fy</b> means "y is moving, x is frozen".</p>`,
      q: Q('f = x²y. What is fx at (3, 4)?', 24, 'int', 'y is frozen, so fx = 2xy = 2 × 3 × 4 = 24.', { sim: () => dx((x, y) => x * x * y, 3, 4) }) },
    { t: 'Terms with no x vanish', h: `
<p>Do it one term at a time, asking "is my letter in here?"</p>
<pre>f = x³ + 4xy + 7y²</pre>
<p><b>For fx</b> (y frozen):</p>
<pre>x³   → 3x²
4xy  → 4y       (like 4 × 5 × x → 4 × 5)
7y²  → 0        no x, so it doesn't change
fx = 3x² + 4y</pre>
<p><b>For fy</b> (x frozen):</p>
<pre>x³   → 0
4xy  → 4x
7y²  → 14y
fy = 4x + 14y</pre>`,
      q: Q('f = x³ + 4xy + 7y². What is fy at (2, 1)?', 22, 'int', 'fy = 4x + 14y = 8 + 14 = 22.', { sim: () => dy((x, y) => x ** 3 + 4 * x * y + 7 * y * y, 2, 1) }) },
    { t: 'Brackets to a power', h: `
<p>f = (2x + 3y)³. Don't multiply it out. Three moves:</p>
<pre>1. Bring the power down:              3 × (2x + 3y)
2. Drop the power by one:             3 × (2x + 3y)²
3. × the number in front of your letter:
   fx = 3 × (2x + 3y)² × 2
   fy = 3 × (2x + 3y)² × 3</pre>
<p>Step 3 is the one people forget. Nudging x by 1 moves the inside of the bracket by 2, so everything happens twice as fast.</p>`,
      q: Q('f = (x + 2y)². What is fy at (1, 1)?', 12, 'int', '2 × (x + 2y) × 2. The bracket is 3, so 2 × 3 × 2 = 12.', { sim: () => dy((x, y) => (x + 2 * y) ** 2, 1, 1) }) },
    { t: 'Why economists care', h: `
<p>A firm makes Q = 10 × √K × √L, with K machines and L workers. How much more does it make from a bit more K, with the same workers? That's fx, with K playing x. It's called the <b>marginal product of capital</b>.</p>
<p>√K is K to the power ½. Bring the ½ down, and the power drops to −½, which means 1/√K:</p>
<pre>MPK = 10 × ½ × (1/√K) × √L = 5 × √L / √K</pre>
<p>With K = 25 and L = 4: 5 × 2 / 5 = 2. One more machine adds about 2 units.</p>`,
      q: Q('Q = 10 × √K × √L. What is the marginal product of K when K = 4 and L = 9?', F(15, 2), 'num', '5 × √9 / √4 = 5 × 3 / 2 = 7.5.', { sim: () => dx((k, l) => 10 * Math.sqrt(k * l), 4, 9) }) },
    { t: 'Finding the flat spot', h: `
<p>At the top of a hill the ground is flat whichever way you face. So at a maximum or minimum, <b>both</b> partials are 0.</p>
<pre>f = x² − 4x + y² − 6y
fx = 2x − 4 = 0   →  x = 2
fy = 2y − 6 = 0   →  y = 3</pre>
<p>The point (2, 3) is called a <b>critical point</b>. Working out whether it's a top, a bottom or neither is the Maths B unit.</p>`,
      q: Q('f = x² + y² − 10x − 2y. What is x at the critical point?', 5, 'int', 'fx = 2x − 10 = 0, so x = 5.') },
  ];
  const poly = () => { // a x² + b xy + c y²
    const a = nz(-4, 6), b = nz(-5, 6), c = nz(-4, 6);
    return { a, b, c, f: (x, y) => a * x * x + b * x * y + c * y * y, s: terms([[a, 'x²'], [b, 'xy'], [c, 'y²']]) };
  };
  skill('partial', 'pa_eval', 'Plug in two numbers', () => {
    const p = poly(), x = nz(-3, 4), y = nz(-3, 4), ans = p.f(x, y);
    return { text: `f(x, y) = ${p.s}. What is f(${m(x)}, ${m(y)})?`, ans, kind: 'int', wrong: [p.f(y, x)],
      steps: [`x = ${m(x)} and y = ${m(y)}`, `Squares: x² = ${x * x}, y² = ${y * y}. Product: xy = ${m(x * y)}`, `${m(p.a * x * x)}, ${m(p.b * x * y)} and ${m(p.c * y * y)} add to ${m(ans)}`] };
  });
  const partialQ = wrt => () => {
    const p = poly(), x = ri(-3, 4), y = ri(-3, 4), X = wrt === 'x';
    const fx = 2 * p.a * x + p.b * y, fy = p.b * x + 2 * p.c * y, ans = X ? fx : fy;
    const name = X ? 'fx' : 'fy', gone = X ? terms([[p.c, 'y²']]) : terms([[p.a, 'x²']]);
    return { text: `f = ${p.s}. What is ${name} at (${m(x)}, ${m(y)})?`, ans, kind: 'int', wrong: [X ? fy : fx],
      steps: [`${X ? 'y' : 'x'} is frozen, so ${gone} vanishes`, `${name} = ${X ? terms([[2 * p.a, 'x'], [p.b, 'y']]) : terms([[p.b, 'x'], [2 * p.c, 'y']])}`, `Put in (${m(x)}, ${m(y)}): ${m(ans)}`],
      sim: () => (X ? dx : dy)(p.f, x, y) };
  };
  skill('partial', 'pa_fx', 'fx at a point', partialQ('x'));
  skill('partial', 'pa_fy', 'fy at a point', partialQ('y'));
  skill('partial', 'pa_chain', 'Brackets to a power', () => {
    const a = ri(2, 4), b = ri(2, 4), n = ri(2, 3), x = ri(-1, 2), y = ri(0, 2), X = Math.random() < .5, k = X ? a : b;
    const inner = a * x + b * y, ans = n * inner ** (n - 1) * k, sup = n === 2 ? '²' : '³';
    return { text: `f = (${a}x + ${b}y)${sup}. What is ${X ? 'fx' : 'fy'} at (${m(x)}, ${y})?`, ans, kind: 'int', wrong: [n * inner ** (n - 1), inner ** (n - 1) * k],
      steps: [`Power down, power drops by one: ${n} × (${a}x + ${b}y)${n === 3 ? '²' : ''}`, `× the number in front of ${X ? 'x' : 'y'}, which is ${k}`, `The bracket is ${m(inner)}, so ${n} × ${br(inner)}${n === 3 ? '²' : ''} × ${k} = ${m(ans)}`],
      sim: () => dx(X ? (u, v) => (a * u + b * v) ** n : (v, u) => (a * u + b * v) ** n, X ? x : y, X ? y : x) };
  });
  skill('partial', 'pa_mp', 'Marginal product', () => {
    const A = 2 * ri(1, 10), k = ri(1, 6), l = ri(1, 6), wrtK = Math.random() < .5, ans = wrtK ? F(A * l, 2 * k) : F(A * k, 2 * l);
    const [me, other, a, b] = wrtK ? ['K', 'L', k, l] : ['L', 'K', l, k];
    return { text: `Output is Q = ${A} × √K × √L. What is the marginal product of ${me} when K = ${k * k} and L = ${l * l}?`, ans, kind: 'num', wrong: [F(A * b, a), wrtK ? F(A * k, 2 * l) : F(A * l, 2 * k)],
      steps: [`√${me} becomes ½ × 1/√${me}, and ${other} is frozen`, `MP = ${A / 2} × √${other} / √${me}`, `= ${A / 2} × ${b} / ${a} = ${ans}`],
      sim: () => wrtK ? dx((K, Y) => A * Math.sqrt(K * Y), k * k, l * l) : dy((K, Y) => A * Math.sqrt(K * Y), k * k, l * l) };
  });
  skill('partial', 'pa_crit', 'Critical point', () => {
    const a = ri(1, 4), c = ri(1, 4), x = nz(-6, 6), y = nz(-6, 6), X = Math.random() < .5, d = -2 * a * x, e = -2 * c * y;
    const ans = X ? x : y, k = X ? a : c, lin = X ? d : e, v = X ? 'x' : 'y';
    return { text: `f = ${terms([[a, 'x²'], [c, 'y²'], [d, 'x'], [e, 'y']])}. What is ${v} at the critical point?`, ans, kind: 'int', wrong: [-ans, 2 * ans],
      steps: [`Set ${X ? 'fx' : 'fy'} to 0`, `${terms([[2 * k, v], [lin, '']])} = 0`, `${v} = ${m(ans)}`] };
  });

  // ================================================================ Maths B: second-order test
  L.hess = [
    { t: 'Differentiate twice', h: `
<p>The first derivative is the slope. Do it again and you get how the slope itself is changing: is the ground <b>curving up</b> or <b>curving down</b>?</p>
<pre>f   = x³ + 2xy²
fx  = 3x² + 2y²
fxx = 6x            same letter again, y still frozen</pre>
<p>And going twice in y:</p>
<pre>fy  = 4xy
fyy = 4x</pre>
<p><b>Positive</b> curves up like a bowl. <b>Negative</b> curves down like a hill.</p>`,
      q: Q('f = x³y. What is fxx at (2, 3)?', 36, 'int', 'fx = 3x²y, then fxx = 6xy = 6 × 2 × 3 = 36.', { sim: () => dxx((x, y) => x ** 3 * y, 2, 3) }) },
    { t: 'One of each', h: `
<p>You can also do x first and then y. That's the <b>cross partial</b>, fxy.</p>
<pre>f   = x²y³
fx   = 2xy³        x moves, y frozen
fxy = 6xy²        now y moves, x frozen</pre>
<p>Try it the other way round: fy = 3x²y², then in x: 6xy². <b>Same answer.</b> For the functions you'll meet, the order never matters, so do whichever is easier, or do both as a free check.</p>`,
      q: Q('f = x²y². What is fxy at (1, 3)?', 12, 'int', 'fx = 2xy², then in y: 4xy = 4 × 1 × 3 = 12.', { sim: () => dxy((x, y) => x * x * y * y, 1, 3) }) },
    { t: 'One number: D', h: `
<p>You now have three second partials. They go in a little table called the <b>Hessian</b>:</p>
<pre>| fxx   fxy |
| fxy  fyy |</pre>
<p>Its determinant is the number that decides everything:</p>
<pre>D = fxx × fyy − (fxy)²</pre>
<p>Multiply down the diagonal, then take off the cross one squared. Because it's squared, that last part is always taken <b>away</b>, even if fxy is negative.</p>`,
      q: Q('fxx = 2, fyy = 6, fxy = 2. What is D?', 8, 'int', '2 × 6 − 2² = 12 − 4 = 8.') },
    { t: 'The test', h: `
<p>At a flat spot (both first partials 0), work out D:</p>
<pre>D > 0, fxx > 0  →  minimum
D > 0, fxx < 0  →  maximum
D < 0           →  saddle
D = 0           →  can't tell</pre>
<p>A minimum is a bowl, a maximum is a hill, and a saddle is neither.</p>
<p><b>Always do D first.</b> If it's negative you're finished. Only look at fxx when D is positive.</p>
<p>The picture shows why D is needed. It's f = x² + bxy + y². Along the x-axis it's always the same bowl, but look what happens on the diagonal.</p>`,
      q: MC('At a flat spot, fxx = −2, fyy = −4 and fxy = 1. What is it?', ['Minimum', 'Maximum', 'Saddle', 'Can\'t tell'], 1, 'D = (−2)(−4) − 1² = 7, which is positive. fxx is negative, so it curves down: a maximum.') },
    { t: 'What a saddle is', h: `
<p>Sit on a horse. In front of you and behind you the saddle goes <b>up</b>. To your left and right it goes <b>down</b>. You're on a flat spot that's neither a top nor a bottom.</p>
<pre>f = x² − y²
fxx = 2,  fyy = −2,  fxy = 0
D = 2 × (−2) − 0 = −4   →  saddle</pre>
<p><b>The trap:</b> fxx and fyy can both be positive and it's still a saddle, if the cross part is big enough. That's why you can't skip D.</p>`,
      q: MC('f = x² + 6xy + y². The flat spot is at (0, 0). What is it?', ['Minimum', 'Maximum', 'Saddle', 'Can\'t tell'], 2, 'fxx = 2, fyy = 2, fxy = 6. D = 4 − 36 = −32. Negative, so it\'s a saddle even though both curve up.') },
    { t: 'The whole question', h: `
<p>This is the full exam question, in four steps.</p>
<pre>f = x² + xy + y² − 3x

1. First partials:   fx = 2x + y − 3
                     fy = x + 2y
2. Set to 0, solve:  second one gives x = −2y
                     2(−2y) + y = 3, so y = −1, x = 2
3. Second partials:  fxx = 2,  fyy = 2,  fxy = 1
4. D = 4 − 1 = 3 > 0 and fxx > 0   →  minimum at (2, −1)</pre>
<p>Check by putting the point back in: fx = 4 − 1 − 3 = 0 and fy = 2 − 2 = 0. It takes ten seconds and catches most slips.</p>`,
      q: Q('f = x² + xy + y² − 6x. What is x at the critical point?', 4, 'int', 'fy = x + 2y = 0, so x = −2y. Then fx = 2x + y − 6 = 0 gives −3y = 6, so y = −2 and x = 4.') },
    { t: 'More than one flat spot', h: `
<p>With a cube in there you often get two. Test <b>each one separately</b>, because the second partials change from point to point.</p>
<pre>f = x³ − 3x + y²
fx = 3x² − 3 = 0  →  x = 1 or x = −1       (don't lose the −1)
fy = 2y = 0      →  y = 0
fxx = 6x,  fyy = 2,  fxy = 0   →   D = 12x</pre>
<pre>(1, 0):   D = 12 > 0, fxx = 6 > 0   →  minimum
(−1, 0):  D = −12 < 0               →  saddle</pre>
<p>These are <b>local</b>: the lowest or highest point nearby, not everywhere.</p>`,
      q: MC('f = x³ − 12x − y². What is the flat spot at (−2, 0)?', ['Minimum', 'Maximum', 'Saddle', 'Can\'t tell'], 1, 'fxx = 6x = −12, fyy = −2, fxy = 0. D = 24 > 0 and fxx < 0, so it\'s a maximum.') },
  ];
  const KIND = ['Minimum', 'Maximum', 'Saddle', 'Can\'t tell'];
  const kindOf = (D, a) => D < 0 ? 2 : D === 0 ? 3 : a > 0 ? 0 : 1;
  const decide = (D, a) => D < 0 ? 'D is negative, so it\'s a saddle' : D === 0 ? 'D is 0, so the test can\'t tell' : `D is positive and fxx = ${m(a)} is ${a > 0 ? 'positive: minimum' : 'negative: maximum'}`;
  const SUP = ['', '', '²', '³', '⁴'];
  skill('hess', 'he_fxx', 'Differentiate twice', () => {
    const k = ri(1, 4), p = ri(2, 4), q = ri(1, 2), x = nz(-2, 3), y = nz(-3, 3), f = (u, v) => k * u ** p * v ** q, ans = k * p * (p - 1) * x ** (p - 2) * y ** q;
    const yq = 'y' + SUP[q], xp = n => n > 0 ? 'x' + SUP[n] : '';
    return { text: `f = ${k > 1 ? k : ''}${xp(p)}${yq}. What is fxx at (${m(x)}, ${m(y)})?`, ans, kind: 'int', wrong: [k * p * x ** (p - 1) * y ** q],
      steps: [`Once: fx = ${k * p}${xp(p - 1)}${yq}`, `Again: fxx = ${k * p * (p - 1)}${xp(p - 2)}${yq}`, `At (${m(x)}, ${m(y)}): ${m(ans)}`], sim: () => { const e = dxx(f, x, y); return p === 4 ? e - 2 * k * y ** q * 1e-4 : e; } };
  });
  skill('hess', 'he_fxy', 'Cross partial', () => {
    const k = ri(1, 4), p = ri(1, 3), q = ri(2, 3), x = nz(-2, 3), y = nz(-2, 3), ans = k * p * q * x ** (p - 1) * y ** (q - 1);
    const pw = (s, n) => n > 0 ? s + SUP[n] : '';
    return { text: `f = ${k > 1 ? k : ''}${pw('x', p)}${pw('y', q)}. What is fxy at (${m(x)}, ${m(y)})?`, ans, kind: 'int', wrong: [k * p * x ** (p - 1) * y ** q],
      steps: [`In x: fx = ${k * p > 1 ? k * p : ''}${pw('x', p - 1)}${pw('y', q)}`, `Then in y: fxy = ${k * p * q}${pw('x', p - 1)}${pw('y', q - 1)}`, `At (${m(x)}, ${m(y)}): ${m(ans)}`],
      sim: () => { const j = 1e-3, f = (u, v) => k * u ** p * v ** q; return (f(x + j, y + j) - f(x + j, y - j) - f(x - j, y + j) + f(x - j, y - j)) / (4 * j * j); } };
  });
  skill('hess', 'he_D', 'Work out D', () => {
    const p = poly(), A = 2 * p.a, C = 2 * p.c, ans = A * C - p.b * p.b;
    return { text: `f = ${p.s}. What is D?`, ans, kind: 'int', wrong: [A * C + p.b * p.b, p.a * p.c - p.b * p.b, A * C - p.b],
      steps: [`fxx = ${m(A)}, fyy = ${m(C)}, fxy = ${m(p.b)}`, `D = ${br(A)} × ${br(C)} − ${br(p.b)}²`, `= ${m(A * C)} − ${p.b * p.b} = ${m(ans)}`],
      sim: () => dxx(p.f, 1, 1) * dxx((u, v) => p.f(v, u), 1, 1) - dxy(p.f, 1, 1) ** 2 };
  });
  skill('hess', 'he_kind', 'Max, min or saddle?', () => {
    const want = pick([0, 1, 2, 2, 3]); let a, b, c, D;
    do { a = nz(-4, 4); b = ri(-8, 8); c = nz(-4, 4); D = 4 * a * c - b * b; } while (kindOf(D, a) !== want);
    return { text: `f = ${terms([[a, 'x²'], [b, 'xy'], [c, 'y²']])} has a flat spot at (0, 0). What does the D test say?`, options: KIND.slice(), ans: want, kind: 'choice',
      steps: [`fxx = ${m(2 * a)}, fyy = ${m(2 * c)}, fxy = ${m(b)}`, `D = ${m(4 * a * c)} − ${b * b} = ${m(D)}`, decide(D, 2 * a)] };
  });
  skill('hess', 'he_crit', 'Solve for the flat spot', () => {
    let a, b, c; do { a = ri(1, 3); b = nz(-3, 3); c = ri(1, 3); } while (4 * a * c === b * b);
    const x = nz(-4, 4), y = nz(-4, 4), d = -(2 * a * x + b * y), e = -(b * x + 2 * c * y), X = Math.random() < .5, ans = X ? x : y;
    return { text: `f = ${terms([[a, 'x²'], [b, 'xy'], [c, 'y²'], [d, 'x'], [e, 'y']])}. What is ${X ? 'x' : 'y'} at the critical point?`, ans, kind: 'int', wrong: [X ? y : x, -ans],
      steps: [`fx = ${terms([[2 * a, 'x'], [b, 'y'], [d, '']])} = 0`, `fy = ${terms([[b, 'x'], [2 * c, 'y'], [e, '']])} = 0`, `Solve the pair: x = ${m(x)}, y = ${m(y)}. Put them back in to check both give 0`],
      sim: () => { const det = 4 * a * c - b * b; return X ? (-d * 2 * c + e * b) / det : (-e * 2 * a + d * b) / det; } };
  });
  skill('hess', 'he_cubic', 'Two flat spots', () => {
    const r = ri(1, 3), c = nz(-3, 3), s = pick([1, -1]), x = s * r, A = 6 * x, D = A * 2 * c;
    return { text: `f = ${terms([[1, 'x³'], [-3 * r * r, 'x'], [c, 'y²']])}. What is the flat spot at (${m(x)}, 0)?`, options: KIND.slice(), ans: kindOf(D, A), kind: 'choice',
      steps: [`fxx = 6x, which is ${m(A)} here. fyy = ${m(2 * c)} and fxy = 0`, `D = ${br(A)} × ${br(2 * c)} = ${m(D)}`, decide(D, A)] };
  });

  // ================================================================ Linear: vectors
  L.vec = [
    { t: 'A list of numbers', h: `
<p>A vector is a list of numbers in order. That's it. (3, 1) can be an arrow going 3 right and 1 up, or 3 shares of one company and 1 of another.</p>
<p>You can do two things with them, both <b>entry by entry</b>:</p>
<pre>add:    (3, 1) + (2, 4) = (5, 5)
scale:  2 × (3, 1)      = (6, 2)</pre>
<p>Everything else in linear algebra is built out of those two moves.</p>`,
      q: Q('u = (2, 5) and v = (1, −3). What is the second entry of 2u + v?', 7, 'int', '2u = (4, 10). Add v: (5, 7). The second entry is 7.') },
    { t: 'The dot product', h: `
<p>Multiply matching entries, then add up. Two vectors go in and <b>one number</b> comes out.</p>
<pre>(3, 1) · (2, 4) = 3 × 2 + 1 × 4 = 10</pre>
<p>You already use this. Hold 3 shares at £2 and 1 share at £4, and your portfolio is worth £10. Holdings · prices = value.</p>
<p>The answer is a number, <b>not</b> a vector. Writing (6, 4) is the usual slip.</p>`,
      q: Q('You hold (10, 5) shares at prices (4, 6). What is it all worth in £?', 70, 'int', '10 × 4 + 5 × 6 = 40 + 30 = 70.') },
    { t: 'Length', h: `
<p>How long is the arrow (3, 4)? It's the long side of a right-angled triangle, so Pythagoras:</p>
<pre>√(3² + 4²) = √25 = 5</pre>
<p>With three entries it's the same, just one more square to add:</p>
<pre>(2, 3, 6):  √(4 + 9 + 36) = √49 = 7</pre>
<p>Squaring and adding is just the vector dotted with itself, so <b>length = √(u · u)</b>.</p>`,
      q: Q('What is the length of (1, 4, 8)?', 9, 'int', '1 + 16 + 64 = 81, and √81 = 9.') },
    { t: 'Perpendicular means zero', h: `
<p>The dot product also tells you about direction:</p>
<ul>
<li><b>Positive:</b> they point roughly the same way.</li>
<li><b>Zero:</b> they're at right angles (perpendicular).</li>
<li><b>Negative:</b> they point roughly opposite ways.</li>
</ul>
<pre>(2, 1) · (−1, 2) = −2 + 2 = 0    →  perpendicular</pre>
<p>So when a question says "perpendicular", write "dot product = 0" straight away and solve.</p>`,
      q: Q('(2, k) and (6, 3) are perpendicular. What is k?', -4, 'int', '2 × 6 + k × 3 = 0, so 3k = −12 and k = −4.') },
    { t: 'The angle', h: `
<p>A big dot product might just mean long arrows. Divide the lengths out and only the direction is left:</p>
<pre>cos θ = (u · v) ÷ (length of u × length of v)</pre>
<p>For (3, 4) and (4, 3):</p>
<pre>dot:      12 + 12 = 24
lengths:  5 and 5
cos θ  =  24/25          nearly 1, so nearly the same direction</pre>
<p>It always lands between −1 and 1. If yours doesn't, you've slipped.</p>`,
      q: Q('What is cos θ between (3, 4) and (5, 0)?', F(3, 5), 'num', 'Dot product 15. Lengths 5 and 5. 15/25 = 3/5.') },
    { t: 'Building one from others', h: `
<p>Can you make (5, 1) out of (1, 1) and (1, −1), just by scaling and adding?</p>
<pre>a(1, 1) + b(1, −1) = (5, 1)
first entries:   a + b = 5
second entries:  a − b = 1
add them:        2a = 6,  so a = 3 and b = 2</pre>
<p>Check: (3, 3) + (2, −2) = (5, 1). Yes.</p>
<p>Everything you can build this way is called the <b>span</b>. These two can build any point on the page, so they span the whole plane.</p>`,
      q: Q('a(1, 1) + b(1, −1) = (7, 3). What is a?', 5, 'int', 'a + b = 7 and a − b = 3. Adding gives 2a = 10, so a = 5 (and b = 2).') },
    { t: 'Is one of them wasted?', h: `
<p>(1, 2) and (3, 6) look like two vectors, but the second is just 3 × the first. They lie on the same line, so the second gives you nothing new. They're <b>dependent</b>.</p>
<p>If neither can be built from the other, they're <b>independent</b>.</p>
<p>Quick test for (a, b) and (c, d):</p>
<pre>ad − bc = 0      →  dependent
ad − bc not 0    →  independent</pre>
<pre>(1, 2), (3, 6):  1 × 6 − 2 × 3 = 0    dependent</pre>
<p>Hold on to this question: <b>how many different directions do I really have?</b> Most of the module is asking it in different ways.</p>`,
      q: Q('(2, 3) and (4, k) are dependent. What is k?', 6, 'int', '(4, k) must be 2 × (2, 3) = (4, 6). Or 2k − 12 = 0. Either way k = 6.') },
  ];
  skill('vec', 've_combo', 'Add and scale', () => {
    const u = [nz(-5, 6), nz(-5, 6)], v = [nz(-5, 6), nz(-5, 6)], a = ri(2, 4), b = nz(-3, 3), i = ri(0, 1), r = u.map((x, k) => a * x + b * v[k]);
    return { text: `u = ${vec(u)} and v = ${vec(v)}. What is the ${i ? 'second' : 'first'} entry of ${terms([[a, 'u'], [b, 'v']])}?`, ans: r[i], kind: 'int', wrong: [r[1 - i], a * u[i] - b * v[i]],
      steps: [`Only the ${i ? 'second' : 'first'} entries matter: ${m(u[i])} and ${m(v[i])}`, `${a} × ${br(u[i])} + ${br(b)} × ${br(v[i])}`, `= ${m(a * u[i])} + ${br(b * v[i])} = ${m(r[i])}`] };
  });
  skill('vec', 've_dot', 'Dot product', () => {
    const n = ri(2, 3), mk = () => Array.from({ length: n }, () => ri(-5, 7)), u = mk(), v = mk(), ans = dot(u, v);
    return { text: `What is ${vec(u)} · ${vec(v)}?`, ans, kind: 'int', wrong: [u.concat(v).reduce((a, b) => a + b, 0), -ans],
      steps: [`Multiply matching entries: ${u.map((x, i) => m(x * v[i])).join(', ')}`, `Add them up: ${m(ans)}`] };
  });
  const LEN = [[[3, 4], 5], [[5, 12], 13], [[8, 15], 17], [[6, 8], 10], [[1, 2, 2], 3], [[2, 3, 6], 7], [[1, 4, 8], 9], [[4, 4, 7], 9], [[2, 6, 9], 11], [[2, 4, 4], 6]];
  skill('vec', 've_len', 'Length', () => {
    const [b, ans] = pick(LEN), v = g.U.shuffle(b).map(x => Math.random() < .3 ? -x : x);
    return { text: `What is the length of ${vec(v)}?`, ans, kind: 'int', wrong: [b.reduce((s, x) => s + x, 0), ans * ans],
      steps: [`Square each: ${v.map(x => x * x).join(', ')} (negatives become positive)`, `Add: ${ans * ans}`, `Square root: ${ans}`], sim: () => Math.hypot(...v) };
  });
  skill('vec', 've_perp', 'Perpendicular', () => {
    const c = pick([-3, -2, 2, 3, 4]), k = nz(-6, 6), a = nz(-4, 4), b = -k * c; // u·v = a(−kc) + k(ac) = 0
    const v = [b, a * c], u = [a, k];
    return { text: `(${m(u[0])}, k) and ${vec(v)} are perpendicular. What is k?`, ans: k, kind: 'int', wrong: [-k],
      steps: ['Perpendicular means the dot product is 0', `${br(u[0])} × ${br(v[0])} + k × ${br(v[1])} = 0`, `${terms([[v[1], 'k']])} = ${m(-u[0] * v[0])}, so k = ${m(k)}`], sim: () => -u[0] * v[0] / v[1] };
  });
  skill('vec', 've_cos', 'The angle', () => {
    const T = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [5, 0, 5], [0, 2, 2], [8, 6, 10]];
    let p, q; do { p = pick(T); q = pick(T); } while (p === q);
    const u = [p[0], p[1]], v = [Math.random() < .3 ? -q[0] : q[0], q[1]], d = dot(u, v), ans = F(d, p[2] * q[2]);
    return { text: `What is cos θ between ${vec(u)} and ${vec(v)}?`, ans, kind: 'num', wrong: [F(d, p[2] + q[2]), F(d, p[2] * p[2] * q[2])],
      steps: [`Dot product: ${m(d)}`, `Lengths: ${p[2]} and ${q[2]}`, `cos θ = ${m(d)}/${p[2] * q[2]}${String(ans) === `${d}/${p[2] * q[2]}` ? '' : ` = ${m(ans)}`}`], sim: () => Math.cos(Math.atan2(v[1], v[0]) - Math.atan2(u[1], u[0])) };
  });
  skill('vec', 've_build', 'Build one from two', () => {
    let u, v; do { u = [ri(1, 3), nz(-2, 3)]; v = [ri(1, 3), nz(-3, 2)]; } while (u[0] * v[1] === u[1] * v[0]);
    const a = nz(-3, 5), b = nz(-3, 5), t = [a * u[0] + b * v[0], a * u[1] + b * v[1]];
    return { text: `a${vec(u)} + b${vec(v)} = ${vec(t)}. What is a?`, ans: a, kind: 'int', wrong: [b, -a],
      steps: [`First entries: ${terms([[u[0], 'a'], [v[0], 'b']])} = ${m(t[0])}`, `Second entries: ${terms([[u[1], 'a'], [v[1], 'b']])} = ${m(t[1])}`, `Solve the pair: a = ${m(a)}, b = ${m(b)}. Put them back in to check`],
      sim: () => (t[0] * v[1] - t[1] * v[0]) / (u[0] * v[1] - u[1] * v[0]) };
  });
  skill('vec', 've_dep', 'Dependent or not', () => {
    if (Math.random() < .5) {
      const u = [nz(-4, 5), nz(-4, 5)], s = pick([-3, -2, 2, 3, 4]), v = u.map(x => x * s);
      return { text: `${vec(u)} and (${m(v[0])}, k) are dependent. What is k?`, ans: v[1], kind: 'int', wrong: [-v[1], u[1] + v[0] - u[0]],
        steps: ['Dependent means one is a multiple of the other', `${m(v[0])} is ${m(s)} × ${br(u[0])}`, `So k = ${m(s)} × ${br(u[1])} = ${m(v[1])}`], sim: () => u[1] * v[0] / u[0] };
    }
    const dep = Math.random() < .5, u = [nz(-4, 4), nz(-4, 4)], s = pick([-2, 2, 3]), v = u.map(x => x * s);
    if (!dep) v[1] += pick([-2, -1, 1, 2]);
    const D = u[0] * v[1] - u[1] * v[0];
    return { text: `Are ${vec(u)} and ${vec(v)} independent?`, options: ['Yes, independent', 'No, dependent'], ans: D ? 0 : 1, kind: 'choice',
      steps: [`ad − bc = ${br(u[0])} × ${br(v[1])} − ${br(u[1])} × ${br(v[0])} = ${m(D)}`, D ? 'Not 0, so they\'re independent' : `It's 0, so they're dependent: the second is ${m(s)} × the first`] };
  });

  // ================================================================ pictures
  const W = 340, H = 190;
  const svg = (b, label) => `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${b}</svg>`;
  const txt = (x, y, t, a = 'start', c = 'var(--mut)') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${c}">${t}</text>`;
  const ln = (x1, y1, x2, y2, c, w = 3) => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const curve = (fn, x0, x1, X, Y, c) => `<path d="M${Array.from({ length: 41 }, (_, i) => { const x = x0 + (x1 - x0) * i / 40; return X(x).toFixed(1) + ' ' + Y(fn(x)).toFixed(1); }).join('L')}" fill="none" stroke="${c}" stroke-width="3"/>`;
  Object.assign(g.PIC.PICS, {
    partial: {
      'Move one, freeze the other': { try: 'Leave x at 3 and change y. The curve gets steeper even though x hasn\'t moved, which is why y is still in the answer 2xy.',
        ctl: [{ label: 'y, frozen at', min: 1, max: 5, val: 4, unit: '' }, { label: 'x', min: 0, max: 4, val: 3, unit: '' }],
        draw: ([y, x]) => { const X = v => 20 + v / 4.5 * (W - 40), Y = v => H - 24 - v / 101.25 * (H - 40), f = v => v * v * y, s = 2 * x * y, a = Math.max(0, x - .8), b = Math.min(4.5, x + .8);
          return [svg(ln(20, H - 24, W - 20, H - 24, 'var(--line)', 1) + curve(f, 0, 4.5, X, Y, 'var(--acc)') + ln(X(a), Y(f(x) + s * (a - x)), X(b), Y(f(x) + s * (b - x)), 'var(--hot)') + `<circle cx="${X(x).toFixed(1)}" cy="${Y(f(x)).toFixed(1)}" r="6" fill="var(--hot)"/>` + txt(20, H - 6, 'x = 0') + txt(W - 20, H - 6, 'x = 4.5', 'end'), 'The curve you get when y is frozen, with its slope at x'),
            `fx = ${s}`, `With y = ${y}, f is just ${y > 1 ? y : ''}x². The orange line is its slope at x = ${x}: 2 × ${x} × ${y} = ${s}.`]; } },
    },
    hess: {
      'The test': { try: 'Go from b = 1 to b = 3. The x-axis bowl never changes, but the diagonal flips over, and D goes negative at the same moment.',
        ctl: [{ label: 'b in x² + bxy + y²', min: 0, max: 4, val: 1, unit: '' }],
        draw: ([b]) => { const D = 4 - b * b, k = 2 - b, half = (x0, fn, c, t) => { const X = v => x0 + (v + 1) * 65, Y = v => 90 - v * 32; return ln(x0, 90, x0 + 130, 90, 'var(--line)', 1) + curve(fn, -1, 1, X, Y, c) + `<circle cx="${x0 + 65}" cy="90" r="5" fill="var(--txt)"/>` + txt(x0 + 65, H - 8, t, 'middle'); };
          return [svg(half(20, t => t * t, 'var(--acc)', 'along the x-axis') + half(190, t => k * t * t, 'var(--hot)', 'along y = −x'), 'Two slices through the same flat spot'),
            `D = ${m(D)}`, D > 0 ? 'Up in both slices: a minimum.' : D < 0 ? 'Up one way, down the other: a saddle.' : 'The diagonal is completely flat, so the test can\'t tell.']; } },
    },
    vec: {
      'Perpendicular means zero': { try: 'Drag to 90°. The dot product hits exactly 0. Keep going and it turns negative.',
        ctl: [{ label: 'Angle between them', min: 0, max: 180, val: 40, unit: '°' }],
        draw: ([d]) => { const r = d * Math.PI / 180, c = d === 90 ? 0 : Math.cos(r), ox = W / 2, oy = 150, s = 48, ex = ox + 2 * s * c, ey = oy - 2 * s * Math.sin(r);
          return [svg(ln(ox, oy, ox + 3 * s, oy, 'var(--acc)', 4) + ln(ox, oy, ex, ey, 'var(--hot)', 4) + `<circle cx="${ox}" cy="${oy}" r="4" fill="var(--txt)"/>` + txt(ox + 3 * s, oy + 18, 'length 3', 'end') + txt(ex, ey - 8, 'length 2', 'middle'), 'Two arrows from the same point'),
            m(g.U.dec(6 * c, 1)), `is the dot product: 3 × 2 × cos ${d}°. ${Math.abs(c) < 1e-9 ? 'Zero, so they\'re perpendicular.' : c > 0 ? 'Positive: roughly the same way.' : 'Negative: roughly opposite ways.'}`]; } },
    },
  });
  g.UNI = UNI;
})(typeof window !== 'undefined' ? window : globalThis);
