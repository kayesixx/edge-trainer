'use strict';
// Uni maths: Maths A and Maths B (Linear is in uni-linear.js). Same shape as the main path (lesson, picture, drills, boss) but kept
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
    { id: 'rules', mod: 'Maths A', name: 'Derivative Rules', tag: 'Product, quotient, chain, e and ln',
      lesson: `
<ul>
<li><b>Power:</b> xⁿ → n × xⁿ⁻¹. Rewrite first: 1/x² is x⁻², and √x is x to the ½.</li>
<li><b>Product:</b> (fg)' = f'g + fg'. Two things multiplied.</li>
<li><b>Quotient:</b> (f/g)' = (f'g − fg') ÷ g². Top first, bottom squared.</li>
<li><b>Chain:</b> one thing inside another. Outside first, then × the derivative of the inside.</li>
<li><b>e:</b> e^(inside) → inside' × e^(inside)</li>
<li><b>ln:</b> ln(inside) → inside' ÷ inside</li>
<li><b>Tangent at a:</b> y = f(a) + f'(a)(x − a)</li>
</ul>` },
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
    { id: 'mat', mod: 'Maths A', name: 'Matrices', tag: 'Grids of numbers you can multiply',
      lesson: `
<ul>
<li><b>Order:</b> rows × columns. Rows first, always.</li>
<li><b>a₂₁:</b> row 2, column 1.</li>
<li><b>Transpose A':</b> rows become columns. 2 × 3 turns into 3 × 2.</li>
<li><b>Add:</b> same order only, entry by entry.</li>
<li><b>Multiply:</b> (m × n)(n × p) = m × p. The middle numbers must match.</li>
<li><b>Each entry</b> of AB = a row of A · a column of B.</li>
<li><b>Order matters:</b> AB and BA are usually different. (AB)' = B'A'.</li>
<li><b>2 × 2 determinant:</b> ad − bc. If it's 0, there's no unique solution.</li>
<li><b>Shortcuts:</b> |AB| = |A||B|. |kA| = kⁿ|A|. Swap two rows: × −1. Add a multiple of one row to another: no change.</li>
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

  // ================================================================ Maths A: derivative rules
  const d1 = (f, x) => (f(x + h) - f(x - h)) / (2 * h);
  L.rules = [
    { t: 'Slope at one point', h: `
<p>f'(x) is the slope of the curve at x: <b>how fast f goes up when x goes up</b>.</p>
<p>Say f'(2) = 5. Near x = 2, every extra 1 of x adds about 5. So an extra 0.1 adds about 0.5.</p>
<p>Economists call this <b>marginal</b>. Marginal cost is just the slope of total cost: what one more unit costs you.</p>
<p>The picture is f = x² at x = 1. Take two points, find the slope between them, then slide them together.</p>`,
      q: Q("f'(3) = 4. If x goes from 3 to 3.2, about how much does f go up?", F(4, 5), 'num', 'Slope × change in x = 4 × 0.2 = 0.8.') },
    { t: 'Rewrite it as a power', h: `
<p>The power rule works on more than x² and x³. You just have to spot the power first.</p>
<pre>1/x  = x⁻¹
1/x² = x⁻²
√x   = x to the ½</pre>
<p>Then the usual two moves: bring the power down, drop it by one.</p>
<pre>5/x² = 5x⁻²
     → 5 × (−2) × x⁻³
     = −10/x³</pre>
<pre>√x → ½ × x to the −½
   = 1/(2√x)</pre>
<p><b>The trap:</b> dropping −2 by one gives −3, not −1. You go further from zero.</p>`,
      q: Q("f = 6/x². What is f'(2)?", F(-3, 2), 'num', '6x⁻² → −12x⁻³ = −12/x³. At x = 2: −12/8 = −1.5.', { sim: () => d1(x => 6 / x ** 2, 2) }) },
    { t: 'Two things multiplied', h: `
<p>A shop's takings are price × customers. If both are changing, takings change for two reasons. So the rule has two parts:</p>
<pre>(fg)' = f'g + fg'</pre>
<p>First one moves while the second waits. Then swap.</p>
<pre>y  = (x² + 1)(x + 4)
f  = x² + 1    f' = 2x
g  = x + 4     g' = 1
y' = 2x(x + 4) + (x² + 1)</pre>
<p><b>The trap:</b> multiplying the two derivatives. 2x × 1 is not the answer.</p>`,
      q: Q("y = (x² + 2)(3x − 1). What is y' at x = 1?", 13, 'int', "f'g + fg' = 2x(3x − 1) + (x² + 2) × 3. At x = 1: 2 × 2 + 3 × 3 = 13.", { sim: () => d1(x => (x * x + 2) * (3 * x - 1), 1) }) },
    { t: 'One thing over another', h: `
<p>Nearly the product rule, with a minus sign and something underneath:</p>
<pre>(f/g)' = (f'g − fg') ÷ g²</pre>
<pre>y  = x/(x + 3)
f  = x        f' = 1
g  = x + 3    g' = 1
y' = (1(x + 3) − x × 1) ÷ (x + 3)²
   = 3/(x + 3)²</pre>
<p><b>Two traps.</b> Start with the <b>top's</b> derivative, because swapping the order flips the sign. And don't forget to square the bottom.</p>`,
      q: Q("y = (2x + 1)/(x + 1). What is y' at x = 1?", F(1, 4), 'num', 'Top: 2(x + 1) − (2x + 1) × 1 = 4 − 3 = 1. Bottom squared: 2² = 4. So 1/4.', { sim: () => d1(x => (2 * x + 1) / (x + 1), 1) }) },
    { t: 'One thing inside another', h: `
<p>y = (x² + 1)³ is a bracket <b>inside</b> a cube. Do the outside, leave the inside alone, then multiply by the derivative of the inside.</p>
<pre>outside:  3 × (x² + 1)²
inside:   x² + 1 → 2x
y' = 3(x² + 1)² × 2x
   = 6x(x² + 1)²</pre>
<p>Why multiply? Think of gears. If the inside moves 2x times as fast as x, everything after it is sped up by 2x as well.</p>
<p>A square root is the same thing with power ½:</p>
<pre>√(x² + 9) → 2x ÷ (2√(x² + 9))
          = x/√(x² + 9)</pre>`,
      q: Q("y = (x² − 2)³. What is y' at x = 2?", 48, 'int', '3(x² − 2)² × 2x. At x = 2 the bracket is 2, so 3 × 4 × 4 = 48.', { sim: () => d1(x => (x * x - 2) ** 3, 2) }) },
    { t: 'e and ln', h: `
<p>These are the chain rule with two easy outsides.</p>
<p><b>e</b> comes back unchanged, times the derivative of the power:</p>
<pre>e^(4x)  → 4e^(4x)
e^(x²)  → 2x e^(x²)</pre>
<p><b>ln</b> turns into a fraction: derivative of the inside, over the inside.</p>
<pre>ln x        → 1/x
ln(x² + 5)  → 2x/(x² + 5)</pre>
<p><b>The trap:</b> writing 1/(x² + 5) and stopping. The 2x on top is the chain rule, and it's the part people lose.</p>
<p>Handy: e⁰ = 1. If the power is 0 at your point, the e part is just 1.</p>`,
      q: Q("f = ln(x² + 1). What is f'(3)?", F(3, 5), 'num', '2x/(x² + 1) = 6/10 = 0.6.', { sim: () => d1(x => Math.log(x * x + 1), 3) }) },
    { t: 'The tangent line', h: `
<p>The tangent is the straight line that just touches the curve and has the same slope there. You need two numbers: the <b>height</b> and the <b>slope</b>.</p>
<pre>y = f(a) + f'(a)(x − a)</pre>
<p>For f = x² + 1 at x = 2:</p>
<pre>height:  f(2) = 5
slope:   f' = 2x, so f'(2) = 4
y = 5 + 4(x − 2)
  = 4x − 3</pre>
<p>Check: put x = 2 in and you should get the height back. 8 − 3 = 5. Yes.</p>`,
      q: Q('The tangent to y = x² + 3x at x = 1 is y = 5x + c. What is c?', -1, 'int', 'The height at x = 1 is 4. 5 × 1 + c = 4, so c = −1.') },
    { t: 'Which rule do I use?', h: `
<p>Look at how it's built:</p>
<ul>
<li><b>Two x-things multiplied?</b> Product.</li>
<li><b>One x-thing over another?</b> Quotient.</li>
<li><b>An x-thing inside something?</b> Chain.</li>
</ul>
<p>Sometimes you need two. x e^(3x) is a product, and one half of it needs the chain rule:</p>
<pre>f = x          f' = 1
g = e^(3x)     g' = 3e^(3x)
y' = e^(3x) + 3x e^(3x)
   = (1 + 3x)e^(3x)</pre>
<p>When you're shown an answer and asked if it's right, look for the usual slips: inside's derivative missing, bottom not squared, half the product rule missing.</p>`,
      q: MC('What is the derivative of √(x² + 7)?', ['1/(2√(x² + 7))', 'x/√(x² + 7)', '2x/√(x² + 7)', 'x√(x² + 7)'], 1, 'The root gives 1/(2√(x² + 7)), then × 2x for the inside. The 2s cancel.') },
  ];
  skill('rules', 'ru_pow', 'Rewrite as a power', () => {
    if (Math.random() < .4) {
      const r = ri(1, 6), k = 2 * ri(1, 8), ans = F(k, 2 * r);
      return { text: `f = ${k}√x. What is f'(${r * r})?`, ans, kind: 'num', wrong: [F(k * r, 2), F(k, r), F(k * r)],
        steps: ['√x is x to the ½, which becomes 1/(2√x)', `f' = ${k}/(2√x) = ${k / 2}/√x`, `√${r * r} = ${r}, so ${k / 2}/${r}${String(ans) === `${k / 2}/${r}` ? '' : ' = ' + ans}`], sim: () => d1(x => k * Math.sqrt(x), r * r) };
    }
    const n = ri(1, 3), k = ri(1, 9), x = pick([1, 2, -1, -2]), ans = F(-n * k, x ** (n + 1));
    const den = p => p > 1 ? 'x' + ['', '', '²', '³', '⁴'][p] : 'x', neg = ['', '⁻¹', '⁻²', '⁻³', '⁻⁴'];
    return { text: `f = ${k}/${den(n)}. What is f'(${m(x)})?`, ans, kind: 'num', wrong: [F(n * k, x ** (n + 1)), F(-n * k, x ** (n - 1))],
      steps: [`Rewrite: ${k > 1 ? k : ''}x${neg[n]}`, `Power down, drop it by one: −${n * k > 1 ? n * k : ''}x${neg[n + 1]} = −${n * k}/${den(n + 1)}`, `At x = ${m(x)}: ${m(ans)}`], sim: () => d1(u => k / u ** n, x) };
  });
  skill('rules', 'ru_prod', 'Product rule', () => {
    const a = nz(-5, 6), b = ri(2, 5), c = nz(-6, 6), x = nz(-2, 3), f = x * x + a, G = b * x + c, ans = 2 * x * G + f * b;
    return { text: `y = (${terms([[1, 'x²'], [a, '']])})(${terms([[b, 'x'], [c, '']])}). What is y' at x = ${m(x)}?`, ans, kind: 'int', wrong: [2 * x * b, 2 * x * G - f * b, 2 * x * G],
      steps: [`f' = 2x and g' = ${b}`, `f'g + fg' = 2x(${terms([[b, 'x'], [c, '']])}) + ${b}(${terms([[1, 'x²'], [a, '']])})`, `At x = ${m(x)}: ${br(2 * x)} × ${br(G)} + ${b} × ${br(f)} = ${m(ans)}`], sim: () => d1(u => (u * u + a) * (b * u + c), x) };
  });
  skill('rules', 'ru_quot', 'Quotient rule', () => {
    let a, b, c, d, x, g0, sq, top, f0, f1;
    do { sq = Math.random() < .4; a = ri(1, 4); b = nz(-5, 6); c = ri(1, 3); d = nz(-4, 5); x = nz(-2, 3); g0 = c * x + d;
      f0 = sq ? a * x * x + b : a * x + b; f1 = sq ? 2 * a * x : a; top = f1 * g0 - f0 * c; } while (!g0 || Math.abs(g0) > 5 || !top);
    const ans = F(top, g0 * g0), num = terms([[a, sq ? 'x²' : 'x'], [b, '']]), bot = terms([[c, 'x'], [d, '']]);
    return { text: `y = (${num})/(${bot}). What is y' at x = ${m(x)}?`, ans, kind: 'num', wrong: [F(-top, g0 * g0), F(top, g0), F(f1, c)],
      steps: [`f' = ${sq ? 2 * a + 'x' : a} and g' = ${c}`, `Top: f'g − fg' = ${br(f1)} × ${br(g0)} − ${br(f0)} × ${c} = ${m(top)}`, `Bottom squared: ${br(g0)}² = ${g0 * g0}. So ${m(top)}/${g0 * g0}${String(ans) === `${top}/${g0 * g0}` ? '' : ' = ' + m(ans)}`],
      sim: () => d1(u => (sq ? a * u * u + b : a * u + b) / (c * u + d), x) };
  });
  const TRI = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]];
  skill('rules', 'ru_chain', 'Chain rule', () => {
    if (Math.random() < .4) {
      const [x, k, r] = pick(TRI), ans = F(x, r);
      return { text: `y = √(x² + ${k * k}). What is y' at x = ${x}?`, ans, kind: 'num', wrong: [F(1, 2 * r), F(2 * x, r)],
        steps: [`Outside: 1/(2√(x² + ${k * k})). Inside: 2x`, `Multiply: x/√(x² + ${k * k})`, `The root is √${r * r} = ${r}, so ${x}/${r}${ans.d === r ? '' : ' = ' + ans}`], sim: () => d1(u => Math.sqrt(u * u + k * k), x) };
    }
    let a, x, inn; do { a = nz(-6, 5); x = nz(-2, 3); inn = x * x + a; } while (Math.abs(inn) > 5);
    const n = ri(2, 4), ans = n * inn ** (n - 1) * 2 * x, sup = ['', '', '²', '³', '⁴'], s = terms([[1, 'x²'], [a, '']]);
    return { text: `y = (${s})${sup[n]}. What is y' at x = ${m(x)}?`, ans, kind: 'int', wrong: [n * inn ** (n - 1), 2 * x * inn ** (n - 1)],
      steps: [`Outside: ${n}(${s})${sup[n - 1]}`, `× the derivative of the inside, 2x = ${m(2 * x)}`, `The bracket is ${m(inn)}, so ${n} × ${br(inn)}${sup[n - 1]} × ${br(2 * x)} = ${m(ans)}`], sim: () => d1(u => (u * u + a) ** n, x) };
  });
  skill('rules', 'ru_explog', 'e and ln', () => {
    if (Math.random() < .5) {
      const a = ri(1, 3), b = ri(1, 9), x = nz(-3, 4), D = a * x * x + b, ans = F(2 * a * x, D), s = terms([[a, 'x²'], [b, '']]);
      return { text: `f = ln(${s}). What is f'(${m(x)})?`, ans, kind: 'num', wrong: [F(1, D), F(2 * a, D)],
        steps: ['Derivative of the inside, over the inside', `f' = ${2 * a}x/(${s})`, `At x = ${m(x)}: ${m(2 * a * x)}/${D}${String(ans) === `${2 * a * x}/${D}` ? '' : ' = ' + m(ans)}`], sim: () => d1(u => Math.log(a * u * u + b), x) };
    }
    const a = ri(1, 3), r = nz(-4, 4), ans = a * r, s = terms([[a, 'x²'], [-a * r, 'x']]);
    return { text: `f = e^(${s}). What is f'(${m(r)})?`, ans, kind: 'int', wrong: [1, 2 * a * r],
      steps: [`f' = (${terms([[2 * a, 'x'], [-a * r, '']])}) × e^(${s})`, `At x = ${m(r)} the power is 0, and e⁰ = 1`, `So it's just ${br(2 * a * r)} − ${br(a * r)} = ${m(ans)}`], sim: () => d1(u => Math.exp(a * u * u - a * r * u), r) };
  });
  skill('rules', 'ru_tan', 'Tangent line', () => {
    const cube = Math.random() < .35, p = nz(-5, 5), q = nz(-6, 6), a = cube ? pick([-2, -1, 1, 2]) : nz(-3, 4), f = u => (cube ? u ** 3 : u * u) + p * u + q;
    const y0 = f(a), k = (cube ? 3 * a * a : 2 * a) + p, c = y0 - k * a, askC = Math.random() < .6, ans = askC ? c : k;
    return { text: `The tangent to y = ${terms([[1, cube ? 'x³' : 'x²'], [p, 'x'], [q, '']])} at x = ${m(a)} is y = mx + c. What is ${askC ? 'c' : 'm'}?`, ans, kind: 'int', wrong: [askC ? y0 : y0, askC ? k : c, -ans],
      steps: [`Height at x = ${m(a)}: ${m(y0)}`, `Slope: ${terms([[cube ? 3 : 2, cube ? 'x²' : 'x'], [p, '']])} = ${m(k)}, so m = ${m(k)}`, ...(askC ? [`The line goes through (${m(a)}, ${m(y0)}): ${br(k)} × ${br(a)} + c = ${m(y0)}, so c = ${m(c)}`] : [])],
      sim: () => { const s = d1(f, a); return askC ? f(a) - s * a : s; } };
  });
  // Each option carries its own function (fs) so the tests can confirm that exactly one is the true derivative.
  const SPOT = [
    a => { const b = ri(1, 9), s = `${a}x² + ${b}`, i = x => a * x * x + b; return { y: `√(${s})`, f: x => Math.sqrt(i(x)), why: `Outside gives 1/(2√(${s})), then × ${2 * a}x for the inside`,
      o: [[`${a}x/√(${s})`, x => a * x / Math.sqrt(i(x))], [`1/(2√(${s}))`, x => .5 / Math.sqrt(i(x))], [`${2 * a}x/√(${s})`, x => 2 * a * x / Math.sqrt(i(x))], [`${a}x√(${s})`, x => a * x * Math.sqrt(i(x))]] }; },
    a => { const b = ri(1, 9), s = `(${a}x + ${b})`, i = x => a * x + b; return { y: s + '³', f: x => i(x) ** 3, why: `3${s}², then × ${a} for the inside`,
      o: [[`${3 * a}${s}²`, x => 3 * a * i(x) ** 2], [`3${s}²`, x => 3 * i(x) ** 2], [`${3 * a}${s}³`, x => 3 * a * i(x) ** 3], [`${3 * a}${s}`, x => 3 * a * i(x)]] }; },
    a => { const s = `(x + ${a})`, i = x => x + a; return { y: `x/${s}`, f: x => x / i(x), why: `Top: 1 × ${s} − x × 1 = ${a}. Bottom: squared`,
      o: [[`${a}/${s}²`, x => a / i(x) ** 2], [`${a}/${s}`, x => a / i(x)], [`−${a}/${s}²`, x => -a / i(x) ** 2], [`${a}x/${s}²`, x => a * x / i(x) ** 2]] }; },
    a => { const e = `e^(${a}x)`, E = x => Math.exp(a * x); return { y: `x${e}`, f: x => x * E(x), why: `Product rule: 1 × ${e} + x × ${a}${e}`,
      o: [[`(1 + ${a}x)${e}`, x => (1 + a * x) * E(x)], [`(1 + x)${e}`, x => (1 + x) * E(x)], [`${a}${e}`, x => a * E(x)], [`${a}x${e}`, x => a * x * E(x)]] }; },
    a => ({ y: `x ln(${a}x)`, f: x => x * Math.log(a * x), why: `Product rule: 1 × ln(${a}x) + x × 1/x`,
      o: [[`ln(${a}x) + 1`, x => Math.log(a * x) + 1], ['1/x', x => 1 / x], [`ln(${a}x)`, x => Math.log(a * x)], [`ln(${a}x) + ${a}`, x => Math.log(a * x) + a]] }),
  ];
  skill('rules', 'ru_spot', 'Which one is right?', () => {
    const q = pick(SPOT)(ri(2, 5)), o = g.U.shuffle(q.o);
    return { text: `What is the derivative of ${q.y}?`, options: o.map(x => x[0]), ans: o.indexOf(q.o[0]), kind: 'choice', f: q.f, fs: o.map(x => x[1]),
      steps: [q.why, `That gives ${q.o[0][0]}`] };
  });

  // ================================================================ Maths A: matrices
  const mul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
  const tr = A => A[0].map((_, j) => A.map(r => r[j]));
  const det = M => M.length === 1 ? M[0][0] : M[0].reduce((s, x, j) => s + (j % 2 ? -1 : 1) * x * det(M.slice(1).map(r => r.filter((_, k) => k !== j))), 0);
  const rmat = (r, c, lo = -4, hi = 5) => Array.from({ length: r }, () => Array.from({ length: c }, () => ri(lo, hi)));
  const rowv = r => `(${r.map(m).join('  ')})`;
  // grid('A', [[1, 2], [3, 4]]) -> lined-up rows for the monospaced box
  const grid = (name, M) => { const w = Math.max(...M.flat().map(x => m(x).length)), lead = name + ' = '; return M.map((r, i) => (i ? ' '.repeat(lead.length) : lead) + '| ' + r.map(x => m(x).padStart(w)).join('  ') + ' |').join('\n'); };
  const SUB = ['', '₁', '₂', '₃'], NTH = ['first', 'second', 'third'];
  const sums = (r, c) => r.map((x, k) => `${br(x)} × ${br(c[k])}`).join(' + ');
  L.mat = [
    { t: 'Rows first', h: `
<p>A matrix is a grid of numbers. Say two products are sold in three shops:</p>
<pre>        hats  bags
A =  |   4     1  |  shop 1
     |   2     5  |  shop 2
     |   0     3  |  shop 3</pre>
<p>Its <b>order</b> is rows × columns: <b>3 × 2</b>. Rows first, always.</p>
<p>a₂₁ means row 2, column 1. That's hats in shop 2, which is <b>2</b>.</p>
<p>Mixing up a₂₁ and a₁₂ is the easiest mistake here. a₁₂ is bags in shop 1, which is 1.</p>`,
      q: Q('In the grid above, what is a₃₂?', 3, 'int', 'Row 3, column 2: bags in shop 3, which is 3.') },
    { t: 'Add, scale, flip', h: `
<p><b>Add</b> entry by entry. Both must be the same order, or the sum doesn't exist.</p>
<p><b>Scale</b> by multiplying every entry.</p>
<p><b>Transpose</b>, written A', turns rows into columns:</p>
<pre>A  = | 1  4  0 |
     | 2  3  5 |

A' = | 1  2 |
     | 4  3 |
     | 0  5 |</pre>
<p>Row 1 became column 1. The order went from 2 × 3 to 3 × 2.</p>
<p>For something like A + 2B', go in this order: flip B, double it, then add.</p>`,
      q: Q('B is the grid below. What is the top-right entry of B\'?', 6, 'int', 'Top right of B\' is row 1, column 2. That\'s row 2, column 1 of B, which is 6.', { pre: grid('B', [[1, 7], [6, 2]]) }) },
    { t: 'Can you multiply them?', h: `
<p>Write the two orders side by side:</p>
<pre>  A        B
(2 × 3)  (3 × 4)
     ↑    ↑
     match? yes</pre>
<p>If the <b>middle</b> numbers match, AB exists. The <b>outer</b> numbers give its order: 2 × 4.</p>
<p>Now try BA:</p>
<pre>  B        A
(3 × 4)  (2 × 3)
     4 ≠ 2, doesn't exist</pre>
<p>So AB can exist when BA doesn't. Do this check before any arithmetic. It's free, and it can kill a wrong claim in seconds.</p>`,
      q: MC('A is 3 × 2 and B is 2 × 3. What is the order of BA?', ['2 × 2', '3 × 3', '2 × 3', 'It doesn\'t exist'], 0, '(2 × 3)(3 × 2): the middle 3s match, and the outer numbers are 2 and 2.') },
    { t: 'Row times column', h: `
<p>Each entry of AB is one <b>row of A</b> dotted with one <b>column of B</b>.</p>
<pre>A = | 1  3 |     B = | 4  1 |
    | 2  0 |         | 2  5 |</pre>
<p>Row 1 of A is (1  3). Column 1 of B is (4  2), reading down.</p>
<pre>top left:   1×4 + 3×2 = 10
top right:  1×1 + 3×5 = 16
low left:   2×4 + 0×2 = 8
low right:  2×1 + 0×5 = 2</pre>
<pre>AB = | 10  16 |
     |  8   2 |</pre>
<p>Row number from A, column number from B. The picture lights up which ones you need.</p>`,
      q: Q('Same A and B, but now find BA. What is its top-left entry?', 6, 'int', 'Row 1 of B is (4  1), column 1 of A is (1  2). 4 × 1 + 1 × 2 = 6. In AB it was 10.') },
    { t: 'Where normal algebra breaks', h: `
<p><b>AB and BA are usually different.</b> You just saw 10 turn into 6. So never swap the order.</p>
<p><b>AB = 0 doesn't mean A or B is 0:</b></p>
<pre>| 1  2 | |  2  −4 | = | 0  0 |
| 2  4 | | −1   2 |   | 0  0 |</pre>
<p>That also means you can't cancel. AB = AC doesn't give you B = C.</p>
<p><b>Flipping a product swaps the order:</b> (AB)' = B'A'. Like socks and shoes: last on, first off.</p>
<p><b>What still works:</b> A(B + C) = AB + AC, and (AB)C = A(BC). The identity I has 1s down the diagonal and 0s elsewhere, and AI = IA = A.</p>`,
      q: MC('Which of these is always true (when the products exist)?', ['AB = BA', 'If AB = 0, then A or B is 0', '(AB)\' = B\'A\'', 'If AB = AC, then B = C'], 2, 'Flip a product and the order swaps. The other three are true for numbers but fail for matrices.') },
    { t: 'The determinant', h: `
<p>A square matrix has one number attached to it, the <b>determinant</b>, written |A|. For a 2 × 2:</p>
<pre>| a  b |
| c  d |  →  ad − bc</pre>
<pre>| 3  5 |
| 1  4 |  →  3×4 − 5×1 = 7</pre>
<p>Why bother? It tells you if a pair of equations has <b>one</b> answer.</p>
<pre>2x + 3y = 12
4x + 6y = 24     just double it

2 × 6 − 3 × 4 = 0</pre>
<p>Determinant 0 means one row is a multiple of the other, so there's <b>no unique solution</b>: either none or endless. Not 0 means exactly one.</p>`,
      q: Q('What is the determinant?', 14, 'int', '2 × 1 − (−3) × 4 = 2 + 12 = 14. Minus a minus is a plus.', { pre: grid('A', [[2, -3], [4, 1]]) }) },
    { t: 'Determinant shortcuts', h: `
<p>Start with |A| = 7 and change something:</p>
<pre>swap two rows          −7
flip it (A')            7
one row × 2            14
add 5 × row 1 to row 2  7
multiply by B      7 × |B|</pre>
<p><b>The trap is 2A.</b> That doubles <b>every</b> row, and each row brings its own × 2.</p>
<pre>2 × 2:  |2A| = 2² × 7 = 28
3 × 3:  |2A| = 2³ × 7 = 56</pre>
<p>So |kA| = kⁿ|A| for an n × n matrix.</p>
<p>And if everything above or below the diagonal is 0, the determinant is just the diagonal multiplied together.</p>`,
      q: Q('A is 3 × 3 and |A| = 4. What is |2A|?', 32, 'int', 'Three rows, each doubled: 2³ × 4 = 8 × 4 = 32.') },
    { t: 'Three claims, which are right?', h: `
<p>A favourite exam question: here's A, here's B, and three claims about them.</p>
<pre>A = |  1  2 |   B = | 2  0   1 |
    |  0  3 |       | 1  4  −2 |
    | −1  1 |</pre>
<pre>I   BA  = | 1   5 |
          | 3  12 |</pre>
<p><b>1. Order first.</b> BA is (2 × 3)(3 × 2), so 2 × 2. The claim is the right size.</p>
<p><b>2. One entry at a time.</b> Top left: (2  0  1) · (1  0  −1) = 2 − 1 = 1 ✓. Then 5, 3 and 12 check out too. <b>One wrong entry kills a claim</b>, so stop as soon as you find one.</p>
<p><b>3. Look for a free one.</b> A'B' is (BA)'. If you've checked BA, just flip it.</p>
<p>Wrong claims are often the right size with the right numbers and the <b>wrong signs</b>. And all three can be true.</p>`,
      q: Q('With the BA above, what is the top-right entry of A\'B\'?', 3, 'int', 'A\'B\' = (BA)\'. Flip BA: the top right becomes its bottom left, which is 3.') },
  ];
  skill('mat', 'mx_order', 'Does it exist?', () => {
    const [a, b] = [ri(1, 4), ri(1, 4)], fit = Math.random() < .5, [c, d] = fit ? [b, ri(1, 4)] : [ri(1, 4), ri(1, 4)], e = pick(['AB', 'BA', "A'B", "AB'", "A'B'"]);
    const dims = { A: [a, b], B: [c, d], "A'": [b, a], "B'": [d, c] }, [p, q] = e.match(/[AB]'?/g), [r, i] = dims[p], [j, s] = dims[q], NO = 'It doesn\'t exist', T = (x, y) => `${x} × ${y}`;
    const right = i === j ? T(r, s) : NO, o = [...new Set([right, NO, T(r, s), T(s, r), T(i, j), T(r, j)])].slice(0, 4); if (o.length < 3) o.push(T(r + 1, s));
    const opts = g.U.shuffle(o), flip = [p, q].filter(x => x[1]);
    return { text: `A is ${T(a, b)} and B is ${T(c, d)}. What is the order of ${e}?`, options: opts, ans: opts.indexOf(right), kind: 'choice', dims: [r, i, j, s],
      steps: [...flip.map(x => `${x} is ${T(...dims[x])} (flipped)`), `${e} is (${T(r, i)})(${T(j, s)})`, i === j ? `The middle ${i}s match, and the outer numbers give ${T(r, s)}` : `The middle numbers, ${i} and ${j}, don't match, so it doesn't exist`] };
  });
  skill('mat', 'mx_entry', 'One entry of a product', () => {
    const n = ri(2, 3), A = rmat(2, n), B = rmat(n, 2), i = ri(0, 1), j = ri(0, 1), P = mul(A, B), ans = P[i][j], c = B.map(r => r[j]);
    return { text: `What is the entry in row ${i + 1}, column ${j + 1} of AB?`, pre: grid('A', A) + '\n\n' + grid('B', B), ans, kind: 'int', wrong: [P[j][i], mul(B, A)[i][j]],
      steps: [`Row ${i + 1} of A: ${rowv(A[i])}`, `Column ${j + 1} of B, reading down: ${rowv(c)}`, `${sums(A[i], c)} = ${m(ans)}`], sim: () => mul(tr(B), tr(A))[j][i] };
  });
  skill('mat', 'mx_sum', 'Flip, scale, add', () => {
    let A, B; do { A = rmat(2, 2); B = rmat(2, 2); } while (B[0][1] === B[1][0]);
    const k = pick([-2, -1, 2, 3]), i = ri(0, 1), j = 1 - i, ans = A[i][j] + k * B[j][i], e = `A ${k < 0 ? '−' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}B'`;
    return { text: `What is the ${i ? 'bottom-left' : 'top-right'} entry of ${e}?`, pre: grid('A', A) + '\n\n' + grid('B', B), ans, kind: 'int', wrong: [A[i][j] + k * B[i][j], A[i][j] - k * B[j][i]],
      steps: [`Flip B first. The ${i ? 'bottom left' : 'top right'} of B' is the ${i ? 'top right' : 'bottom left'} of B: ${m(B[j][i])}`, `${br(A[i][j])} ${k < 0 ? '−' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k) + ' × '}${br(B[j][i])} = ${m(ans)}`],
      sim: () => tr(tr(A).map((r, x) => r.map((v, y) => v + k * B[x][y])))[i][j] };
  });
  skill('mat', 'mx_det', '2 × 2 determinant', () => {
    const [[a, b], [c, d]] = [[nz(-5, 6), nz(-5, 6)], [nz(-5, 6), nz(-5, 6)]], ans = a * d - b * c;
    return { text: 'What is the determinant of A?', pre: grid('A', [[a, b], [c, d]]), ans, kind: 'int', wrong: [a * d + b * c, -ans, a * c - b * d],
      steps: [`ad = ${br(a)} × ${br(d)} = ${m(a * d)}`, `bc = ${br(b)} × ${br(c)} = ${m(b * c)}`, `${m(a * d)} − ${br(b * c)} = ${m(ans)}`], sim: () => a * (d - c / a * b) }; // take c/a lots of row 1 off row 2
  });
  skill('mat', 'mx_rules', 'Determinant shortcuts', () => {
    const n = ri(2, 3), d = nz(-5, 6), k = pick([2, 3, -1, -2]), e = nz(-4, 5), S = n === 2 ? '²' : '³', t = ri(0, 4);
    const base = x => { const M = rmat(n, n, -3, 3).map((r, i) => r.map((y, j) => j > i ? 0 : j === i ? (i ? 1 : x) : y)); return M; }; // lower triangular, determinant x
    const A = `A is ${n} × ${n} and |A| = ${m(d)}. `;
    const [text, ans, wrong, steps, run] = [
      () => [`${A}What is |${k === -1 ? '−' : m(k)}A|?`, k ** n * d, [k * d, n * k * d], [`Every one of the ${n} rows is multiplied by ${m(k)}`, `${br(k)}${S} × ${br(d)} = ${m(k ** n * d)}`], () => base(d).map(r => r.map(x => k * x))],
      () => [`${A}B is the same size and |B| = ${m(e)}. What is |AB|?`, d * e, [d + e, -d * e], ['The determinant of a product is the product of the determinants', `${br(d)} × ${br(e)} = ${m(d * e)}`], () => mul(base(d), base(e))],
      () => [`${A}Swap two rows, then multiply one row by ${m(k)}. What is the determinant now?`, 0 - k * d, [k * d, -(k ** n) * d], ['Swapping two rows: × −1', `One row × ${m(k)}: the determinant × ${m(k)}, just once`, `−1 × ${br(k)} × ${br(d)} = ${m(0 - k * d)}`], () => { const M = base(d); [M[0], M[1]] = [M[1], M[0]]; M[0] = M[0].map(x => k * x); return M; }],
      () => [`${A}Add ${Math.abs(k) + 1} × row 1 to row 2. What is the determinant now?`, d, [(Math.abs(k) + 1) * d, d + Math.abs(k) + 1], ['Adding a multiple of one row to another never changes the determinant', `Still ${m(d)}`], () => { const M = base(d); M[1] = M[1].map((x, j) => x + (Math.abs(k) + 1) * M[0][j]); return M; }],
      () => [`${A}B is the same size and |B| = ${m(e)}. What is |A'B|?`, d * e, [-d * e, d + e], ['Flipping doesn\'t change it: |A\'| = |A|', `${br(d)} × ${br(e)} = ${m(d * e)}`], () => mul(tr(base(d)), base(e))],
    ][t]();
    return { text, ans, kind: 'int', wrong, steps, sim: () => det(run()) };
  });
  skill('mat', 'mx_zero', 'No unique solution', () => {
    const c = nz(-4, 5), d = nz(-4, 5), s = pick([-3, -2, 2, 3]), a = s * c, b = s * d, X = Math.random() < .5, ans = X ? a : b, p = ri(1, 9), q = ri(1, 9), kx = X ? '' : terms([[a, 'x']]);
    const top = X ? `kx${b < 0 ? ' − ' : ' + '}${terms([[Math.abs(b), 'y']])} = ${p}` : `${kx} + ky = ${p}`;
    return { text: 'For which k is there no unique solution?', pre: `${top}\n${terms([[c, 'x'], [d, 'y']])} = ${q}`, ans, kind: 'int', wrong: [-ans, X ? b : a],
      steps: ['No unique solution means the determinant is 0', X ? `k × ${br(d)} − ${br(b)} × ${br(c)} = 0` : `${br(a)} × ${br(d)} − k × ${br(c)} = 0`, `k = ${m(ans)}. Then the top row's x and y numbers are ${m(s)} × the bottom row's`],
      sim: () => { const f = k => X ? k * d - b * c : a * d - k * c; return -f(0) / (f(1) - f(0)); } };
  });
  skill('mat', 'mx_claims', 'Which claims are right?', () => {
    const A = rmat(3, 2), B = rmat(2, 3), AB = mul(A, B), BA = mul(B, A), plus = (X, Y, k) => X.map((r, i) => r.map((x, j) => x + k * Y[i][j]));
    const all = { AB, BA, "A'B'": mul(tr(A), tr(B)), "A + 2B'": plus(A, tr(B), 2), "A' + B": plus(tr(A), B, 1) };
    const names = Object.keys(all), chosen = g.U.shuffle(names).slice(0, 3).sort((x, y) => names.indexOf(x) - names.indexOf(y)), R = ['I', 'II', 'III'];
    const truth = pick([[1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 1, 1], [1, 0, 0], [0, 1, 0]]);
    const cl = chosen.map((e, i) => { const T = all[e]; if (truth[i]) return { e, M: T };
      let M; if (Math.random() < .5 && T.flat().some(x => x)) M = T.map(r => r.map(x => 0 - x)); else { const a = ri(0, T.length - 1), b = ri(0, T[0].length - 1); M = T.map((r, y) => r.map((x, z) => y === a && z === b ? x + pick([-4, -2, 2, 4]) : x)); }
      return { e, M }; });
    const key = truth.join(''), ans = ['110', '101', '011', '111'].indexOf(key), spot = c => { const T = all[c.e]; for (let i = 0; i < T.length; i++) for (let j = 0; j < T[0].length; j++) if (T[i][j] !== c.M[i][j]) return `row ${i + 1}, column ${j + 1} should be ${m(T[i][j])}, not ${m(c.M[i][j])}`; };
    return { text: 'Which claims are right?', pre: [grid('A', A), grid('B', B), ...cl.map((c, i) => `${R[i]}:\n${grid(c.e, c.M)}`)].join('\n\n'), options: ['I and II only', 'I and III only', 'II and III only', 'I, II and III', 'None of these'], ans: ans < 0 ? 4 : ans, kind: 'choice', A, B, cl,
      steps: ['The orders all fit, so check one entry at a time and stop at the first wrong one', ...cl.map((c, i) => `${R[i]}, ${c.e}: ${truth[i] ? 'every entry checks out' : 'wrong, ' + spot(c)}`), ...(ans < 0 ? [`Only ${R[truth.indexOf(1)]} is right, and that isn't one of the options, so it's none of these`] : [])] };
  });

  // ================================================================ pictures
  const W = 340, H = 190;
  const svg = (b, label) => `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${b}</svg>`;
  const txt = (x, y, t, a = 'start', c = 'var(--mut)') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${c}">${t}</text>`;
  const ln = (x1, y1, x2, y2, c, w = 3) => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const curve = (fn, x0, x1, X, Y, c) => `<path d="M${Array.from({ length: 41 }, (_, i) => { const x = x0 + (x1 - x0) * i / 40; return X(x).toFixed(1) + ' ' + Y(fn(x)).toFixed(1); }).join('L')}" fill="none" stroke="${c}" stroke-width="3"/>`;
  Object.assign(g.PIC.PICS, {
    mat: {
      'Row times column': { try: 'Step through all four. The row comes from A, the column from B, and where they cross is the entry you\'re filling in.',
        ctl: [{ label: 'Entry of AB', opts: ['row 1, column 1', 'row 1, column 2', 'row 2, column 1', 'row 2, column 2'], val: 0 }],
        draw: ([k]) => { const A = [[1, 3], [2, 0]], B = [[4, 1], [2, 5]], P = mul(A, B), i = k >> 1, j = k % 2, c = 34;
          const box = (x0, M, on, col, name) => M.map((r, y) => r.map((v, x) => `<rect x="${x0 + x * c}" y="${60 + y * c}" width="${c - 3}" height="${c - 3}" rx="6" fill="${on(y, x) ? col : 'var(--card)'}"/><text x="${x0 + x * c + 15.5}" y="${60 + y * c + 21}" text-anchor="middle" style="font-size:16px" fill="${on(y, x) ? '#0a101c' : 'var(--txt)'}">${v}</text>`).join('')).join('') + txt(x0 + c - 1.5, 48, name, 'middle');
          return [svg(box(18, A, y => y === i, 'var(--acc)', 'A') + box(120, B, (y, x) => x === j, 'var(--hot)', 'B') + txt(212, 98, '=', 'middle', 'var(--txt)') + box(240, P, (y, x) => y === i && x === j, 'var(--txt)', 'AB'), 'Matrices A, B and AB with one row, one column and one entry lit up'),
            String(P[i][j]), `Row ${i + 1} of A with column ${j + 1} of B: ${A[i][0]} × ${B[0][j]} + ${A[i][1]} × ${B[1][j]} = ${P[i][j]}.`]; } },
    },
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
    rules: {
      'Slope at one point': { try: 'Shrink the gap. The slope between the two points goes 4, 3, 2.5, 2.1 and settles on 2. That\'s f\'(1).',
        ctl: [{ label: 'Gap between the points', opts: ['2', '1', '0.5', '0.1', 'touching'], val: 0 }],
        draw: ([i]) => { const gap = [2, 1, .5, .1, 0][i], s = 2 + gap, X = v => 20 + v / 3.2 * (W - 40), Y = v => H - 24 - v / 10.24 * (H - 40), f = v => v * v, b = 1 + gap, x0 = .5, x1 = Math.min(3.2, b + .7), dot1 = (v, c) => `<circle cx="${X(v).toFixed(1)}" cy="${Y(f(v)).toFixed(1)}" r="6" fill="${c}"/>`;
          return [svg(ln(20, H - 24, W - 20, H - 24, 'var(--line)', 1) + curve(f, 0, 3.2, X, Y, 'var(--acc)') + ln(X(x0), Y(1 + s * (x0 - 1)), X(x1), Y(1 + s * (x1 - 1)), 'var(--hot)') + (gap ? dot1(b, 'var(--acc)') : '') + dot1(1, 'var(--hot)') + txt(X(1), H - 6, 'x = 1', 'middle'), 'The curve x squared with a line through two of its points'),
            `slope ${g.U.dec(s, 1)}`, gap ? `From (1, 1) to (${b}, ${g.U.dec(b * b, 2)}): up ${g.U.dec(b * b - 1, 2)}, along ${gap}.` : 'The points have met, and the line is the tangent. The rule agrees: 2x = 2 × 1 = 2.']; } },
    },
  });
  g.UNI = UNI;
  // Helpers shared with the other module files.
  g.UNIKIT = { skill, Q, MC, nz, m, br, vec, dot, terms, mul, tr, det, rmat, grid, W, H, svg, txt, ln, curve };
})(typeof window !== 'undefined' ? window : globalThis);
