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
    { id: 'span', mod: 'Linear', name: 'Span and Subspaces', tag: 'Everywhere your vectors can reach',
      lesson: `
<ul>
<li><b>Span:</b> everything you can build from your vectors by scaling and adding.</li>
<li><b>One vector</b> (not zero) spans a line through the origin.</li>
<li><b>Two</b> span a plane, unless one is a multiple of the other. Then it's still a line.</li>
<li><b>Is w in the span?</b> Solve for the amounts using some entries, then check the rest.</li>
<li><b>Subspace:</b> a set you can't escape by adding or scaling.</li>
<li><b>Three checks:</b> zero is in it, adding stays in, scaling stays in (negatives and fractions too).</li>
<li><b>To prove yes:</b> use letters. <b>To prove no:</b> one counterexample.</li>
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

  // ================================================================ Linear: span and subspaces
  L.span = [
    { t: 'What one vector reaches', h: `
<p>Take one vector, (2, 1). You may multiply it by any number you like. Where can you get to?</p>
<pre>3 × (2, 1)  = (6, 3)
½ × (2, 1)  = (1, 0.5)
−1 × (2, 1) = (−2, −1)
0 × (2, 1)  = (0, 0)</pre>
<p>All of those sit on one straight line through the origin. That line is the <b>span</b> of (2, 1).</p>
<p><b>Span = everywhere you can reach</b> by scaling and adding what you've got.</p>`,
      q: Q('(6, k) is in the span of (2, 5). What is k?', 15, 'int', '6 is 3 × 2, so k = 3 × 5 = 15.') },
    { t: 'Two arrows sweep a plane', h: `
<p>Now you have two vectors, u and v. Take any amount of each and add: au + bv.</p>
<p>If v points a new way, you can reach <b>every</b> point on the page. But if v is just a multiple of u, it adds nothing, and you're still stuck on the line.</p>
<pre>(2, 1), (1, 2)  → the whole plane
(2, 1), (4, 2)  → still one line</pre>
<p>In the picture, u = (2, 1) is fixed. The line shows every point you can reach with b lots of v and <b>any</b> amount of u. Move b and see whether the line moves.</p>`,
      q: MC('What is the span of (1, 3) and (2, 6)?', ['Just those two points', 'A line', 'The whole plane'], 1, '(2, 6) is 2 × (1, 3), so it adds nothing new. You stay on one line.') },
    { t: 'Is it in the span?', h: `
<p>Is (5, 1, 9) in the span of (1, 0, 2) and (0, 1, −1)?</p>
<p>That asks: are there amounts a and b that work?</p>
<pre>a(1, 0, 2) + b(0, 1, −1)
  = (5, 1, 9)

1st:  a = 5
2nd:  b = 1
3rd:  2a − b = 10 − 1 = 9  ✓</pre>
<p>The first two entries <b>choose</b> a and b. The third is a <b>test</b>. It passed, so yes.</p>
<p>If the target were (5, 1, 8), the test would fail and the answer would be no.</p>`,
      q: Q('(3, 4, k) is in the span of (1, 0, 2) and (0, 1, −1). What is k?', 2, 'int', 'a = 3 and b = 4, so k = 2 × 3 − 4 = 2.') },
    { t: 'A set you can\'t escape', h: `
<p>A <b>subspace</b> is a set of vectors where adding and scaling never take you outside. Three checks:</p>
<pre>1. zero is in it
2. add two members   → still in
3. scale any member  → still in</pre>
<p>Try all (x, y, z) with x + y + z = 0.</p>
<pre>(1, 2, −3) is in:   1 + 2 − 3 = 0
(4, −4, 0) is in:   4 − 4 + 0 = 0
sum (5, −2, −3):  5 − 2 − 3 = 0 ✓
2 × (1, 2, −3):   2 + 4 − 6 = 0 ✓</pre>
<p>Every span is a subspace, because a span already contains everything you can build.</p>`,
      q: Q('(2, −5, k) is in the set x + y + z = 0. What is k?', 3, 'int', '2 − 5 + k = 0, so k = 3.') },
    { t: 'Check zero first', h: `
<p>Now change one number: all (x, y, z) with x + y + z = 1.</p>
<p>Put (0, 0, 0) in. You get 0, not 1. Zero isn't in the set, so it's <b>not a subspace</b>. Finished in one line.</p>
<p>Why does zero matter so much? You're allowed to scale by 0, and that always lands on zero. If zero is outside, you've escaped.</p>
<pre>y = 2x       zero is in, carry on
y = 2x + 1   0 ≠ 1, not a subspace</pre>
<p>So a line or plane that misses the origin never counts.</p>`,
      q: MC('Which of these is a subspace?', ['y = 3x + 2', 'x + y = 4', 'y = 3x', 'y = 5'], 2, 'Only y = 3x goes through (0, 0). The others fail the zero check.') },
    { t: 'Zero isn\'t enough', h: `
<p>Some sets contain zero and still fail.</p>
<p><b>Fails adding:</b> all (x, y) with xy = 0, which is the two axes.</p>
<pre>(1, 0) is in,  (0, 1) is in
sum (1, 1):  1 × 1 = 1, so out</pre>
<p><b>Fails scaling:</b> all (x, y) with y ≥ 0, the top half of the page.</p>
<pre>(1, 2) is in
−1 × (1, 2) = (−1, −2), out</pre>
<p><b>The trap</b> is scaling only by positive numbers. Always try −1.</p>
<p>To prove a set fails, one counterexample is enough.</p>`,
      q: MC('All (x, y) with x ≥ 0 and y ≥ 0. Which check fails?', ['Zero is in it', 'Adding stays in', 'Scaling stays in', 'None, it\'s a subspace'], 2, 'Zero is in, and adding two of them stays in. But −1 × (1, 1) = (−1, −1) is out.') },
    { t: 'Proving yes', h: `
<p>One example can prove <b>no</b>. It can't prove <b>yes</b>, because you'd have to try every vector. So use letters.</p>
<p>Take all (x, y) with x = 2y.</p>
<pre>zero:   0 = 2 × 0  ✓
add:    x₁ = 2y₁ and x₂ = 2y₂
        so x₁ + x₂ = 2(y₁ + y₂)  ✓
scale:  cx = c × 2y = 2(cy)  ✓</pre>
<p>There's a quicker way too. Write a member using only the free letters, then pull them out:</p>
<pre>(x, y) = (2y, y) = y(2, 1)</pre>
<p>So the set is the span of (2, 1), and every span is a subspace.</p>`,
      q: Q('The set x = 2y + z is all vectors y(2, 1, 0) + z(k, 0, 1). What is k?', 1, 'int', '(2y + z, y, z) = y(2, 1, 0) + z(1, 0, 1). The first entry has one z in it, so k = 1.') },
    { t: 'Why finance cares', h: `
<p>Write what something pays in three possible futures: good, middling, bad.</p>
<pre>bond:    (1, 1, 1)  always pays 1
share:   (6, 4, 2)
product: (13, 9, 5)</pre>
<p>Can you build the product from shares and bonds? That's a span question.</p>
<pre>6a + b = 13
4a + b = 9       subtract: 2a = 4
a = 2, b = 1
test:  2a + b = 4 + 1 = 5  ✓</pre>
<p>So the product is 2 shares and 1 bond in disguise. It must <b>cost the same</b> as 2 shares and 1 bond, or there's free money. That's how banks price a lot of what they sell.</p>`,
      q: Q('Share (5, 3, 1), bond (1, 1, 1). A product pays (14, 8, 2) = a shares + b bonds. What is a?', 3, 'int', '5a + b = 14 and 3a + b = 8. Subtract: 2a = 6, so a = 3 (and b = −1). Test: 3 − 1 = 2, right.') },
  ];
  skill('span', 'sp_line', 'On the line?', () => {
    const u = [nz(-4, 5), nz(-4, 5), nz(-4, 5)], s = pick([-3, -2, 2, 3, 4]), v = u.map(x => x * s);
    return { text: `(${m(v[0])}, ${m(v[1])}, k) is in the span of ${vec(u)}. What is k?`, ans: v[2], kind: 'int', wrong: [-v[2], u[2] + v[0] - u[0]],
      steps: ['The span of one vector is all its multiples', `${m(v[0])} is ${m(s)} × ${br(u[0])}, and the second entries agree`, `k = ${m(s)} × ${br(u[2])} = ${m(v[2])}`], sim: () => u[2] * v[1] / u[1] };
  });
  skill('span', 'sp_in', 'In the span of two', () => {
    const s = pick([0, 0, 1, 2, -1]), u = [1, s, nz(-4, 5)], v = [0, 1, nz(-4, 5)], a = nz(-4, 5), b = nz(-4, 5), t = u.map((x, i) => a * x + b * v[i]);
    return { text: `(${m(t[0])}, ${m(t[1])}, k) is in the span of ${vec(u)} and ${vec(v)}. What is k?`, ans: t[2], kind: 'int', wrong: [a * u[2] - b * v[2], t[0] + t[1]],
      steps: [`First entries: a = ${m(a)}`, `Second entries: ${terms([[s, 'a'], [1, 'b']])} = ${m(t[1])}, so b = ${m(b)}`, `Third: ${br(a)} × ${br(u[2])} + ${br(b)} × ${br(v[2])} = ${m(t[2])}`],
      sim: () => { const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; return -(n[0] * t[0] + n[1] * t[1]) / n[2]; } }; // plane through u and v
  });
  skill('span', 'sp_shape', 'Line, plane or everything?', () => {
    const rv = () => [ri(-2, 3), ri(-2, 3), ri(-2, 3)], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], zero = a => a.every(x => !x);
    const want = pick([0, 1, 1, 2]), three = want === 2 || Math.random() < .6; let u, v, w, why;
    do { u = rv(); v = rv(); w = rv(); } while (zero(cr(u, v)) || !dot(cr(u, v), w));
    if (want === 0) { const s = pick([-2, -1, 2]), r = pick([3, -3]); v = u.map(x => s * x); w = u.map(x => r * x); why = [`The second is ${m(s)} × the first`, ...(three ? [`The third is ${m(r)} × the first`] : []), 'Nothing points a new way, so it\'s a line']; }
    else if (want === 1) { const s = pick([1, -1]); w = u.map((x, i) => x + s * v[i]); why = ['The first two aren\'t multiples of each other, so they give a plane', ...(three ? [`The third is the first ${s > 0 ? 'plus' : 'minus'} the second, so it adds nothing`] : [])]; }
    else why = ['The first two aren\'t multiples of each other, so they give a plane', 'The third can\'t be built from them (the determinant isn\'t 0), so it points out of that plane', 'Three real directions: everything'];
    const vs = three ? [u, v, w] : [u, v];
    return { text: `What is the span of ${vs.slice(0, -1).map(vec).join(', ')} and ${vec(vs[vs.length - 1])}?`, options: ['A line', 'A plane', 'All of 3D space'], ans: want, kind: 'choice', vs, steps: why };
  });
  skill('span', 'sp_set', 'In the set?', () => {
    let a, b, c, x, y; do { a = nz(-4, 5); b = nz(-4, 5); c = pick([1, 1, -1, 2]); x = nz(-4, 5); y = nz(-5, 6); } while ((a * x + b * y) % c);
    const ans = 0 - (a * x + b * y) / c;
    return { text: `(${m(x)}, ${m(y)}, k) is in the subspace ${terms([[a, 'x'], [b, 'y'], [c, 'z']])} = 0. What is k?`, ans, kind: 'int', wrong: [-ans, 0 - x - y],
      steps: [`Put it in: ${br(a)} × ${br(x)} + ${br(b)} × ${br(y)} + ${br(c)} × k = 0`, `${m(a * x + b * y)} + ${br(c)} × k = 0`, `k = ${m(ans)}`], sim: () => { const f = z => a * x + b * y + c * z; return -f(0) / (f(1) - f(0)); } };
  });
  // [description, membership test, first check that fails (0 zero, 1 adding, 2 scaling, 3 none), why]
  const SETS = () => { const k = ri(2, 6), j = ri(2, 6); return [
    [`y = ${k}x`, (x, y) => y === k * x, 3, `It's the span of (1, ${k})`],
    [`${k}x + ${j}y = 0`, (x, y) => k * x + j * y === 0, 3, `A line through the origin, the span of (${j}, −${k})`],
    ['x = 0', x => x === 0, 3, 'It\'s the y-axis, the span of (0, 1)'],
    [`y = ${k}x + ${j}`, (x, y) => y === k * x + j, 0, `At x = 0, y is ${j}, so (0, 0) isn't in it`],
    [`x + ${k}y = ${j}`, (x, y) => x + k * y === j, 0, `(0, 0) gives 0, not ${j}`],
    [`x = ${k}`, x => x === k, 0, `Every member has x = ${k}, so (0, 0) isn't in it`],
    ['xy = 0', (x, y) => x * y === 0, 1, '(1, 0) + (0, 1) = (1, 1), and 1 × 1 isn\'t 0'],
    ['y = x²', (x, y) => y === x * x, 1, '(1, 1) + (1, 1) = (2, 2), but 2² is 4'],
    ['x² = y²', (x, y) => x * x === y * y, 1, '(1, 1) + (1, −1) = (2, 0), and 4 isn\'t 0'],
    [`x² + y² ≤ ${k}`, (x, y) => x * x + y * y <= k, 1, `(1, 0) is in. Keep adding (1, 0) and you leave the circle`],
    ['y ≥ 0', (x, y) => y >= 0, 2, '(0, 1) is in, but −1 × (0, 1) = (0, −1) is out'],
    [`y ≥ ${k}x`, (x, y) => y >= k * x, 2, '(0, 1) is in, but −1 × (0, 1) = (0, −1) is out'],
    ['x and y both whole numbers', (x, y) => Number.isInteger(x) && Number.isInteger(y), 2, '(1, 1) is in, but ½ × (1, 1) = (½, ½) is out'],
  ]; };
  const CHECKS = ['Zero is in it', 'Adding stays in', 'Scaling stays in', 'None, it\'s a subspace'];
  skill('span', 'sp_fail', 'Which check fails first?', () => {
    const want = ri(0, 3), [d, inn, ans, why] = pick(SETS().filter(s => s[2] === want));
    return { text: `All (x, y) with ${d}. Go through the checks in order. Which fails first?`, options: CHECKS.slice(), ans, kind: 'choice', inn, steps: ['Order: zero, then adding, then scaling', why] };
  });
  skill('span', 'sp_which', 'Spot the subspace', () => {
    const all = SETS(), yes = pick(all.filter(s => s[2] === 3)), no = g.U.shuffle(all.filter(s => s[2] !== 3)).slice(0, 3), o = g.U.shuffle([yes, ...no]);
    return { text: 'Which of these sets of (x, y) is a subspace?', options: o.map(s => s[0]), ans: o.indexOf(yes), kind: 'choice',
      steps: [`${yes[0]} passes all three. ${yes[3]}`, ...no.map(s => `${s[0]}: ${s[3]}`)] };
  });
  skill('span', 'sp_fin', 'Build the payoff', () => {
    const lo = ri(1, 4), g1 = ri(1, 3), g2 = ri(1, 3), sh = [lo + g1 + g2, lo + g1, lo], a = pick([-2, -1, 2, 3, 4]), b = nz(-4, 6), t = sh.map(x => a * x + b), A = Math.random() < .5, ans = A ? a : b;
    return { text: `A share pays ${vec(sh)} in three futures and a bond pays (1, 1, 1). A product pays ${vec(t)} = a shares + b bonds. What is ${A ? 'a' : 'b'}?`, ans, kind: 'int', wrong: [A ? b : a, -ans],
      steps: [`${sh[0]}a + b = ${m(t[0])} and ${sh[1]}a + b = ${m(t[1])}`, `Subtract: ${terms([[g2, 'a']])} = ${m(t[0] - t[1])}${g2 > 1 ? `, so a = ${m(a)}` : ''}`, `Then b = ${m(t[1])} − ${br(a * sh[1])} = ${m(b)}`, `Test the third: ${br(a)} × ${sh[2]} + ${br(b)} = ${m(t[2])}, right`],
      sim: () => { const s = (t[0] - t[2]) / (sh[0] - sh[2]); return A ? s : t[2] - s * sh[2]; } };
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
    rules: {
      'Slope at one point': { try: 'Shrink the gap. The slope between the two points goes 4, 3, 2.5, 2.1 and settles on 2. That\'s f\'(1).',
        ctl: [{ label: 'Gap between the points', opts: ['2', '1', '0.5', '0.1', 'touching'], val: 0 }],
        draw: ([i]) => { const gap = [2, 1, .5, .1, 0][i], s = 2 + gap, X = v => 20 + v / 3.2 * (W - 40), Y = v => H - 24 - v / 10.24 * (H - 40), f = v => v * v, b = 1 + gap, x0 = .5, x1 = Math.min(3.2, b + .7), dot1 = (v, c) => `<circle cx="${X(v).toFixed(1)}" cy="${Y(f(v)).toFixed(1)}" r="6" fill="${c}"/>`;
          return [svg(ln(20, H - 24, W - 20, H - 24, 'var(--line)', 1) + curve(f, 0, 3.2, X, Y, 'var(--acc)') + ln(X(x0), Y(1 + s * (x0 - 1)), X(x1), Y(1 + s * (x1 - 1)), 'var(--hot)') + (gap ? dot1(b, 'var(--acc)') : '') + dot1(1, 'var(--hot)') + txt(X(1), H - 6, 'x = 1', 'middle'), 'The curve x squared with a line through two of its points'),
            `slope ${g.U.dec(s, 1)}`, gap ? `From (1, 1) to (${b}, ${g.U.dec(b * b, 2)}): up ${g.U.dec(b * b - 1, 2)}, along ${gap}.` : 'The points have met, and the line is the tangent. The rule agrees: 2x = 2 × 1 = 2.']; } },
    },
    span: {
      'Two arrows sweep a plane': { try: 'With v = (1, 2), move b: the line sweeps across the whole page. Now pick v = (4, 2) and move b again. It never leaves.',
        ctl: [{ label: 'v', opts: ['(1, 2)', '(−1, 1)', '(4, 2)', '(−2, −1)'], val: 0 }, { label: 'b, lots of v', min: -3, max: 3, val: 1, unit: '' }],
        draw: ([i, b]) => { const v = [[1, 2], [-1, 1], [4, 2], [-2, -1]][i], dep = i > 1, s = 15, ox = W / 2, oy = H / 2, X = x => ox + s * x, Y = y => oy - s * y, c = b * (v[1] - v[0] / 2); // line y = x/2 + c
          const xs = [-11.3, 11.3, 2 * (6.3 - c), 2 * (-6.3 - c)].filter(x => Math.abs(x) <= 11.31 && Math.abs(x / 2 + c) <= 6.31).sort((p, q) => p - q), x0 = xs[0], x1 = xs[xs.length - 1];
          return [svg(ln(0, oy, W, oy, 'var(--line)', 1) + ln(ox, 0, ox, H, 'var(--line)', 1) + ln(X(x0), Y(x0 / 2 + c), X(x1), Y(x1 / 2 + c), 'var(--mut)', 2) + ln(ox, oy, X(v[0]), Y(v[1]), 'var(--hot)', 4) + ln(ox, oy, X(2), Y(1), 'var(--acc)', 4) + `<circle cx="${ox}" cy="${oy}" r="4" fill="var(--txt)"/>` + txt(X(2) + 5, Y(1) + 14, 'u', 'start', 'var(--acc)') + txt(X(v[0]) + (v[0] < 0 ? -6 : 6), Y(v[1]) - 5, 'v', v[0] < 0 ? 'end' : 'start', 'var(--hot)'), 'Two arrows from the origin and the line of points they reach'),
            dep ? 'A line' : 'The whole plane', dep ? 'v is a multiple of u, so adding it only slides you along the same line.' : `With b = ${m(b)} you reach every point on this line. Let b be any number and the lines cover the page.`]; } },
    },
  });
  g.UNI = UNI;
})(typeof window !== 'undefined' ? window : globalThis);
