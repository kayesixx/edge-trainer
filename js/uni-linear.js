'use strict';
// Uni maths, Linear module: vectors, span and subspaces, basis and dimension, rank and null space, linear maps. Loads after uni.js and adds to its list.
(function (g) {
  const { F, ri, pick } = g.U, L = g.LESSONS, { skill, Q, MC, nz, m, br, vec, dot, terms, mul, grid, W, H, svg, txt, ln } = g.UNIKIT;

  g.UNI.push(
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
    { id: 'basis', mod: 'Linear', name: 'Basis and Dimension', tag: 'Enough directions, none wasted',
      lesson: `
<ul>
<li><b>Dependent:</b> at least one vector can be built from the others, so it's wasted.</li>
<li><b>Zero test:</b> solve au + bv + cw = 0. Only a = b = c = 0 works: independent. A letter left free: dependent.</li>
<li><b>Dependent on sight:</b> zero is in the list, one is a multiple of another, or there are more vectors than entries.</li>
<li><b>Basis:</b> reaches the whole space <b>and</b> is independent.</li>
<li><b>Dimension:</b> how many vectors are in a basis. Line 1, plane 2, 3D space 3.</li>
<li><b>Dimension of a span:</b> count the vectors that are left once the wasted ones go.</li>
<li><b>Dimension from equations:</b> letters − equations that really say something new.</li>
<li><b>Finding a basis:</b> write a member using only the free letters, then pull each letter out.</li>
</ul>` },
    { id: 'rank', mod: 'Linear', name: 'Rank and Null Space', tag: 'What a matrix keeps, and what it loses',
      lesson: `
<ul>
<li><b>Ax</b> mixes the columns of A, using the entries of x as the amounts.</li>
<li><b>Rank:</b> how many independent columns. Never more than the rows or the columns.</li>
<li><b>Finding it:</b> take multiples of rows off other rows until you have a staircase, then count the pivots.</li>
<li><b>Pivot:</b> the first number that isn't 0 in a row of the staircase.</li>
<li><b>Null space:</b> every x with Ax = 0. Its dimension is called the nullity.</li>
<li><b>Finding it:</b> staircase, name the free letters, solve from the bottom up, pull the letters out.</li>
<li><b>Rank + nullity = number of columns.</b> Check every answer with it.</li>
<li><b>Column space:</b> every Ax you can get. Basis = the pivot columns of the <b>original</b> A.</li>
</ul>` },
    { id: 'lmap', mod: 'Linear', name: 'Linear Maps', tag: 'What a matrix does to a vector',
      lesson: `
<ul>
<li><b>Map T:</b> a rule that turns one vector into another.</li>
<li><b>Linear:</b> T(u + v) = T(u) + T(v) and T(cu) = cT(u), always.</li>
<li><b>On sight:</b> every entry is numbers × letters, added up. No lone numbers, powers, products or |x|.</li>
<li><b>Quick kill:</b> T(0) isn't 0, so it's not linear. Passing that test proves nothing.</li>
<li><b>Matrix of T:</b> send (1, 0) and (0, 1) through. The results are the <b>columns</b>.</li>
<li><b>Know it on a basis, know it everywhere:</b> T(au + bv) = aT(u) + bT(v).</li>
<li><b>T first, then S:</b> the matrix is ST. The first one sits on the right.</li>
<li><b>Kernel:</b> what gets sent to 0. <b>Image:</b> everything that comes out. Their dimensions add up to the number of inputs.</li>
</ul>` },
  );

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

  // ================================================================ Linear: independence, basis, dimension
  L.basis = [
    { t: 'Is one of three wasted?', h: `
<p>With two vectors you just check whether one is a multiple of the other. With three, it can be sneakier.</p>
<pre>u = (1, 0, 1)
v = (0, 1, 1)
w = (1, 1, 2)</pre>
<p>None of these is a multiple of another. But look: u + v = (1, 1, 2). That's w.</p>
<p>So w is <b>wasted</b>. Anything you build with all three, you could build with just u and v. The three are <b>dependent</b>.</p>
<p>If none of them can be built from the others, they're <b>independent</b>. Every one of them earns its place.</p>`,
      q: Q('u = (1, 2, 0), v = (0, 1, 1) and w = (1, 3, k). w = u + v. What is k?', 1, 'int', 'Add the third entries: 0 + 1 = 1.') },
    { t: 'The zero test', h: `
<p>You don't want to check each vector against the others one by one. One equation does all of them at once:</p>
<pre>au + bv + cw = 0</pre>
<p>a = b = c = 0 always works. The question is whether <b>anything else</b> does.</p>
<p>In the last example u + v − w = 0. That's a = 1, b = 1, c = −1. Move w across and you get w = u + v, so one is wasted.</p>
<pre>only all zeros works → independent
something else works → dependent</pre>
<p>Try (1, 2) and (3, 1):</p>
<pre>1st:  a + 3b = 0,  so a = −3b
2nd:  2a + b = 0
      −6b + b = 0, so b = 0, a = 0</pre>
<p>Only zeros, so they're independent.</p>`,
      q: Q('2u + 3v − w = 0, with u = (1, 0, 2) and v = (0, 1, 1). What is the third entry of w?', 7, 'int', 'w = 2u + 3v. Third entry: 2 × 2 + 3 × 1 = 7.') },
    { t: 'A letter left free', h: `
<p>Are u = (1, 1, 2), v = (0, 1, 1) and w = (2, 5, 7) independent?</p>
<pre>1st:  a + 2c = 0,      so a = −2c
2nd:  a + b + 5c = 0,  so b = −3c
3rd:  2a + b + 7c
      = −4c − 3c + 7c = 0</pre>
<p>The third line says 0 = 0. It's true <b>whatever c is</b>, so c is free. Pick c = 1: a = −2, b = −3.</p>
<p>That isn't all zeros, so they're <b>dependent</b>. It even tells you the recipe: w = 2u + 3v.</p>
<p>So watch the last line. "0 = 0" leaves a letter free. "c = 0" forces everything to zero.</p>`,
      q: MC('Change w to (2, 5, 8). Now the third line says c = 0. What are the three vectors?', ['Independent', 'Dependent', 'Can\'t tell'], 0, 'c = 0 makes a = 0 and b = 0 too. Only zeros work, so they\'re independent.') },
    { t: 'Spot it without solving', h: `
<p>Three cases are dependent on sight:</p>
<pre>1. zero is in the list
   (1, 2), (0, 0)
2. one is a multiple of another
   (1, 2, 1), (3, 6, 3)
3. more vectors than entries
   (1, 2), (3, 5), (4, 1)</pre>
<p>Why case 3? Two independent vectors already reach the whole page, so a third has nowhere new to go.</p>
<p><b>The trap:</b> if none of these happens, you <b>don't</b> know they're independent. (1, 0, 1), (0, 1, 1), (1, 1, 2) passes all three and is still dependent. Do the zero test.</p>`,
      q: MC('Which set must be dependent, with no working?', ['(1, 2), (2, 1)', '(1, 0, 4), (2, 1, 0)', '(1, 3), (2, 5), (7, 1)', '(5, 1, 2)'], 2, 'Three vectors with two entries each: more vectors than entries. The others are pairs that aren\'t multiples, and one vector that isn\'t zero.') },
    { t: 'Enough, and none wasted', h: `
<p>A <b>basis</b> of a space is a set of vectors that does two jobs:</p>
<pre>1. reaches the whole space
2. independent, so none wasted</pre>
<p>For the flat page:</p>
<pre>(2, 1)               too few
(2, 1), (4, 2)       still a line
(2, 1), (−1, 1)      basis ✓
(2, 1), (−1, 1), (1, 2)
                     one too many</pre>
<p>There isn't just one right answer. (1, 0), (0, 1) is a basis too, and so are endless others. Step through them in the picture.</p>`,
      q: MC('Which is a basis of the flat page?', ['(1, 3)', '(1, 3), (2, 6)', '(1, 3), (2, 5)', '(1, 0), (0, 1), (1, 1)'], 2, '1 × 5 − 3 × 2 = −1, not 0, so they\'re independent, and two directions reach the whole page. The others: too few, same line, one too many.') },
    { t: 'Dimension', h: `
<p>Every basis of a space has the <b>same number of vectors</b>. That number is the <b>dimension</b>.</p>
<pre>line through the origin    1
plane through the origin   2
all of 3D space            3
just the zero vector       0</pre>
<p>So for a span: throw out the wasted vectors and count what's left.</p>
<pre>(1, 0, 1), (0, 1, 1), (1, 1, 2)
third = first + second, so out
two left → dimension 2</pre>
<p><b>The trap:</b> dimension counts <b>directions</b>, not entries. These vectors have three entries each, but they only span a plane.</p>`,
      q: Q('What is the dimension of the span of (1, 2, 3) and (2, 4, 6)?', 1, 'int', 'The second is 2 × the first, so only one is left. It\'s a line: dimension 1.') },
    { t: 'Finding a basis', h: `
<p>Find a basis for all (x, y, z) with x + 2y − z = 0.</p>
<p><b>Use the equation to get rid of a letter.</b> z = x + 2y. Now x and y are free, and z just follows.</p>
<p><b>Write a member, then pull each letter out:</b></p>
<pre>(x, y, x + 2y)
  = x(1, 0, 1) + y(0, 1, 2)</pre>
<p>So a basis is (1, 0, 1), (0, 1, 2), and the dimension is 2.</p>
<p>Check by putting them back in: 1 + 0 − 1 = 0 and 0 + 2 − 2 = 0.</p>
<p>They're always independent when you do it this way, because each has a 1 where the other has a 0.</p>`,
      q: Q('All (x, y, z) with 3x + y − z = 0 is x(1, 0, k) + y(0, 1, 1). What is k?', 3, 'int', 'z = 3x + y, so (x, y, 3x + y) = x(1, 0, 3) + y(0, 1, 1).') },
    { t: 'Just count the letters', h: `
<p>If they only want the dimension, there's a shortcut. Every equation that says something new uses up one free letter.</p>
<pre>dimension
 = letters − useful equations</pre>
<pre>(x, y, z), x + y + z = 0
  3 − 1 = 2

(x, y, z, w), x = 2y and w = 3z
  4 − 2 = 2</pre>
<p><b>The trap:</b> an equation that repeats another one doesn't count.</p>
<pre>x + y − z = 0
2x + 2y − 2z = 0    same again
  3 − 1 = 2, not 1</pre>
<p>This works when the right-hand sides are 0. Otherwise zero isn't in the set, so it isn't a subspace at all.</p>`,
      q: Q('All (x, y, z, w) with x + y = 0 and z − w = 0. What is the dimension?', 2, 'int', '4 letters, and 2 equations that say different things: 4 − 2 = 2.') },
  ];
  const det2 = (u, v) => u[0] * v[1] - u[1] * v[0];
  const det3 = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  const mix = (p, u, q, v) => u.map((x, i) => p * x + q * v[i]);
  const rnd = n => { let u; do u = Array.from({ length: n }, () => ri(-3, 4)); while (u.every(x => !x)); return u; };
  const indep3 = () => { let u, v, w; do { u = rnd(3); v = rnd(3); w = rnd(3); } while (!det3(u, v, w)); return [u, v, w]; };
  const list = vs => vs.length < 2 ? vec(vs[0]) : vs.slice(0, -1).map(vec).join(', ') + ' and ' + vec(vs[vs.length - 1]);
  const same = (a, b) => a.every((x, i) => x === b[i]);
  const distinct = vs => vs.every((a, i) => vs.every((b, j) => i === j || !same(a, b)));
  const pm = s => s > 0 ? '+' : '−';

  skill('basis', 'ba_dep', 'Independent or not', () => {
    const kind = pick(['ind3', 'ind3', 'ind2', 'many', 'zero', 'mult', 'sum', 'sum']); let vs, why;
    do {
      const [u, v, w] = indep3(), s = pick([-2, 2, 3]), r = pick([1, -1]);
      if (kind === 'ind3') { vs = [u, v, w]; why = ['No quick giveaway, so do the zero test', 'au + bv + cw = 0 only works with a = b = c = 0', 'Independent']; }
      else if (kind === 'ind2') { vs = [u, v]; why = ['Two vectors: is one a multiple of the other?', 'No single number turns the first into the second', 'Independent']; }
      else if (kind === 'many') { vs = [0, 0, 0].map(() => rnd(2)); why = ['Three vectors, but only two entries each', 'More vectors than entries is always dependent']; }
      else if (kind === 'zero') { vs = g.U.shuffle([u, v, [0, 0, 0]]); why = ['Zero is in the list', '1 × zero + 0 × the rest = 0, so not everything has to be 0: dependent']; }
      else if (kind === 'mult') { const t = u.map(x => s * x); vs = g.U.shuffle([u, v, t]); why = [`${vec(t)} is ${m(s)} × ${vec(u)}`, 'So one is wasted: dependent']; }
      else { const t = mix(s, u, r, v); vs = g.U.shuffle([u, v, t]); why = [`${vec(t)} = ${m(s)}${vec(u)} ${pm(r)} ${vec(v)}`, 'So one is wasted: dependent']; }
    } while (!distinct(vs));
    return { text: `Are ${list(vs)} independent?`, options: ['Yes, independent', 'No, dependent'], ans: kind.startsWith('ind') ? 0 : 1, kind: 'choice', vs, steps: why };
  });
  skill('basis', 'ba_zero', 'The zero test', () => {
    let u, v; do { u = rnd(2); v = rnd(2); } while (!det2(u, v));
    const p = nz(-4, 4), q = nz(-4, 4), w = mix(p, u, q, v), A = Math.random() < .5, ans = 0 - (A ? p : q);
    return { text: `u = ${vec(u)}, v = ${vec(v)}, w = ${vec(w)}. au + bv + w = 0. What is ${A ? 'a' : 'b'}?`, ans, kind: 'int', wrong: [-ans, 0 - (A ? q : p)],
      steps: [`First entries: ${terms([[u[0], 'a'], [v[0], 'b'], [w[0], '']])} = 0`, `Second entries: ${terms([[u[1], 'a'], [v[1], 'b'], [w[1], '']])} = 0`, `Solve the pair: a = ${m(-p)}, b = ${m(-q)}`, `So w = ${terms([[p, 'u'], [q, 'v']])}. The signs flip when you move w across`],
      sim: () => A ? -det2(w, v) / det2(u, v) : -det2(u, w) / det2(u, v) };
  });
  skill('basis', 'ba_k', 'The one bad k', () => {
    const s = pick([0, 1, 2, -1]), u = [1, s, nz(-3, 4)], v = [0, 1, nz(-3, 4)], a = nz(-4, 4), b = nz(-4, 4), t = mix(a, u, b, v), ans = t[2];
    return { text: `${vec(u)}, ${vec(v)} and (${m(t[0])}, ${m(t[1])}, k) are a basis of 3D space for every k except one. Which one?`, ans, kind: 'int', wrong: [a * u[2] - b * v[2], -ans],
      steps: ['Three vectors fail to be a basis of 3D when they\'re dependent, so build the third from the first two', `First entries: ${m(a)} of the first. Second entries: then ${m(b)} of the second`, `k = ${br(a)} × ${br(u[2])} + ${br(b)} × ${br(v[2])} = ${m(ans)}. Any other k points out of their plane`],
      sim: () => { const d = k => det3(u, v, [t[0], t[1], k]); return -d(0) / (d(1) - d(0)); } };
  });
  skill('basis', 'ba_pick', 'Spot the basis', () => {
    const pair = () => { let u, v; do { u = rnd(2); v = rnd(2); } while (!det2(u, v)); return [u, v]; };
    const line = () => { const u = rnd(2), s = pick([-3, -2, -1, 2, 3]); return [u, u.map(x => s * x)]; };
    const good = pair(), one = [rnd(2)], tri = pair(), all = [...tri, mix(1, tri[0], 1, tri[1])], l1 = line(); let l2; do l2 = line(); while (same(l1[0], l2[0]));
    const o = g.U.shuffle([good, l1, l2, Math.random() < .5 ? one : all]), str = s => s.map(vec).join(', ');
    const no = s => s.length === 1 ? 'one vector only reaches a line' : s.length === 3 ? 'reaches everything, but three vectors in 2D means one is wasted' : 'multiples of each other, so still a line';
    return { text: 'Which of these is a basis of the flat page (2D)?', options: o.map(str), ans: o.indexOf(good), kind: 'choice', sets: o,
      steps: ['You need exactly two vectors that aren\'t multiples of each other', `${str(good)}: ad − bc = ${m(det2(...good))}, not 0, so it's a basis`, ...o.filter(s => s !== good).map(s => `${str(s)}: ${no(s)}`)] };
  });
  skill('basis', 'ba_dim', 'Dimension of a span', () => {
    const want = pick([1, 2, 2, 3]), n = want === 1 ? ri(2, 3) : want === 2 ? ri(2, 4) : ri(3, 4); let vs, why;
    do {
      const [u, v, w] = indep3(), a = pick([-2, 2, 3]), b = pick([-1, -3]), r = pick([1, -1]);
      const x1 = u.map(x => a * x), x2 = u.map(x => b * x), y1 = mix(1, u, r, v), y2 = mix(a, u, r, v);
      const say = { x1: `${vec(x1)} = ${m(a)} × ${vec(u)}, so it's wasted`, x2: `${vec(x2)} = ${m(b)} × ${vec(u)}, so it's wasted`, y1: `${vec(y1)} = ${vec(u)} ${pm(r)} ${vec(v)}, so it's wasted`, y2: `${vec(y2)} = ${m(a)}${vec(u)} ${pm(r)} ${vec(v)}, so it's wasted` };
      const extra = want === 1 ? [[x1, say.x1], [x2, say.x2]] : [[y1, say.y1], [y2, say.y2]], more = extra.slice(0, n - want);
      vs = g.U.shuffle([u, v, w].slice(0, want).concat(more.map(e => e[0]))); why = [...more.map(e => e[1]), `${want} left, and none of ${want === 1 ? 'it' : 'them'} is wasted: dimension ${want}`];
      if (want === 1) why[why.length - 1] = 'Only one direction left: a line, dimension 1';
    } while (!distinct(vs));
    return { text: `What is the dimension of the span of ${list(vs)}?`, ans: want, kind: 'int', wrong: [n, 3, want + 1], vs, steps: why };
  });
  skill('basis', 'ba_free', 'Count the free letters', () => {
    const n = ri(3, 4), names = ['x', 'y', 'z', 'w'].slice(0, n), E = ri(1, 2), again = E === 2 && Math.random() < .4, eq = r => terms(r.map((c, i) => [c, names[i]])) + ' = 0';
    const row = () => { let r; do r = names.map(() => ri(-2, 3)); while (r.filter(x => x).length < 2); return r; };
    const r1 = row(); let r2;
    if (again) { const s = pick([-1, 2, 3]); r2 = r1.map(x => s * x); }
    else do r2 = row(); while (r1.every((x, i) => r1.every((y, j) => x * r2[j] === y * r2[i])));
    const rows = E === 2 ? [r1, r2] : [r1], real = again ? 1 : E, ans = n - real;
    return { text: `What is the dimension of all (${names.join(', ')}) with ${rows.map(eq).join(' and ')}?`, ans, kind: 'int', wrong: [again ? n - 2 : real, n], rows,
      steps: [`${n} letters`, again ? 'The second equation is a multiple of the first, so it says nothing new: 1 useful equation' : E === 2 ? 'Neither equation is a multiple of the other: 2 useful equations' : '1 equation', `${n} − ${real} = ${ans}`] };
  });
  skill('basis', 'ba_find', 'Find the basis vector', () => {
    let p, q; do { p = nz(-5, 5); q = nz(-5, 5); } while (p === q); // the vector shown mustn't give k away
    const r = pick([-1, -1, 1]), X = Math.random() < .5, kx = 0 - p * r, ky = 0 - q * r, ans = X ? kx : ky; // z = −(px + qy) ÷ r, with r = ±1
    return { text: `All (x, y, z) with ${terms([[p, 'x'], [q, 'y'], [r, 'z']])} = 0 is x(1, 0, ${X ? 'k' : m(kx)}) + y(0, 1, ${X ? m(ky) : 'k'}). What is k?`, ans, kind: 'int', wrong: [-ans, X ? ky : kx],
      steps: [`Get z on its own: z = ${terms([[kx, 'x'], [ky, 'y']])}`, `A member is (x, y, ${terms([[kx, 'x'], [ky, 'y']])})`, `Pull out x: (1, 0, ${m(kx)}). Pull out y: (0, 1, ${m(ky)})`, `So k = ${m(ans)}`],
      sim: () => { const x = X ? 1 : 0, y = X ? 0 : 1, f = z => p * x + q * y + r * z; return -f(0) / (f(1) - f(0)); } };
  });

  // ================================================================ Linear: rank and null space
  L.rank = [
    { t: 'A matrix mixes its columns', h: `
<p>You know row times column. Here's the same sum seen another way.</p>
<pre>| 1  2 | | 5 |
| 3  4 | | 1 |

= 5 × (1, 3) + 1 × (2, 4)
= (5, 15) + (2, 4)
= (7, 19)</pre>
<p>So Ax takes the <b>columns</b> of A and mixes them. The entries of x say how much of each.</p>
<p>That turns every question about a matrix into a question about its columns: what can they reach, and is one of them wasted?</p>`,
      q: Q('Same matrix, but x = (3, 1). What is the second entry of Ax?', 13, 'int', '3 × (1, 3) + 1 × (2, 4) = (5, 13). The second entry is 13.') },
    { t: 'Rank', h: `
<p>The <b>rank</b> of a matrix is how many of its columns are independent. In other words, how many real directions it has.</p>
<pre>| 1  2 |   column 2 = 2 × column 1
| 3  6 |   rank 1

| 1  2 |   neither is a multiple
| 3  5 |   rank 2</pre>
<p>If you count independent <b>rows</b> instead, you always get the same number. So the rank can't be bigger than the number of rows <b>or</b> the number of columns.</p>
<p>A 2 × 5 matrix has rank 2 at most, even with five columns.</p>`,
      q: Q('What is the rank of A?', 1, 'int', 'Column 2 is 3 × column 1, and column 3 is 4 × column 1. One real direction: rank 1.', { pre: grid('A', [[1, 3, 4], [2, 6, 8]]) }) },
    { t: 'Tidy it into a staircase', h: `
<p>With bigger matrices you can't just see it. So tidy up. You may take a multiple of one row off another, swap two rows, or multiply a row by a number that isn't 0. None of these changes the rank.</p>
<pre>| 1  2  1 |
| 2  5  4 |
| 1  3  3 |</pre>
<p><b>Clear column 1</b> below the top. Row 2 − 2 × row 1, and row 3 − row 1:</p>
<pre>| 1  2  1 |
| 0  1  2 |
| 0  1  2 |</pre>
<p><b>Then column 2.</b> Row 3 − row 2:</p>
<pre>| 1  2  1 |
| 0  1  2 |
| 0  0  0 |</pre>
<p>It's a staircase now: each row starts further right than the one above. The third row vanished because it was already made of the other two.</p>`,
      q: Q('Row 2 becomes row 2 − 2 × row 1. What is its last entry?', 5, 'int', '9 − 2 × 2 = 5. The new row is (0  1  5).', { pre: grid('A', [[1, 3, 2], [2, 7, 9]]) }) },
    { t: 'Count the pivots', h: `
<p>In a staircase, the first number in each row that isn't 0 is a <b>pivot</b>.</p>
<pre>| 1  2  0  3 |   pivot in column 1
| 0  0  1  4 |   pivot in column 3
| 0  0  0  0 |   none</pre>
<p><b>Rank = number of pivots.</b> Here it's 2.</p>
<p>Steps can skip a column, and that's fine. Column 2 has no pivot because it's just 2 × column 1.</p>
<p><b>The trap</b> is counting rows before you've finished tidying. The matrix on the last page had three full-looking rows and rank 2.</p>`,
      q: Q('What is the rank?', 2, 'int', 'Pivots: the 2 in row 1 and the 3 in row 2. The last row has none. Rank 2.', { pre: grid('A', [[2, 1, 5], [0, 0, 3], [0, 0, 0]]) }) },
    { t: 'What gets sent to zero', h: `
<p>Which x give Ax = 0? In mixing words: which amounts of the columns <b>cancel out</b>?</p>
<pre>| 1  2 |   x = (2, −1):
| 3  6 |   2(1, 3) − 1(2, 6)
           = (0, 0)  ✓</pre>
<p>All the x that do this make up the <b>null space</b>. (0, 0) is always in there. The question is whether anything else is.</p>
<p>If the columns are independent, nothing else is. If one is wasted, there's a whole line of them, or more. It's always a subspace.</p>
<p>In finance, let the columns be payoffs and x your holdings. The null space is every portfolio that pays <b>nothing, whatever happens</b>. So it should cost nothing too.</p>`,
      q: Q('(k, 1) is in the null space of A. What is k?', -4, 'int', 'k × (1, 2) + 1 × (4, 8) = (0, 0). First entries: k + 4 = 0, so k = −4.', { pre: grid('A', [[1, 4], [2, 8]]) }) },
    { t: 'Finding the null space', h: `
<p>Tidying doesn't change which x give 0, so work from the staircase. This is the one from page 3:</p>
<pre>| 1  2  1 |   x + 2y + z = 0
| 0  1  2 |       y + 2z = 0
| 0  0  0 |</pre>
<p><b>Free letters:</b> columns 1 and 2 have pivots. Column 3 doesn't, so z is free.</p>
<p><b>Solve from the bottom up:</b></p>
<pre>y = −2z
x = −2y − z = 4z − z = 3z</pre>
<p><b>Pull the letter out:</b> (3z, −2z, z) = z(3, −2, 1).</p>
<p>So the null space is the line through (3, −2, 1). Check it in the <b>original</b> second row: 2 × 3 + 5 × (−2) + 4 × 1 = 0 ✓</p>`,
      q: Q('x + 2y + z = 0 and y + 3z = 0. The null space is every multiple of (k, −3, 1). What is k?', 5, 'int', 'z = 1 gives y = −3. Then x = −2 × (−3) − 1 = 5.') },
    { t: 'They always add up', h: `
<p>Every column either has a pivot or gives you a free letter. There's no third option. So:</p>
<pre>pivots + free letters = columns
rank   + nullity      = columns</pre>
<p><b>Nullity</b> is just the dimension of the null space.</p>
<pre>3 × 3, rank 2   → nullity 1
4 × 6, rank 3   → nullity 3
3 × 5, rank ≤ 3 → nullity ≥ 2</pre>
<p>That last line is worth knowing. If a matrix is wider than it is tall, something other than 0 <b>always</b> gets sent to 0.</p>
<p><b>The trap:</b> use the number of <b>columns</b>, not rows. x has one entry for each column.</p>`,
      q: Q('A is 4 × 7 and its rank is 4. What is the dimension of its null space?', 3, 'int', '7 columns − rank 4 = 3.') },
    { t: 'Which columns to keep', h: `
<p>The <b>column space</b> is everything Ax can be: the span of the columns. Its dimension is the rank. To get a basis, throw out the wasted columns.</p>
<pre>A = | 1  2  1 |     | 1  2  1 |
    | 2  5  4 |  →  | 0  1  2 |
    | 1  3  3 |     | 0  0  0 |</pre>
<p>Pivots are in columns 1 and 2, so keep columns 1 and 2 <b>of the original A</b>:</p>
<pre>(1, 2, 1) and (2, 5, 3)</pre>
<p><b>The trap</b> is copying them from the staircase. (1, 0, 0) and (2, 1, 0) both end in 0, so they could never build (1, 2, 1). The staircase tells you <b>which</b> columns, and A tells you <b>what they are</b>.</p>
<p>This also answers "does Ax = b have a solution?" Yes, exactly when b is in the column space.</p>`,
      q: MC('A has columns (1, 1, 2), (3, 3, 6), (2, 4, 5). Its staircase has pivots in columns 1 and 3. Which is a basis for the column space?', ['(1, 1, 2), (3, 3, 6)', '(1, 1, 2), (2, 4, 5)', '(1, 0, 0), (2, 2, 0)', '(1, 1, 2) on its own'], 1, 'Columns 1 and 3 of the original. (3, 3, 6) is 3 × the first, so it was the wasted one.') },
  ];
  // A staircase with 1s as pivots, and the matrix A it came from. l = [row 2 has l0 × row 1, row 3 has l1 × row 1 + l2 × row 2].
  const stairs = (cols, piv) => [0, 1, 2].map(i => Array.from({ length: cols }, (_, j) => i >= piv.length || j < piv[i] ? 0 : j === piv[i] ? 1 : ri(-3, 4)));
  const unstair = (S, l) => [S[0], mix(l[0], S[0], 1, S[1]), mix(1, mix(l[1], S[0], l[2], S[1]), 1, S[2])];
  const less = (row, k, from) => `Row ${row} ${k > 0 ? '−' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k) + ' × '}${from}`, rows = r => `(${r.map(m).join('  ')})`, cols = (M, js) => js.map(j => M.map(r => r[j]));
  const lows = () => [nz(-3, 3), nz(-3, 3), nz(-2, 2)];
  // Rank by elimination on decimals: a second way for the tests, separate from how the questions are built.
  const rankOf = M => { M = M.map(r => r.slice()); let k = 0; for (let c = 0; c < M[0].length && k < M.length; c++) { const p = M.findIndex((r, i) => i >= k && Math.abs(r[c]) > 1e-9); if (p < 0) continue; [M[k], M[p]] = [M[p], M[k]]; for (let i = k + 1; i < M.length; i++) { const t = M[i][c] / M[k][c]; M[i] = M[i].map((v, j) => v - t * M[k][j]); } k++; } return k; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  skill('rank', 'rk_mix', 'Mix the columns', () => {
    const n = ri(2, 3), A = [0, 0].map(() => Array.from({ length: n }, () => ri(-4, 5))), x = Array.from({ length: n }, () => nz(-3, 4)), i = ri(0, 1), out = A.map(r => dot(r, x)), cs = cols(A, x.map((_, j) => j));
    return { text: `x = ${vec(x)}. What is the ${i ? 'second' : 'first'} entry of Ax?`, pre: grid('A', A), ans: out[i], kind: 'int', wrong: [out[1 - i], cs[0][i] + x[0]],
      steps: ['Mix the columns, with x as the amounts', x.map((k, j) => `${br(k)} × ${vec(cs[j])}`).join(' + '), `= ${x.map((k, j) => vec(cs[j].map(v => k * v))).join(' + ')} = ${vec(out)}`], sim: () => mul(A, x.map(v => [v]))[i][0] };
  });
  skill('rank', 'rk_step', 'One tidying step', () => {
    const a = pick([1, 1, 1, 2]), k = nz(-3, 4), top = [a, nz(-4, 5), nz(-4, 5)], low = [a * k, nz(-4, 9), nz(-4, 9)], j = ri(1, 2), ans = low[j] - k * top[j], now = low.map((v, i) => v - k * top[i]);
    return { text: `You use row 1 to clear the first entry of row 2. What does the ${j === 1 ? 'middle' : 'last'} entry of row 2 become?`, pre: grid('A', [top, low]), ans, kind: 'int', wrong: [low[j] + k * top[j], low[j] - top[j]],
      steps: [`${m(low[0])} is ${m(k)} × ${a}, so do ${less(2, k, 'row 1').replace('Row', 'row')}`, `${m(low[j])} − ${br(k)} × ${br(top[j])} = ${m(ans)}`, `The new row 2 is ${rows(now)}`], sim: () => low[j] - low[0] / top[0] * top[j] };
  });
  skill('rank', 'rk_rank', 'Find the rank', () => {
    const want = pick([1, 2, 2, 2, 3]), c = ri(3, 4), piv = want === 1 ? [0] : want === 2 ? pick([[0, 1], [0, 1], [0, 2]]) : [0, 1, 2]; let l; do l = lows(); while (want === 1 && l[0] === l[1]);
    const S = stairs(c, piv), A = unstair(S, l), mid = mix(l[2], S[1], 1, S[2]);
    return { text: 'What is the rank of A?', pre: grid('A', A), ans: want, kind: 'int', wrong: [3, 2, 1, 4].filter(x => x !== want), A,
      steps: [`${less(2, l[0], 'row 1')} = ${rows(S[1])}`, `${less(3, l[1], 'row 1')} = ${rows(mid)}`, ...(want > 1 ? [`${less(3, l[2], 'the new row 2')} = ${rows(S[2])}`] : []), `${want} row${want > 1 ? 's' : ''} left with a pivot: rank ${want}`], sim: () => rankOf(A) };
  });
  skill('rank', 'rk_null', 'Find the null space', () => {
    const skip = Math.random() < .3, S = stairs(3, skip ? [0, 2] : [0, 1]); let l = lows(); if (skip) while (!S[0][1]) S[0][1] = nz(-4, 4);
    const three = Math.random() < .5, A = unstair(S, l).slice(0, three ? 3 : 2), [p, q] = [S[0][1], S[0][2]], r = S[1][2], ans = skip ? 0 - p : p * r - q, v = skip ? '(k, 1, 0)' : `(k, ${m(0 - r)}, 1)`;
    return { text: `The null space of A is every multiple of ${v}. What is k?`, pre: grid('A', A), ans, kind: 'int', wrong: [-ans, skip ? q : 0 - p * r - q, ans + 1],
      steps: [`${less(2, l[0], 'row 1')} = ${rows(S[1])}`, ...(three ? ['Row 3 clears to all zeros'] : []), skip ? 'Row 2 says z = 0. Column 2 has no pivot, so y is free' : `Row 2 says ${terms([[1, 'y'], [r, 'z']])} = 0. z is free, so take z = 1: y = ${m(0 - r)}`,
        `Row 1 says ${terms([[1, 'x'], [p, 'y'], [q, 'z']])} = 0`, skip ? `With y = 1 and z = 0, x = ${m(ans)}` : `So x = ${m(ans)}`],
      sim: () => { const n = cross(A[0], A[1]); return n[0] / n[skip ? 1 : 2]; } }; // perpendicular to both rows
  });
  skill('rank', 'rk_in', 'Is it sent to zero?', () => {
    let A, o, good; const zero = v => A.every(r => !dot(r, v));
    do { A = unstair(stairs(3, [0, 1]), lows()).slice(0, 2); const t = pick([1, 1, -1, 2]), n = cross(A[0], A[1]), d = n[2]; good = n.map(x => t * x / d);
      o = [good, good.map((x, i) => i === 1 ? 0 - x : x), good.map((x, i) => i ? x : 0 - x), good.map((x, i) => i === 2 ? x + pick([-1, 1]) : x)]; } while (!distinct(o) || o.slice(1).some(zero) || good.some(x => Math.abs(x) > 15));
    const s = g.U.shuffle(o);
    return { text: 'Which of these is in the null space of A?', pre: grid('A', A), options: s.map(vec), ans: s.indexOf(good), kind: 'choice', A, vs: s,
      steps: ['Quickest way: try each one. Every row of A dotted with it must be 0', ...s.map(v => `${vec(v)}: ${A.map(r => m(dot(r, v))).join(' and ')}${v === good ? ', so it\'s in' : ''}`)] };
  });
  skill('rank', 'rk_nul', 'Make them add up', () => {
    const r = ri(2, 5), c = ri(2, 7), k = ri(1, Math.min(r, c)), t = c > r ? ri(0, 2) : ri(0, 1), nul = c - k;
    const real = K => { let M; do { const B = Array.from({ length: r }, () => rnd(K)), C = Array.from({ length: K }, () => rnd(c)); M = mul(B, C); } while (rankOf(M) !== K); return M; }; // a random matrix with that rank
    let v; const once = f => () => v === undefined ? v = f() : v;
    if (t === 2) return { text: `A is ${r} × ${c}. What is the smallest dimension its null space can have?`, ans: c - r, kind: 'int', wrong: [0, r, c], steps: [`The rank is at most ${r}, because there are only ${r} rows`, `${c} columns − ${r} = ${c - r}`], sim: once(() => c - rankOf(real(r))) };
    if (t) return { text: `A is ${r} × ${c} and its null space has dimension ${nul}. What is its rank?`, ans: k, kind: 'int', wrong: [Math.abs(r - nul), nul, Math.min(r, c)], steps: ['Rank + nullity = number of columns', `Rank = ${c} − ${nul} = ${k}`], sim: once(() => rankOf(real(k))) };
    return { text: `A is ${r} × ${c} and its rank is ${k}. What is the dimension of its null space?`, ans: nul, kind: 'int', wrong: [r - k, k, c], steps: ['Rank + nullity = number of columns, and x has one entry for each column', `${c} − ${k} = ${nul}`], sim: once(() => c - rankOf(real(k))) };
  });
  skill('rank', 'rk_col', 'Which columns to keep', () => {
    const skip = Math.random() < .5, piv = skip ? [0, 2] : [0, 1]; let S;
    do S = stairs(3, piv); while (!distinct(cols(S, [0, 1, 2])) || !S[0][1] || (!skip && cols(S, [2])[0].every(x => !x))); // no zero or repeated columns
    const A = unstair(S, lows()), good = cols(A, piv), str = v => v.length === 1 ? vec(v[0]) + ' on its own' : v.map(vec).join(', ');
    const o = g.U.shuffle([good, cols(S, piv), [good[0]], skip ? cols(A, [0, 1]) : cols(A, [0, 1, 2])]);
    return { text: 'R is A after tidying up. Which is a basis for the column space of A?', pre: grid('A', A) + '\n\n' + grid('R', S), options: o.map(str), ans: o.indexOf(good), kind: 'choice', A, sets: o,
      steps: [`R has pivots in columns ${piv[0] + 1} and ${piv[1] + 1}`, `So keep those columns of the original A: ${str(good)}`, 'Not the columns of R. They all end in 0, so they span the wrong plane', skip ? `Column 2 is ${m(S[0][1])} × column 1, so it's wasted` : 'Column 3 can be built from the first two, so all three is one too many'] };
  });

  // ================================================================ Linear: linear maps
  L.lmap = [
    { t: 'A rule that moves vectors', h: `
<p>A <b>map</b> takes a vector in and gives a vector out. For example:</p>
<pre>T(x, y) = (2x − y, x + 3y)</pre>
<p>Put (3, 1) in:</p>
<pre>first:   2×3 − 1 = 5
second:  3 + 3×1 = 6

T(3, 1) = (5, 6)</pre>
<p>That's all it is: a function, but with a list going in and a list coming out. The lists don't have to be the same length. T(x, y, z) = (x + y, z) takes three numbers and gives two.</p>`,
      q: Q('Same T. What is the second entry of T(1, 2)?', 7, 'int', 'x + 3y = 1 + 3 × 2 = 7.') },
    { t: 'What makes it linear', h: `
<p>Two promises:</p>
<pre>T(u + v) = T(u) + T(v)
T(c × u) = c × T(u)</pre>
<p>In words: <b>add first or map first, same answer. Scale first or map first, same answer.</b></p>
<p>Think of shares. Hold twice as many and your payoff doubles. Put two portfolios together and the payoffs add. So holdings → payoff is linear.</p>
<p>Now a call option with a strike of 100, as a function of the share price:</p>
<pre>price 120  →  pays 20
price 240  →  pays 140</pre>
<p>The price doubled, but the payoff didn't double to 40. <b>Not linear.</b></p>`,
      q: Q('T is linear and T(u) = (3, 1). What is the first entry of T(4u)?', 12, 'int', 'T(4u) = 4T(u) = (12, 4). The first entry is 12.') },
    { t: 'Spotting one that isn\'t', h: `
<p>On sight: every entry has to be <b>numbers × letters, added up</b>. These all break it:</p>
<pre>(x + 1, y)     a lone number
(x², y)        a power
(xy, x)        letters multiplied
(|x|, y)       an absolute value</pre>
<p><b>Quick test: where does (0, 0) go?</b> A linear map must send it to (0, 0). The first one sends it to (1, 0), so it's out straight away.</p>
<p><b>The trap:</b> passing that test proves nothing. (x², y) sends (0, 0) to (0, 0), but look:</p>
<pre>T(1, 0) = (1, 0)
T(2, 0) = (4, 0)   not (2, 0)</pre>
<p>To show a map <b>isn't</b> linear, one example like that is enough. To show it <b>is</b>, you need letters: any u, any v, any c.</p>`,
      q: MC('Which of these is linear?', ['T(x, y) = (x + y, 2)', 'T(x, y) = (3y, x − y)', 'T(x, y) = (x, y²)', 'T(x, y) = (xy, 0)'], 1, 'Only that one is just numbers × letters. The first has a lone 2, the third a power, the last a product.') },
    { t: 'Its matrix', h: `
<p>Every linear map between lists of numbers is a matrix. To find it, send in (1, 0), then (0, 1), and write the results as <b>columns</b>.</p>
<pre>T(x, y) = (2x − y, x + 3y)

T(1, 0) = (2, 1)    column 1
T(0, 1) = (−1, 3)   column 2

A = | 2  −1 |
    | 1   3 |</pre>
<p><b>Why it works:</b> (x, y) is x lots of (1, 0) and y lots of (0, 1). So T(x, y) is x lots of the first result and y lots of the second. That's just Ax mixing the columns.</p>
<p><b>The trap</b> is writing the results as rows. A check: row 1 of A should be the numbers in the first entry, 2x − y ✓</p>
<p>Three letters in and two entries out makes a 2 × 3 matrix: one column for each input.</p>`,
      q: Q('T(x, y) = (4y − x, 5x). What is the top-right entry of its matrix?', 4, 'int', 'T(0, 1) = (4, 0) is column 2, so the top right is 4. The order in the formula doesn\'t matter.') },
    { t: 'Maps you can see', h: `
<p>Two columns tell you everything: where the arrow (1, 0) lands, and where (0, 1) lands.</p>
<pre>| 1   0 |  (0, 1) → (0, −1)
| 0  −1 |  flip across x-axis

| 0  −1 |  (1, 0) → (0, 1)
| 1   0 |  (0, 1) → (−1, 0)
           quarter turn left

| 1  0 |   (0, 1) → (0, 0)
| 0  0 |   flatten onto x-axis</pre>
<p>Try them in the picture. Straight lines never bend, and the origin never moves.</p>
<p><b>The determinant</b> is how much areas grow. Flattening gives 0, because no area is left. A negative one means the picture got flipped over.</p>`,
      q: Q('A map has columns (3, 0) and (0, 2). A shape has area 5. What is its area afterwards?', 30, 'int', 'The determinant is 3 × 2 = 6, and 5 × 6 = 30.') },
    { t: 'Two facts tell you the rest', h: `
<p>T is linear, and all you know is this:</p>
<pre>T(1, 1)  = (4, 1)
T(1, −1) = (2, 3)</pre>
<p>What's T(3, 1)? <b>First build (3, 1)</b> from the two you know:</p>
<pre>a + b = 3
a − b = 1   →  a = 2, b = 1

(3, 1) = 2(1, 1) + 1(1, −1)</pre>
<p><b>Then use the same amounts</b> on the results:</p>
<pre>T(3, 1) = 2(4, 1) + 1(2, 3)
        = (10, 5)</pre>
<p>This works because (1, 1) and (1, −1) are a basis, so they reach everything. <b>Know a linear map on a basis and you know it everywhere.</b></p>`,
      q: Q('Same T. What is the first entry of T(5, 1)?', 16, 'int', 'a + b = 5 and a − b = 1, so a = 3, b = 2. Then 3(4, 1) + 2(2, 3) = (16, 9).') },
    { t: 'One after another', h: `
<p>Do T first, then S. The matrix for the whole thing is <b>ST</b>, with the first one on the <b>right</b>, next to the vector: S(T(x)).</p>
<pre>T: quarter turn left | 0  −1 |
                     | 1   0 |

S: flip across x     | 1   0 |
                     | 0  −1 |</pre>
<pre>T then S:  ST = |  0  −1 |
                | −1   0 |

S then T:  TS = | 0  1 |
                | 1  0 |</pre>
<p>Different, so order matters. Follow (1, 0) to check the first one: turning gives (0, 1), then flipping gives (0, −1). That's column 1 of ST ✓</p>
<p>This is <b>why</b> matrices multiply the way they do.</p>`,
      q: MC('You apply A first, then B, then C. What is the matrix?', ['ABC', 'CBA', 'BCA', 'It doesn\'t matter'], 1, 'The first one goes next to the vector: C(B(Ax)). Reading from the right: A, then B, then C.') },
    { t: 'What\'s lost, what comes out', h: `
<p>Two old friends with new names:</p>
<ul>
<li><b>Kernel:</b> everything T sends to 0. It's the null space.</li>
<li><b>Image:</b> everything that can come out. It's the column space, so its dimension is the rank.</li>
</ul>
<pre>T(x, y, z) = (x − y, y − z)

kernel:  x = y and y = z
         → multiples of (1, 1, 1)
image:   all of ℝ²</pre>
<p>The dimensions add up to the number of <b>inputs</b>: 1 + 2 = 3 ✓</p>
<p><b>Can you undo T?</b> If (1, 1, 1) and (0, 0, 0) both go to (0, 0), you can't tell which one you started from. So to undo a map the kernel must be just 0, and the image must be everything. For a square matrix both happen exactly when the determinant isn't 0.</p>`,
      q: Q('T(x, y) = (x + 2y, 2x + 4y). It sends (k, 1) to (0, 0). What is k?', -2, 'int', 'k + 2 = 0 gives k = −2. The second entry agrees: −4 + 4 = 0.') },
  ];
  const memo = f => { let v; return () => v === undefined ? v = f() : v; }, ABC = ['x', 'y', 'z'], WHO = ['first', 'second', 'third'];
  // A map from its matrix, with the letters in the given order: rule([[2, -1], [1, 3]]) -> "T(x, y) = (2x − y, x + 3y)"
  const mapOf = (A, ord = () => A[0].map((_, j) => j)) => `T(${ABC.slice(0, A[0].length).join(', ')}) = (${A.map(r => terms(ord().map(j => [r[j], ABC[j]]))).join(', ')})`;
  const run = (A, v) => A.map(r => dot(r, v)), unit = (n, j) => Array.from({ length: n }, (_, i) => i === j ? 1 : 0), full = (r, c) => { let A; do A = Array.from({ length: r }, () => rnd(c)); while (A.some(w => w.every(x => !x)) || A[0].some((_, j) => A.every(w => !w[j]))); return A; };

  skill('lmap', 'lm_run', 'Put a vector in', () => {
    const n = ri(2, 3), A = full(2, n), v = Array.from({ length: n }, () => nz(-4, 5)), i = ri(0, 1), out = run(A, v);
    return { text: `${mapOf(A)}. What is the ${WHO[i]} entry of T${vec(v)}?`, ans: out[i], kind: 'int', wrong: [out[1 - i], 0 - out[i]],
      steps: [`The ${WHO[i]} entry is ${terms(A[i].map((x, j) => [x, ABC[j]]))}`, `${A[i].map((x, j) => [x, j]).filter(([x]) => x).map(([x, j]) => `${br(x)} × ${br(v[j])}`).join(' + ')} = ${m(out[i])}`],
      sim: memo(() => v.reduce((s, x, j) => s + x * run(A, unit(n, j))[i], 0)) };
  });
  skill('lmap', 'lm_test', 'Is it linear?', () => {
    const a = nz(-4, 5), b = nz(-4, 5), c = ri(1, 6), T1 = 'T(0, 0) isn\'t (0, 0)';
    const [ans, body, f, why] = pick(pick([
      [[0, `(${terms([[1, 'x'], [c, '']])}, ${terms([[b, 'y']])})`, (x, y) => [x + c, b * y], `T(0, 0) = (${c}, 0)`],
        [0, `(${terms([[a, 'x'], [b, 'y']])}, ${c})`, (x, y) => [a * x + b * y, c], `T(0, 0) = (0, ${c})`],
        [0, `(${terms([[a, 'y']])}, ${terms([[1, 'x'], [0 - c, '']])})`, (x, y) => [a * y, x - c], `T(0, 0) = (0, ${m(0 - c)})`]],
      [[1, `(x², ${terms([[b, 'y']])})`, (x, y) => [x * x, b * y], 'T(1, 0) = (1, 0) but T(2, 0) = (4, 0), not (2, 0)'],
        [1, `(xy, ${terms([[1, 'x'], [b, 'y']])})`, (x, y) => [x * y, x + b * y], `T(1, 1) starts with 1 but T(2, 2) starts with 4, not 2`],
        [1, `(${terms([[a, 'x']])}, |y|)`, (x, y) => [a * x, Math.abs(y)], 'T(0, 1) = (0, 1), but T(0, −1) = (0, 1) too. It should be (0, −1)'],
        [1, `(${terms([[a, 'x'], [b, 'y']])}, y³)`, (x, y) => [a * x + b * y, y ** 3], 'T(0, 1) ends in 1 but T(0, 2) ends in 8, not 2'],
        [1, `(max(x, 0), y)`, (x, y) => [Math.max(x, 0), y], 'T(1, 0) = (1, 0), but T(−1, 0) = (0, 0). It should be (−1, 0)']],
      [[2, `(${terms([[a, 'x'], [b, 'y']])}, ${terms([[c, 'x']])})`, (x, y) => [a * x + b * y, c * x], 'Every entry is just numbers × letters, added up'],
        [2, `(${terms([[a, 'y']])}, ${terms([[b, 'x']])})`, (x, y) => [a * y, b * x], 'Swapping the letters round is fine: still numbers × letters'],
        [2, `(0, ${terms([[a, 'x'], [b, 'y']])})`, (x, y) => [0, a * x + b * y], 'A 0 is fine, because it\'s 0 × x. Any other lone number wouldn\'t be'],
        [2, `(${terms([[a, 'x']])}, x + y)`, (x, y) => [a * x, x + y], 'Every entry is just numbers × letters, added up']],
    ]));
    return { text: `T(x, y) = ${body}. Is T linear?`, options: [`No: ${T1}`, 'No, even though T(0, 0) = (0, 0)', 'Yes'], ans, kind: 'choice', f,
      steps: [ans ? 'T(0, 0) = (0, 0), so it passes the quick test. Now look at the entries' : 'Quick test first: where does (0, 0) go?', why, ['A linear map always sends 0 to 0, so it isn\'t linear', 'One example like that is enough: not linear', 'So it\'s linear'][ans]] };
  });
  skill('lmap', 'lm_mat', 'Find its matrix', () => {
    const r = ri(2, 3), c = ri(2, 3); let A, i, j; do { A = full(r, c); i = ri(0, r - 1); j = ri(0, c - 1); } while (i === j || !A[i][j]);
    const ans = A[i][j], e = unit(c, j), out = A.map(w => w[j]), flip = i < c && j < r ? A[j][i] : 0;
    return { text: `${mapOf(A, () => g.U.shuffle(A[0].map((_, k) => k)))}. What goes in row ${i + 1}, column ${j + 1} of its matrix?`, ans, kind: 'int', wrong: [flip, 0 - ans, A[i][i < c ? i : 0]],
      steps: [`Column ${j + 1} is where ${vec(e)} goes`, `T${vec(e)} = ${vec(out)}`, `Row ${i + 1} of that column is ${m(ans)}: the number in front of ${ABC[j]} in the ${WHO[i]} entry`], sim: memo(() => run(A, e.map(x => 2 * x))[i] / 2) };
  });
  const SEE = [[[[1, 0], [0, -1]], 'Flips it across the x-axis'], [[[-1, 0], [0, 1]], 'Flips it across the y-axis'], [[[0, -1], [1, 0]], 'Quarter turn left'], [[[0, 1], [-1, 0]], 'Quarter turn right'], [[[-1, 0], [0, -1]], 'Half turn'], [[[0, 1], [1, 0]], 'Swaps x and y'], [[[1, 0], [0, 0]], 'Flattens it onto the x-axis'], [[[0, 0], [0, 1]], 'Flattens it onto the y-axis'], [[[2, 0], [0, 2]], 'Doubles every length'], [[[2, 0], [0, 1]], 'Stretches it sideways only'], [[[1, 0], [0, 2]], 'Stretches it upwards only']];
  skill('lmap', 'lm_see', 'What does it do?', () => {
    const o = g.U.shuffle(SEE).slice(0, 4), [A, name] = pick(o), c = cols(A, [0, 1]);
    if (Math.random() < .5) return { text: 'What does this matrix do to the plane?', pre: grid('A', A), options: o.map(x => x[1]), ans: o.findIndex(x => x[0] === A), kind: 'choice', see: [A, name],
      steps: ['Read the columns', `(1, 0) goes to ${vec(c[0])} and (0, 1) goes to ${vec(c[1])}`, name] };
    return { text: `Which map does this: "${name}"?`, options: o.map(x => `T(x, y) = (${x[0].map(r => terms([[r[0], 'x'], [r[1], 'y']])).join(', ')})`), ans: o.findIndex(x => x[0] === A), kind: 'choice', see: [A, name],
      steps: ['Follow the two arrows', `(1, 0) should go to ${vec(c[0])} and (0, 1) to ${vec(c[1])}`, `So T(x, y) = (${A.map(r => terms([[r[0], 'x'], [r[1], 'y']])).join(', ')})`] };
  });
  skill('lmap', 'lm_two', 'Two facts, then any vector', () => {
    const [u, v] = pick([[[1, 1], [1, -1]], [[1, 0], [1, 1]], [[1, 2], [0, 1]], [[1, 1], [0, 1]], [[2, 1], [1, 1]], [[1, 2], [1, 1]], [[1, 0], [2, 1]]]), a = nz(-2, 3), b = nz(-2, 3), w = mix(a, u, b, v); let p, q, i, ans;
    do { p = [ri(-4, 5), ri(-4, 5)]; q = [ri(-4, 5), ri(-4, 5)]; i = ri(0, 1); ans = a * p[i] + b * q[i]; } while (!p[i] || !q[i]);
    return { text: `T is linear, T${vec(u)} = ${vec(p)} and T${vec(v)} = ${vec(q)}. What is the ${WHO[i]} entry of T${vec(w)}?`, ans, kind: 'int', wrong: [a * p[1 - i] + b * q[1 - i], p[i] + q[i], b * p[i] + a * q[i]],
      steps: [`Build ${vec(w)} first: ${br(a)} × ${vec(u)} + ${br(b)} × ${vec(v)}`, `Same amounts on the results: ${br(a)} × ${vec(p)} + ${br(b)} × ${vec(q)}`, `The ${WHO[i]} entry: ${br(a * p[i])} + ${br(b * q[i])} = ${m(ans)}`],
      sim: memo(() => { const D = u[0] * v[1] - v[0] * u[1], e1 = (v[1] * p[i] - u[1] * q[i]) / D, e2 = (u[0] * q[i] - v[0] * p[i]) / D; return e1 * w[0] + e2 * w[1]; }) }; // find where (1, 0) and (0, 1) go, then use the matrix
  });
  skill('lmap', 'lm_then', 'One after another', () => {
    let S, T, P, i, j; do { S = full(2, 2); T = full(2, 2); P = mul(S, T); i = ri(0, 1); j = ri(0, 1); } while (P[i][j] === mul(T, S)[i][j]);
    const e = unit(2, j), t = run(T, e), ans = P[i][j];
    return { text: `You do T first, then S. What is in row ${i + 1}, column ${j + 1} of the matrix for the whole thing?`, pre: grid('S', S) + '\n\n' + grid('T', T), ans, kind: 'int', wrong: [mul(T, S)[i][j], S[i][j] * T[i][j]],
      steps: ['First one on the right: the matrix is ST', `Column ${j + 1} is where ${vec(e)} ends up. T sends it to ${vec(t)}`, `Row ${i + 1} of S on that: ${br(S[i][0])} × ${br(t[0])} + ${br(S[i][1])} × ${br(t[1])} = ${m(ans)}`], sim: memo(() => run(S, run(T, e))[i]) };
  });
  skill('lmap', 'lm_ker', 'Kernel and image', () => {
    const t = ri(0, 2);
    if (!t) { const a = pick([-3, -2, -1, 1, 2, 3]), k = nz(-5, 5), s = pick([-3, -2, 2, 3]), A = [[a, 0 - a * k], [s * a, 0 - s * a * k]];
      return { text: `${mapOf(A)}. It sends (k, 1) to (0, 0). What is k?`, ans: k, kind: 'int', wrong: [0 - k, A[0][1]], steps: [`First entry: ${terms([[a, 'k'], [A[0][1], '']])} = 0, so k = ${m(k)}`, `Check the second: ${br(A[1][0])} × ${br(k)} + ${br(A[1][1])} = 0`, `So the kernel is every multiple of (${m(k)}, 1)`], sim: () => 0 - A[1][1] / A[1][0] }; }
    if (t === 1) { const n = ri(2, 6), r = ri(1, 6), k = ri(1, Math.min(n, r)), X = Math.random() < .5, ans = X ? n - k : k;
      return { text: `T takes ${n} numbers in and gives ${r} out. Its ${X ? `image has dimension ${k}. What is the dimension of its kernel` : `kernel has dimension ${n - k}. What is the dimension of its image`}?`, ans, kind: 'int', wrong: [X ? Math.abs(r - k) : Math.abs(r - n + k), r, n],
        steps: ['Kernel + image = number of inputs', `${n} − ${X ? k : n - k} = ${ans}`, `The ${r} outputs don't come into it`],
        sim: memo(() => { let M; do { const B = Array.from({ length: r }, () => rnd(k)), C = Array.from({ length: k }, () => rnd(n)); M = mul(B, C); } while (rankOf(M) !== k); return X ? n - rankOf(M) : rankOf(M); }) }; }
    const yes = Math.random() < .5, s = pick([-2, 2, 3]); let A; do { A = full(2, 2); if (!yes) A[1] = A[0].map(x => s * x); } while (yes && A[0][0] * A[1][1] === A[0][1] * A[1][0]);
    const D = A[0][0] * A[1][1] - A[0][1] * A[1][0];
    return { text: `${mapOf(A)}. Can you undo it?`, options: ['Yes, every output came from one input', 'No, different inputs give the same output'], ans: yes ? 0 : 1, kind: 'choice', M: A,
      steps: [`Its determinant is ${br(A[0][0])} × ${br(A[1][1])} − ${br(A[0][1])} × ${br(A[1][0])} = ${m(D)}`, yes ? 'Not 0, so only (0, 0) goes to (0, 0) and nothing gets lost' : `0, because the second entry is ${m(s)} × the first. A whole line goes to (0, 0)`] };
  });

  // ================================================================ pictures
  Object.assign(g.PIC.PICS, {
    lmap: {
      'Maps you can see': { try: 'Watch the two arrows. The green one lands on column 1 and the orange one on column 2. Then try the last one, where the whole square collapses onto a line.',
        ctl: [{ label: 'The map', opts: ['do nothing', 'flip across the x-axis', 'quarter turn left', 'lean', 'stretch', 'flatten', '(2, 1) and (1, ½)'], val: 0 }],
        draw: ([k]) => { const A = [[[1, 0], [0, 1]], [[1, 0], [0, -1]], [[0, -1], [1, 0]], [[1, 1], [0, 1]], [[2, 0], [0, 1.5]], [[1, 0], [0, 0]], [[2, 1], [1, .5]]][k], s = 36, ox = 150, oy = 110, P = (x, y) => [ox + s * (A[0][0] * x + A[0][1] * y), oy - s * (A[1][0] * x + A[1][1] * y)], D = A[0][0] * A[1][1] - A[0][1] * A[1][0], poly = pts => pts.map(p => P(...p).map(v => v.toFixed(1)).join(',')).join(' ');
          const c = [A.map(r => r[0]), A.map(r => r[1])], e = [P(1, 0), P(0, 1)], ghost = `<rect x="${ox}" y="${oy - s}" width="${s}" height="${s}" fill="none" stroke="var(--mut)" stroke-width="1.5" stroke-dasharray="4 4"/>`;
          const flat = D ? 0 : 3; // when both arrows share a line, move them apart so you can see both
          return [svg(ln(10, oy, W - 10, oy, 'var(--line)', 1) + ln(ox, 6, ox, H - 6, 'var(--line)', 1) + ghost + `<polygon points="${poly([[0, 0], [1, 0], [1, 1], [0, 1]])}" fill="var(--acc)" fill-opacity=".25" stroke="var(--acc)" stroke-width="1"/>` + ln(ox, oy + flat, e[0][0], e[0][1] + flat, 'var(--acc)', 5) + ln(ox, oy - flat, e[1][0], e[1][1] - flat, 'var(--hot)', 5) + `<circle cx="${ox}" cy="${oy}" r="4" fill="var(--txt)"/>`, 'The unit square before (dashed) and after the map'),
            `${vec(c[0])} and ${vec(c[1])}`, `Those are the columns. The determinant is ${m(D)}: ${!D ? 'the square has no area left, and you can\'t undo it.' : D < 0 ? 'same area, but flipped over.' : D === 1 ? 'same area as before.' : `${D} times the area.`}`]; } },
    },
    vec: {
      'Perpendicular means zero': { try: 'Drag to 90°. The dot product hits exactly 0. Keep going and it turns negative.',
        ctl: [{ label: 'Angle between them', min: 0, max: 180, val: 40, unit: '°' }],
        draw: ([d]) => { const r = d * Math.PI / 180, c = d === 90 ? 0 : Math.cos(r), ox = W / 2, oy = 150, s = 48, ex = ox + 2 * s * c, ey = oy - 2 * s * Math.sin(r);
          return [svg(ln(ox, oy, ox + 3 * s, oy, 'var(--acc)', 4) + ln(ox, oy, ex, ey, 'var(--hot)', 4) + `<circle cx="${ox}" cy="${oy}" r="4" fill="var(--txt)"/>` + txt(ox + 3 * s, oy + 18, 'length 3', 'end') + txt(ex, ey - 8, 'length 2', 'middle'), 'Two arrows from the same point'),
            m(g.U.dec(6 * c, 1)), `is the dot product: 3 × 2 × cos ${d}°. ${Math.abs(c) < 1e-9 ? 'Zero, so they\'re perpendicular.' : c > 0 ? 'Positive: roughly the same way.' : 'Negative: roughly opposite ways.'}`]; } },
    },
    span: {
      'Two arrows sweep a plane': { try: 'With v = (1, 2), move b: the line sweeps across the whole page. Now pick v = (4, 2) and move b again. It never leaves.',
        ctl: [{ label: 'v', opts: ['(1, 2)', '(−1, 1)', '(4, 2)', '(−2, −1)'], val: 0 }, { label: 'b, lots of v', min: -3, max: 3, val: 1, unit: '' }],
        draw: ([i, b]) => { const v = [[1, 2], [-1, 1], [4, 2], [-2, -1]][i], dep = i > 1, s = 15, ox = W / 2, oy = H / 2, X = x => ox + s * x, Y = y => oy - s * y, c = b * (v[1] - v[0] / 2); // line y = x/2 + c
          const xs = [-11.3, 11.3, 2 * (6.3 - c), 2 * (-6.3 - c)].filter(x => Math.abs(x) <= 11.31 && Math.abs(x / 2 + c) <= 6.31).sort((p, q) => p - q), x0 = xs[0], x1 = xs[xs.length - 1];
          return [svg(ln(0, oy, W, oy, 'var(--line)', 1) + ln(ox, 0, ox, H, 'var(--line)', 1) + ln(X(x0), Y(x0 / 2 + c), X(x1), Y(x1 / 2 + c), 'var(--mut)', 2) + ln(ox, oy, X(v[0]), Y(v[1]), 'var(--hot)', 4) + ln(ox, oy, X(2), Y(1), 'var(--acc)', 4) + `<circle cx="${ox}" cy="${oy}" r="4" fill="var(--txt)"/>` + txt(X(2) + 5, Y(1) + 14, 'u', 'start', 'var(--acc)') + txt(X(v[0]) + (v[0] < 0 ? -6 : 6), Y(v[1]) - 5, 'v', v[0] < 0 ? 'end' : 'start', 'var(--hot)'), 'Two arrows from the origin and the line of points they reach'),
            dep ? 'A line' : 'The whole plane', dep ? 'v is a multiple of u, so adding it only slides you along the same line.' : `With b = ${m(b)} you reach every point on this line. Let b be any number and the lines cover the page.`]; } },
    },
    basis: {
      'Enough, and none wasted': { try: 'Step down the list. One vector gives a line. A multiple of it doesn\'t help. A new direction fills the page, and after that a third adds nothing.',
        ctl: [{ label: 'Your vectors', opts: ['(2, 1)', '(2, 1), (4, 2)', '(2, 1), (−1, 1)', '(1, 0), (0, 1)', '(2, 1), (−1, 1), (1, 2)'], val: 0 }],
        draw: ([i]) => { const vs = [[[2, 1]], [[2, 1], [4, 2]], [[2, 1], [-1, 1]], [[1, 0], [0, 1]], [[2, 1], [-1, 1], [1, 2]]][i], full = i > 1, s = 26, ox = W / 2, oy = H / 2 + 20, X = x => ox + s * x, Y = y => oy - s * y, col = ['var(--acc)', 'var(--hot)', 'var(--txt)'];
          const far = (p, d) => ln(X(p[0] - 20 * d[0]), Y(p[1] - 20 * d[1]), X(p[0] + 20 * d[0]), Y(p[1] + 20 * d[1]), 'var(--mut)', full ? .7 : 2); let o = '';
          if (full) for (let k = -12; k <= 12; k++) o += far([k * vs[1][0], k * vs[1][1]], vs[0]) + far([k * vs[0][0], k * vs[0][1]], vs[1]); else o = far([0, 0], vs[0]);
          vs.map((v, j) => [v, j]).reverse().forEach(([v, j]) => { o += ln(ox, oy, X(v[0]), Y(v[1]), col[j], j ? 4 : 5); });
          return [svg(o + `<circle cx="${ox}" cy="${oy}" r="4" fill="var(--txt)"/>`, 'The vectors as arrows, with everything they reach drawn in grey'),
            ['Too few', 'Still too few', 'A basis', 'A basis', 'One too many'][i], ['You can only reach the grey line.', '(4, 2) is 2 × (2, 1), so you\'re on the same line.', 'The two directions make a grid that covers the page, and you need both.', 'The usual grid. It\'s a basis, but not the only one.', '(1, 2) is the other two added together. It\'s already on the grid.'][i]]; } },
    },
    rank: {
      'What gets sent to zero': { try: 'With independent columns, only (0, 0) gets you home. Now pick the dependent pair: (1, 1) and (2, 2) come straight back to the start.',
        ctl: [{ label: 'Columns of A', opts: ['(2, 1) and (−1, 2)', '(2, 1) and (−2, −1)'], val: 0 }, { label: 'Amount of column 1', min: -2, max: 2, val: 2, unit: '' }, { label: 'Amount of column 2', min: -2, max: 2, val: 1, unit: '' }],
        draw: ([i, a, b]) => { const c2 = [[-1, 2], [-2, -1]][i], s = 14, ox = W / 2, oy = H / 2, p = [2 * a, a], q = [p[0] + b * c2[0], p[1] + b * c2[1]], X = x => ox + s * x, Y = y => oy - s * y, z = !q[0] && !q[1], gap = i ? 5 : 0; // nudge the second arrow so you can see both on one line
          return [svg(ln(0, oy, W, oy, 'var(--line)', 1) + ln(ox, 0, ox, H, 'var(--line)', 1) + (a ? ln(ox, oy, X(p[0]), Y(p[1]), 'var(--acc)', 4) : '') + (b ? ln(X(p[0]), Y(p[1]) + gap, X(q[0]), Y(q[1]) + gap, 'var(--hot)', 4) : '') + `<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="6" fill="var(--txt)"/>` + txt(X(q[0]) + 9, Y(q[1]) + (i ? 24 : -7), 'Ax', 'start', 'var(--txt)'), 'The first column scaled, then the second column scaled, ending at Ax'),
            `Ax = ${vec(q)}`, z ? (a || b ? `Back at zero, so (${m(a)}, ${m(b)}) is in the null space.` : '(0, 0) always gives zero. Can anything else?') : 'Not zero, so this x isn\'t in the null space.']; } },
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
