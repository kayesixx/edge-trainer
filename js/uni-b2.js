'use strict';
// Uni maths, more Maths B: bigger inverses with elimination, integration, difference equations, logic and limits, regions. Loads after uni-b.js.
(function (g) {
  const { F, ri, pick, dec, shuffle } = g.U, L = g.LESSONS, K = g.UNIKIT, { Q, MC, nz, m, br, terms, mul, tr, det, rmat, grid, W, H, svg, txt, ln, curve } = K;
  // Sims are exact recomputations, so each is worked out once and remembered. Wrong options too close to the answer are dropped.
  const skill = (unit, id, name, gen) => K.skill(unit, id, name, () => { const q = gen(), f = q.sim; if (q.wrong) q.wrong = q.wrong.filter(w => Math.abs(g.U.val(w) - g.U.val(q.ans)) > 2 * g.U.tolFor(q)); if (f) { let v; q.sim = () => v === undefined ? v = f() : v; } return q; });
  const SUP = ['', '', '²', '³', '⁴', '⁵'], after = (id, u) => g.UNI.splice(g.UNI.findIndex(x => x.id === id) + 1, 0, u);
  const XYZ = ['x', 'y', 'z'], sgn = (i, j) => (i + j) % 2 ? -1 : 1, less = (M, r, c) => M.filter((_, i) => i !== r).map(w => w.filter((_, j) => j !== c)), cof = (M, i, j) => sgn(i, j) * det(less(M, i, j)) + 0;
  const two = ([[a, b], [c, d]]) => `${br(a)} × ${br(d)} − ${br(b)} × ${br(c)}`, eqn = (r, d) => `${terms(r.map((v, j) => [v, XYZ[j]]))} = ${m(d)}`, fr = x => m(String(x));
  // Gauss-Jordan on decimals: solves AX = b with no determinants or cofactors in it.
  const solve = (A, b) => { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let c = 0; c < n; c++) { let p = c; for (let i = c; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i; [M[c], M[p]] = [M[p], M[c]]; for (let i = 0; i < n; i++) if (i !== c) { const t = M[i][c] / M[c][c]; M[i] = M[i].map((v, j) => v - t * M[c][j]); } } return M.map((r, i) => r[n] / r[i]); };
  const box = M => { const [a, b, c] = tr(M); return a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]); }; // determinant as a volume
  const simp = (f, a, b, n = 400) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; }; // area by Simpson's rule

  // ================================================================ Maths B: bigger inverses, elimination
  after('env', { id: 'inv', mod: 'Maths B', name: 'Bigger Inverses', tag: 'Undo a 3 × 3, or skip it and eliminate',
    lesson: `
<ul>
<li><b>Minor:</b> cross out row i and column j, take the 2 × 2 determinant left over.</li>
<li><b>Cofactor:</b> the minor with a sign from + − + / − + − / + − +.</li>
<li><b>Inverse:</b> all nine cofactors, <b>flip</b> the grid (transpose), divide by |A|.</li>
<li><b>One row op at a time:</b> × k on a row gives × k. A swap flips the sign. Adding a multiple of another row changes nothing.</li>
<li><b>|kA| = kⁿ|A|</b> for n × n. <b>|AB| = |A||B|.</b> <b>|A⁻¹| = 1/|A|.</b> <b>|A'| = |A|.</b></li>
<li><b>Elimination:</b> kill x from rows 2 and 3, then y from row 3, then work back up.</li>
<li><b>0 = 0:</b> endless solutions. <b>0 = 5:</b> none.</li>
<li><b>Sides matter:</b> AX = B gives A⁻¹B. XA = B gives BA⁻¹.</li>
<li><b>|A| ≠ 0</b> means: inverse exists, one solution for every B, rows independent, columns independent.</li>
</ul>` });
  L.inv = [
    { t: 'Cross out, then sign', h: `
<p>To undo a 3 × 3 you need nine small numbers, one for each spot. Each comes out the same way.</p>
<pre>A = | 2  1  0 |
    | 1  3  1 |
    | 0  2  1 |</pre>
<p>Take row 1, column 2. <b>Cross out</b> that row and that column. What's left:</p>
<pre>| 1  1 |
| 0  1 |   1 × 1 − 1 × 0 = 1</pre>
<p>That's the <b>minor</b>. Now give it a <b>sign</b> from this board:</p>
<pre>+  −  +
−  +  −
+  −  +</pre>
<p>Row 1, column 2 is a minus, so the <b>cofactor</b> is −1.</p>
<p><b>The trap:</b> the number you crossed out (the 1 at that spot) isn't used at all.</p>`,
      q: Q('Same A. What is the cofactor for row 3, column 3?', 5, 'int', 'Cross out row 3 and column 3: 2 × 3 − 1 × 1 = 5. The sign there is +.') },
    { t: 'Building the inverse', h: `
<p>Do that for all nine spots of the same A:</p>
<pre>C = |  1  −1   2 |
    | −1   2  −4 |
    |  1  −2   5 |</pre>
<p>|A| is row 1 of A times row 1 of C: 2 × 1 + 1 × (−1) + 0 × 2 = <b>1</b>.</p>
<p>Now <b>flip</b> C, so rows become columns. That's called the <b>adjugate</b>. Then divide by |A|:</p>
<pre>A⁻¹ = |  1  −1   1 |
      | −1   2  −2 |
      |  2  −4   5 |</pre>
<p>Always test one row. Row 1 of A times column 1 of A⁻¹: 2 − 1 + 0 = 1. Times column 2: −2 + 2 + 0 = 0. That's the start of I, so it's working.</p>
<p><b>The trap:</b> forgetting the flip. It's the most common slip here.</p>`,
      q: Q('You want the entry of A⁻¹ in row 1, column 3. The cofactor for which row of A do you need? (The column is 1.)', 3, 'int', 'The flip swaps row and column. Row 1, column 3 of the inverse comes from row 3, column 1.') },
    { t: 'Using it', h: `
<p>AX = B, so X = A⁻¹B. With the same A and B = (4, 8, 5):</p>
<pre>x =  1×4 − 1×8 + 1×5 = 1
y = −1×4 + 2×8 − 2×5 = 2
z =  2×4 − 4×8 + 5×5 = 1</pre>
<p>Put it back in: 2(1) + 1(2) + 0 = 4. Good.</p>
<p>Is it worth all that work? For <b>one</b> system, no. Elimination (two pages on) or Cramer is faster.</p>
<p>It pays when the same A comes back with lots of different B's. Work A⁻¹ out once and each new B is just a multiply.</p>
<p>And it <b>shows</b> you something: the −1 in row 1, column 2 says that adding 1 to the second right-hand side moves x by −1.</p>`,
      q: Q('Same A⁻¹. The first right-hand side goes up by 1. How much does z move?', 2, 'int', 'z is row 3, and the first right-hand side is column 1. That entry of A⁻¹ is 2.') },
    { t: 'What row moves do to |A|', h: `
<p>These come up as short questions with no matrix shown. Say |A| = 5.</p>
<pre>one row × 3       |A| = 15
swap two rows     |A| = −5
row 2 + 4 × row 1 |A| = 5
flip rows/columns |A| = 5</pre>
<p>Think of |A| as a volume. Stretch one side by 3 and the volume triples. Lean the box over and it stays the same.</p>
<p>Two free zeros:</p>
<ul>
<li>A row of 0s gives |A| = 0.</li>
<li>Two equal rows give |A| = 0, because swapping them has to flip the sign and also change nothing.</li>
</ul>
<p>The third line is the useful one. You can <b>make zeros</b> before you expand, for free.</p>
<p><b>The trap:</b> "3 × row 2 + row 1, put in row 2" is <b>not</b> free. You multiplied row 2 by 3, so |A| triples.</p>`,
      q: Q('|A| = 4. You double row 1, then swap rows 2 and 3. What is the new determinant?', -8, 'int', 'Doubling a row: 8. A swap flips the sign: −8.') },
    { t: 'Powers of the number', h: `
<p>What is |2A|? The 2 multiplies <b>every</b> row, and each row doubles the determinant.</p>
<pre>2 × 2:  |2A| = 4|A|
3 × 3:  |2A| = 8|A|
n × n:  |kA| = kⁿ|A|</pre>
<p>The rest are simple:</p>
<pre>|AB|  = |A| × |B|
|A⁻¹| = 1/|A|
|A'|  = |A|
|A²|  = |A|²</pre>
<p>A is 3 × 3 with |A| = 2, and |B| = 5. What is |3A⁻¹B|?</p>
<pre>27 × ½ × 5 = 67.5</pre>
<p><b>The trap:</b> |A + B| isn't |A| + |B|. There's no rule for it.</p>`,
      q: Q('A is 3 × 3 and |A| = 3. What is |2A|?', 24, 'int', 'Three rows, each doubled: 2³ × 3 = 24.') },
    { t: 'Elimination', h: `
<p>For one system this is the quickest way. The aim is a <b>staircase</b>: each row has fewer letters than the one above.</p>
<pre> x +  y +  z =  6
2x + 3y +  z = 11
 x + 2y + 3z = 14</pre>
<p>Kill x: take 2 × row 1 from row 2, and row 1 from row 3.</p>
<pre>x + y +  z =  6
    y −  z = −1
    y + 2z =  8</pre>
<p>Kill y: take row 2 from row 3.</p>
<pre>        3z = 9</pre>
<p>Now go back up. z = 3. Then y = −1 + 3 = 2. Then x = 6 − 2 − 3 = 1.</p>
<p><b>The trap:</b> the right-hand side takes part in every move. If you only change the left, it's a different system.</p>`,
      q: Q('x + 2y = 7 and 3x + 5y = 18. Take 3 × row 1 from row 2. What is y?', 3, 'int', '5y − 6y = 18 − 21, so −y = −3 and y = 3.') },
    { t: 'When a row disappears', h: `
<p>Sometimes you eliminate and a whole left side goes to 0. Then look at the right:</p>
<pre>0 = 0    endless solutions
0 = 5    no solution</pre>
<p>x + y = 2 with 2x + 2y = 4: the second is just the first, doubled. Take 2 × row 1 away and you get 0 = 0. It told you nothing new, so there are endless answers.</p>
<p>x + y = 2 with 2x + 2y = 9: now you get 0 = 5. They contradict each other. None.</p>
<p>In both cases |A| = 0. The determinant tells you it's <b>not</b> exactly one, but not which of the two. Elimination does.</p>
<p>And if |A| isn't 0, all of these are true at once: there's an inverse, there's exactly one solution for <b>any</b> right-hand side, and the rows (and columns) are independent.</p>`,
      q: MC('Elimination leaves you with x + y + z = 4, y − z = 1 and 0 = 0. How many solutions?', ['One', 'None', 'Endless'], 2, 'The last row is always true. Two real equations, three letters: endless.') },
    { t: 'Solving for a matrix', h: `
<p>Now X is a whole matrix. You can't divide, but you can multiply by an inverse. It has to go on the <b>same side</b> of both.</p>
<pre>AX = B       X = A⁻¹B
XA = B       X = BA⁻¹
AXB = C      X = A⁻¹CB⁻¹
AX + B = C   X = A⁻¹(C − B)</pre>
<p>In AXB = C, A is on X's left, so A⁻¹ goes on C's left. B is on the right, so B⁻¹ goes on the right.</p>
<p>One that's in economics: X = AX + B. Collect the X's, and remember a lone X is IX:</p>
<pre>IX − AX = B
(I − A)X = B
X = (I − A)⁻¹B</pre>
<p>That's how much each industry must make, when they all use some of each other's output. It's the multiplier 1/(1 − c), but for a whole economy.</p>
<p><b>The trap:</b> writing 1 − A. You can't take a matrix from a number. It's I.</p>`,
      q: MC('XA = B. What is X?', ['A⁻¹B', 'BA⁻¹', 'B/A'], 1, 'A is on the right of X, so A⁻¹ goes on the right: XAA⁻¹ = BA⁻¹.') },
  ];

  const ORD = ['1', '2', '3'], spot = (i, j) => `row ${i + 1}, column ${j + 1}`;
  skill('inv', 'in_cof', 'Cofactors', () => {
    const A = rmat(3, 3, -3, 5), i = ri(0, 2), j = ri(0, 2), ans = cof(A, i, j), s = less(A, i, j);
    return { text: `What is the cofactor for ${spot(i, j)}?`, pre: grid('A', A), ans, kind: 'int', wrong: [0 - ans, A[i][j] * ans, s[0][0] * s[1][1] + s[0][1] * s[1][0]], steps: [`Cross out row ${i + 1} and column ${j + 1}: ${two(s)} = ${m(det(s))}`, `The sign there is ${sgn(i, j) > 0 ? '+' : '−'}, so ${m(ans)}`], sim: () => box(A.map((r, a) => r.map((v, b) => a === i && b === j ? v + 1 : v))) - box(A) };
  });
  skill('inv', 'in_entry', 'One entry of the inverse', () => {
    let A, D; do { A = rmat(3, 3, -2, 4); A[ri(0, 2)][ri(0, 2)] = 0; D = det(A); } while (!D || Math.abs(D) > 12); const i = ri(0, 2), j = ri(0, 2), c = cof(A, j, i), s = less(A, j, i);
    return { text: `|A| = ${m(D)}. What is the entry of A⁻¹ in ${spot(i, j)}?`, pre: grid('A', A), ans: F(c, D), kind: 'frac', wrong: [F(cof(A, i, j), D), F(0 - c, D), c], steps: [i === j ? `You need the cofactor for ${spot(j, i)} of A` : `The flip swaps row and column, so you need the cofactor for ${spot(j, i)} of A`, `${sgn(i, j) > 0 ? '+' : '−'}(${two(s)}) = ${m(c)}`, `Divide by ${m(D)}: ${fr(F(c, D))}`], sim: () => solve(A, [0, 1, 2].map(k => k === j ? 1 : 0))[i] };
  });
  skill('inv', 'in_ops', 'Row moves', () => {
    const d = nz(-6, 7), n = ri(2, 3), acts = []; let ans = d, M = [[d, 0, 0], [ri(-2, 2), 1, 0], [ri(-2, 2), ri(-2, 2), 1]]; const st = [];
    const A = [
      () => { const k = pick([-2, -1, 2, 3, 4]), r = ri(0, 2); M = M.map((w, i) => i === r ? w.map(v => k * v) : w); ans *= k; return [`multiply row ${r + 1} by ${m(k)}`, `× ${br(k)}`]; },
      () => { const [a, b] = shuffle([0, 1, 2]); const lo = Math.min(a, b), hi = Math.max(a, b); [M[lo], M[hi]] = [M[hi], M[lo]]; ans *= -1; return [`swap rows ${lo + 1} and ${hi + 1}`, 'the sign flips']; },
      () => { const [a, b] = shuffle([0, 1, 2]), k = ri(2, 5); M = M.map((w, i) => i === a ? w.map((v, j) => v + k * M[b][j]) : w); return [`add ${k} × row ${b + 1} to row ${a + 1}`, 'no change']; },
      () => { M = tr(M); return ['transpose it', 'no change']; }];
    shuffle([0, 0, 1, 2, 3]).filter((x, i, l) => l.indexOf(x) === i).slice(0, n).forEach(k => { const [a, b] = A[k](); acts.push(a); st.push(`${a[0].toUpperCase() + a.slice(1)}: ${b}, now ${m(ans)}`); });
    return { text: `A is 3 × 3 and |A| = ${m(d)}. You ${acts.slice(0, -1).join(', ')}${acts.length > 1 ? ', then ' : ''}${acts[acts.length - 1]}. What is the determinant now?`, ans, kind: 'int', wrong: [0 - ans, d, 0 - d, ans * 2], steps: st, sim: () => box(M) };
  });
  skill('inv', 'in_pow', '|kA|, |AB| and friends', () => {
    const n = ri(2, 3), a = pick([-4, -2, 2, 3, 4, 5]), b = pick([-3, -2, 2, 3, 5]), k = ri(2, 3), t = ri(0, 4), kn = k ** n, KN = `${k}${SUP[n]}`;
    const tri = d => { const M = rmat(n, n, -2, 2).map((r, i) => r.map((v, j) => j > i ? 0 : j === i ? (i ? 1 : d) : v)); return M; }, A = tri(a), B = tri(b), inv = M => tr(M.map((_, j) => solve(M, M.map((_, i) => i === j ? 1 : 0)))), sc = (c, M) => M.map(r => r.map(v => c * v));
    const [s, ans, how, M, w] = [
      [`|${k}A|`, F(kn * a), `${KN} × ${br(a)}`, () => sc(k, A), [k * a, a ** 2, kn + a]],
      [`|${k}AB|`, F(kn * a * b), `${KN} × ${br(a)} × ${br(b)}`, () => sc(k, mul(A, B)), [k * a * b, a * b, kn * (a + b)]],
      ['|A²B|', F(a * a * b), `${br(a)}² × ${br(b)}`, () => mul(mul(A, A), B), [2 * a * b, a * b, a * a + b]],
      [`|${k}A⁻¹B|`, F(kn * b, a), `${KN} × ${br(b)} ÷ ${br(a)}`, () => sc(k, mul(inv(A), B)), [F(k * b, a), F(kn * a, b), kn * a * b]],
      ['|A\'B⁻¹|', F(a, b), `${br(a)} ÷ ${br(b)} (the flip changes nothing)`, () => mul(tr(A), inv(B)), [F(0 - a, b), F(b, a), a * b]]][t];
    return { text: `A and B are ${n} × ${n}, with |A| = ${m(a)} and |B| = ${m(b)}. What is ${s}?`, ans, kind: 'frac', wrong: w, steps: [...(t === 0 || t === 1 || t === 3 ? [`The ${k} multiplies every row, so it comes out as ${KN}`] : []), `${how} = ${fr(ans)}`], sim: () => det(M()) };
  });
  // Built backwards from the staircase, so the elimination always goes smoothly. d = 0 makes the last row vanish.
  const stairs = (d, s, gap) => { const p = nz(-2, 4), q = nz(-2, 3), r = nz(-2, 3), U = [[1, nz(-3, 3), nz(-3, 4)], [0, 1, nz(-3, 3)], [0, 0, d]], e = U.map(w => w.reduce((t, v, j) => t + v * s[j], 0)); e[2] += gap; const add = (u, k, v) => u.map((x, i) => x + k * v[i]), R = U.map((w, i) => [...w, e[i]]), r2 = add(R[1], p, R[0]), mid = add(R[2], r, R[1]), r3 = add(mid, q, R[0]); return { A: [R[0], r2, r3].map(w => w.slice(0, 3)), b: [R[0], r2, r3].map(w => w[3]), R, mid, p, q, r }; };
  const take = (k, r, from) => k > 0 ? `take ${k === 1 ? '' : k + ' × '}row ${r} from row ${from}` : `add ${k === -1 ? '' : -k + ' × '}row ${r} to row ${from}`, cap = s => s[0].toUpperCase() + s.slice(1), row = w => eqn(w.slice(0, 3), w[3]);
  const moves = S => [`Kill x: ${take(S.p, 1, 2)}, giving ${row(S.R[1])}`, `${cap(take(S.q, 1, 3))}, giving ${row(S.mid)}`, `Kill y: ${take(S.r, 2, 3)}, giving ${row(S.R[2])}`];
  const okRows = S => S.A.every(w => w.filter(v => v).length > 1 && w.every(v => Math.abs(v) < 13)) && S.b.every(v => Math.abs(v) < 60) && S.mid.slice(0, 3).some(v => v);
  skill('inv', 'in_elim', 'Elimination', () => {
    let S, s; do { s = [ri(-4, 5), ri(-4, 5), ri(-4, 5)]; S = stairs(pick([-2, -1, 2, 3]), s, 0); } while (!okRows(S)); const w = ri(0, 2), D = box(S.A);
    return { text: `Solve by elimination. What is ${XYZ[w]}?`, pre: S.A.map((r, i) => eqn(r, S.b[i])).join('\n'), ans: s[w], kind: 'int', wrong: [s[(w + 1) % 3], s[(w + 2) % 3], 0 - s[w]], steps: [...moves(S), `Back up: z = ${m(s[2])}, y = ${m(s[1])}, x = ${m(s[0])}`], sim: () => box(S.A.map((r, i) => r.map((v, j) => j === w ? S.b[i] : v))) / D };
  });
  skill('inv', 'in_ends', 'One, none or endless?', () => {
    const ans = ri(0, 2); let S; do { S = stairs(ans ? 0 : pick([-2, -1, 2, 3]), [ri(-3, 4), ri(-3, 4), ri(-3, 4)], ans === 1 ? nz(-6, 6) : 0); } while (!okRows(S));
    return { text: 'How many solutions?', pre: S.A.map((r, i) => eqn(r, S.b[i])).join('\n'), options: ['One', 'None', 'Endless'], ans, kind: 'choice', sys: [S.A, S.b], steps: [...moves(S), ans ? ans === 1 ? 'That can\'t be true, so there\'s no solution' : 'Always true, so it tells you nothing: endless solutions' : 'The staircase is complete, so there\'s exactly one'] };
  });
  const I2 = [[1, 0], [0, 1]], inv2 = ([[a, b], [c, d]]) => { const D = a * d - b * c; return [[d / D, -b / D], [-c / D, a / D]]; }, plus = (A, B, k = 1) => A.map((r, i) => r.map((v, j) => v + k * B[i][j])), mm = (...a) => a.reduce(mul);
  // Each equation comes with a check(X, A, B, C), so the tests can try every option on real matrices.
  const EQS = [
    { s: 'AX = B', ok: (X, A, B) => [mm(A, X), B], o: [['A⁻¹B', (A, B) => mm(inv2(A), B)], ['BA⁻¹', (A, B) => mm(B, inv2(A))], ['B⁻¹A', (A, B) => mm(inv2(B), A)]], why: 'A is on X\'s left, so A⁻¹ goes on the left of B' },
    { s: 'XA = B', ok: (X, A, B) => [mm(X, A), B], o: [['BA⁻¹', (A, B) => mm(B, inv2(A))], ['A⁻¹B', (A, B) => mm(inv2(A), B)], ['AB⁻¹', (A, B) => mm(A, inv2(B))]], why: 'A is on X\'s right, so A⁻¹ goes on the right of B' },
    { s: 'AXB = C', ok: (X, A, B, C) => [mm(A, X, B), C], o: [['A⁻¹CB⁻¹', (A, B, C) => mm(inv2(A), C, inv2(B))], ['B⁻¹CA⁻¹', (A, B, C) => mm(inv2(B), C, inv2(A))], ['A⁻¹B⁻¹C', (A, B, C) => mm(inv2(A), inv2(B), C)]], why: 'A⁻¹ goes on the left of C, B⁻¹ on the right' },
    { s: 'AX + B = C', ok: (X, A, B, C) => [plus(mm(A, X), B), C], o: [['A⁻¹(C − B)', (A, B, C) => mm(inv2(A), plus(C, B, -1))], ['(C − B)A⁻¹', (A, B, C) => mm(plus(C, B, -1), inv2(A))], ['A⁻¹C − B', (A, B, C) => plus(mm(inv2(A), C), B, -1)]], why: 'Take B off first, then A⁻¹ on the left of everything' },
    { s: 'X = AX + B', ok: (X, A, B) => [X, plus(mm(A, X), B)], o: [['(I − A)⁻¹B', (A, B) => mm(inv2(plus(I2, A, -1)), B)], ['B(I − A)⁻¹', (A, B) => mm(B, inv2(plus(I2, A, -1)))], ['(A − I)⁻¹B', (A, B) => mm(inv2(plus(A, I2, -1)), B)]], why: 'X − AX = (I − A)X = B, then the inverse on the left' },
    { s: 'XA − XB = C', ok: (X, A, B, C) => [plus(mm(X, A), mm(X, B), -1), C], o: [['C(A − B)⁻¹', (A, B, C) => mm(C, inv2(plus(A, B, -1)))], ['(A − B)⁻¹C', (A, B, C) => mm(inv2(plus(A, B, -1)), C)], ['C(A⁻¹ − B⁻¹)', (A, B, C) => mm(C, plus(inv2(A), inv2(B), -1))]], why: 'X(A − B) = C, and the bracket is on X\'s right' },
    { s: '(AX)⁻¹ = B', ok: (X, A, B) => [inv2(mm(A, X)), B], o: [['A⁻¹B⁻¹', (A, B) => mm(inv2(A), inv2(B))], ['B⁻¹A⁻¹', (A, B) => mm(inv2(B), inv2(A))], ['A⁻¹B', (A, B) => mm(inv2(A), B)]], why: 'Undo the outer inverse: AX = B⁻¹. Then A⁻¹ on the left' },
  ];
  skill('inv', 'in_order', 'Solving for a matrix', () => { const e = pick(EQS), o = shuffle(e.o); return { text: `${e.s}, and every inverse you need exists. What is X?`, options: o.map(x => x[0]), ans: o.indexOf(e.o[0]), kind: 'choice', eq: [e.ok, o.map(x => x[1])], steps: [e.why, `X = ${e.o[0][0]}`] }; });

  // ================================================================ Maths B: integration
  after('inv', { id: 'integ', mod: 'Maths B', name: 'Integration', tag: 'Differentiating backwards, and areas',
    lesson: `
<ul>
<li><b>Power rule:</b> xⁿ → xⁿ⁺¹/(n + 1) + c. Not for 1/x: that gives ln x.</li>
<li><b>e^(kx)</b> → e^(kx)/k.</li>
<li><b>Check any answer</b> by differentiating it.</li>
<li><b>Cost from MC:</b> integrate, then put in q = 0 and set it equal to the fixed cost.</li>
<li><b>Area from a to b:</b> F(b) − F(a). Below the axis counts as negative.</li>
<li><b>Consumer surplus:</b> area under demand up to q*, minus p*q*.</li>
<li><b>Producer surplus:</b> p*q* minus area under supply.</li>
<li><b>Top limit moves:</b> f(top) × top'. Bottom limit moves: −f(bottom) × bottom'.</li>
<li><b>Out to ∞:</b> 1/xᵖ settles only if p &gt; 1. <b>Down to 0:</b> only if p &lt; 1.</li>
<li><b>Two letters:</b> do the inside first, with the other letter frozen.</li>
</ul>` });
  L.integ = [
    { t: 'Differentiating backwards', h: `
<p>What differentiates to 2x? x² does. So does x² + 7, and x² − 3, because the plain number disappears. So:</p>
<pre>∫ 2x dx = x² + c</pre>
<p>c is "some number, I can't tell which". For powers, run the power rule backwards: <b>add 1 to the power, divide by the new power</b>.</p>
<pre>x³    →  x⁴/4
6x²   →  6x³/3 = 2x³
5     →  5x</pre>
<p>Do sums one piece at a time:</p>
<pre>∫ (6x² + 4x − 5) dx
  = 2x³ + 2x² − 5x + c</pre>
<p><b>You can always check.</b> Differentiate your answer. If you don't get back to the start, something slipped.</p>`,
      q: Q('∫ 8x³ dx = kx⁴ + c. What is k?', 2, 'int', '8/4 = 2. Check: 2x⁴ differentiates to 8x³.') },
    { t: 'Powers in disguise', h: `
<p>Roots and fractions are just powers. Rewrite first, then use the same rule:</p>
<pre>1/x² = x⁻²   →  x⁻¹/(−1) = −1/x
√x   = x^½   →  x^(3/2) ÷ 3/2
              = ⅔ x^(3/2)</pre>
<p>There's <b>one</b> power it fails for. 1/x = x⁻¹ would mean dividing by 0. But you know what differentiates to 1/x:</p>
<pre>∫ 1/x dx = ln x + c   (x > 0)</pre>
<p>And e keeps itself, but divide by whatever multiplies x:</p>
<pre>∫ e^(3x) dx = e^(3x)/3 + c</pre>
<p><b>The trap:</b> multiplying by the 3. That's what differentiating does. Going back, you divide.</p>`,
      q: Q('∫ 6/x³ dx = k/x² + c. What is k?', -3, 'int', '6x⁻³ → 6x⁻²/(−2) = −3x⁻². So k = −3.') },
    { t: 'Finding the c', h: `
<p>Marginal cost is the slope of total cost. So integrate MC and you get cost back, apart from the c.</p>
<pre>MC = 2q + 3
C(q) = q² + 3q + c</pre>
<p>To find c you need one fact. Fixed cost is what you pay at q = 0. If that's 20:</p>
<pre>C(0) = 0 + 0 + c = 20
C(q) = q² + 3q + 20</pre>
<p><b>The trap:</b> thinking c is always the fixed cost. Try MC = e^q with fixed cost 20:</p>
<pre>C(q) = e^q + c
C(0) = 1 + c = 20  →  c = 19</pre>
<p>e⁰ is 1, not 0. So <b>always put q = 0 in</b> instead of guessing.</p>
<p>The same thing works for anything where you know the speed and a starting point, like investment and capital.</p>`,
      q: Q('MC = 6q² and the fixed cost is 15. What is C(2)?', 31, 'int', 'C = 2q³ + 15. At q = 2: 16 + 15 = 31.') },
    { t: 'Area under a curve', h: `
<p>Put numbers on the ∫ and it means <b>area</b> between the curve and the axis:</p>
<pre>∫ from a to b of f dx
   = F(b) − F(a)</pre>
<p>f = 2x from 1 to 3. F = x², so 9 − 1 = 8. It's a shape with sides 2 and 6 and width 2, so (2 + 6)/2 × 2 = 8. Same.</p>
<p>The c's cancel, so leave them out.</p>
<p><b>Below the axis counts as negative.</b> f = 4x − x² is above the axis up to x = 4, then goes under. Slide the right end past 4 in the picture and the total starts to fall.</p>
<p>Two small rules: swapping a and b flips the sign, and you can split an area at any point in the middle.</p>
<p><b>The trap:</b> F(b) − F(a) with a negative a. Put it in brackets.</p>`,
      q: Q('What is the area under 3x² from 0 to 2?', 8, 'int', 'F = x³. 2³ − 0³ = 8.') },
    { t: 'Consumer surplus', h: `
<p>Some people would have paid more than the price. Add up what each of them saved and you get <b>consumer surplus</b>: the area under demand but above the price.</p>
<pre>CS = area under demand to q*
     − p* × q*</pre>
<p>Demand p = 30 − 3q, price 12. First find q*: 30 − 3q = 12, so q* = 6.</p>
<pre>area:  30q − 1.5q²  at 6 = 126
paid:  12 × 6 = 72
CS  =  54</pre>
<p>It's a triangle, so check: ½ × 6 × (30 − 12) = 54.</p>
<p>When demand is a curve there's no triangle, so you need the integral. p = 24/√q at price 8: q* = 9, the area is 48√9 = 144, and CS = 144 − 72 = 72.</p>
<p><b>Producer surplus</b> is the mirror image: p*q* minus the area under supply.</p>
<p><b>The trap:</b> stopping at the area. They still had to pay.</p>`,
      q: Q('Demand is p = 10 − q and the price is 4. What is consumer surplus?', 18, 'int', 'q* = 6. The triangle is ½ × 6 × (10 − 4) = 18.') },
    { t: 'When the end moves', h: `
<p>G(b) is the area under f from 0 to b. Push b along a tiny bit. You add a thin strip of height f(b). So:</p>
<pre>top end moves:     f(b)
bottom end moves: −f(a)</pre>
<p>The bottom one is minus because you're cutting a strip <b>off</b>.</p>
<p>So differentiating an integral just undoes it. That's half of the <b>fundamental theorem of calculus</b>.</p>
<p>If the end is itself a function of t, use the chain rule as well:</p>
<pre>∫ from 0 to t² of (3x + 1) dx
slope in t = (3t² + 1) × 2t</pre>
<p>Put t² in for x, then multiply by its slope, 2t. No integrating needed.</p>
<p>If t is <b>also inside</b> f, that's a third route: add ∫ of f's partial in t. The whole thing is called the <b>Leibniz rule</b>.</p>`,
      q: Q('G(t) = ∫ from 0 to t² of (x + 1) dx. What is G\'(2)?', 20, 'int', 'Put in x = t² = 4: 4 + 1 = 5. Times the slope of t², which is 4: 20.') },
    { t: 'Going on for ever', h: `
<p>Can a shape with no end have a finite area? Yes, if it thins out fast enough. Stop at b, then let b grow:</p>
<pre>1/x² from 1 to b:  1 − 1/b
b → ∞:             1</pre>
<pre>1/x from 1 to b:   ln b
b → ∞:             ∞</pre>
<p>They look similar, but 1/x is just too fat. <b>Out to infinity, 1/xᵖ settles only if p &gt; 1.</b></p>
<p>Near 0, where they shoot up, it's the other way round: <b>only if p &lt; 1</b>. 1/√x from 0 to 1 is 2√1 = 2. Fine.</p>
<p>It's how you value money that never stops: £100 a year at 5%, paid all the time, is the area under 100e^(−0.05t), which is 100/0.05 = £2,000.</p>
<p><b>The trap:</b> going straight through a blow-up. 1/x² from −1 to 1 seems to give −2. But the curve is always positive! Split it at 0 and each half is infinite.</p>`,
      q: Q('What is the area under 4/x² from 1 to ∞?', 4, 'int', 'F = −4/x. At ∞ it\'s 0, at 1 it\'s −4. So 0 − (−4) = 4.') },
    { t: 'Two letters', h: `
<p>Work from the inside out. Like partials, the other letter is <b>frozen</b>.</p>
<pre>∫ y from 0 to 1
  ∫ x from 0 to 2  (x + 3y) dx dy</pre>
<p>Inside first. x moves, y is just a number:</p>
<pre>x²/2 + 3yx,  from x = 0 to 2
= 2 + 6y</pre>
<p>Then the outside:</p>
<pre>2y + 3y²,  from y = 0 to 1
= 5</pre>
<p>That's a volume under a sheet, instead of an area under a line.</p>
<p>On a rectangle like this you can do them in either order and get the same thing (<b>Fubini's theorem</b>). Pick the easier one.</p>
<p><b>The trap:</b> the inside answer still has a y in it. If it still has an x, you've forgotten to put the ends in.</p>`,
      q: Q('Integrate 4xy, with x from 0 to 2 and y from 0 to 1. What do you get?', 4, 'int', 'Inside: 2x²y from 0 to 2 is 8y. Outside: 4y² from 0 to 1 is 4.') },
  ];

  const ex = c => c === 1 ? 'e^x' : `e^(${terms([[c, 'x']])})`;
  const poly = cs => ({ f: x => cs.reduce((s, c, i) => s + c * x ** i, 0), s: (v = 'x') => terms(cs.map((c, i) => [c, i ? v + SUP[i] : '']).reverse()) });
  // An integral with whole-number answers: pick the antiderivative (no constant), then differentiate it.
  const pair = (hi = 3, lo = -4, up = 5) => { let A; do A = [0, ri(lo, up), ri(lo, up), hi > 2 ? ri(-1, 2) : 0]; while (!A[2] && !A[3]); return { P: poly(A), p: poly([A[1], 2 * A[2], 3 * A[3]]) }; };
  skill('integ', 'it_rule', 'What goes in front?', () => {
    const t = ri(0, 4); let a, s, r, ans, f, G, w, how;
    if (t === 0) { const n = ri(2, 4), k = nz(-4, 5); a = k * (n + 1) * pick([1, 1, 2]) / pick([1, 1]); s = `${m(a)}x${SUP[n]}`; r = `kx${SUP[n + 1]}`; ans = F(a, n + 1); f = x => a * x ** n; G = x => x ** (n + 1); w = [a * n, a, F(a, n)]; how = `Power up to ${n + 1}, divide by ${n + 1}`; }
    else if (t === 1) { const n = ri(2, 4); a = nz(-9, 12); s = `${m(a)}/x${SUP[n]}`; r = `k/x${SUP[n - 1]}`; ans = F(0 - a, n - 1); f = x => a / x ** n; G = x => x ** (1 - n); w = [F(a, n - 1), F(0 - a, n + 1), 0 - a * n]; how = `${m(a)}x^(−${n}): add 1 to get −${n - 1}, divide by −${n - 1}`; }
    else if (t === 2) { a = ri(1, 9); s = `${a === 1 ? '' : a}√x`; r = 'kx^(3/2)'; ans = F(2 * a, 3); f = x => a * Math.sqrt(x); G = x => x ** 1.5; w = [F(3 * a, 2), a, F(a, 2)]; how = 'x^½ goes up to 3/2, and dividing by 3/2 is × 2/3'; }
    else if (t === 3) { const c = nz(-4, 5); a = nz(-8, 12); s = `${m(a)}${ex(c)}`; r = `k${ex(c)}`; ans = F(a, c); f = x => a * Math.exp(c * x); G = x => Math.exp(c * x); w = [a * c, a, F(0 - a, c)]; how = `e keeps itself. Divide by the ${m(c)}`; }
    else { a = ri(1, 9); s = `${a}/√x`; r = 'k√x'; ans = F(2 * a); f = x => a / Math.sqrt(x); G = Math.sqrt; w = [F(a, 2), a, 0 - 2 * a]; how = 'x^(−½) goes up to ½, and dividing by ½ doubles it'; }
    return { text: `∫ ${s} dx = ${r} + c. What is k?`, ans, kind: 'frac', wrong: w, steps: [how, `k = ${fr(ans)}`], sim: () => simp(f, 1, 2) / (G(2) - G(1)) };
  });
  skill('integ', 'it_anti', 'Slope and a starting point', () => {
    const { P, p } = pair(), c = nz(-9, 12), T = ri(1, 3), ans = P.f(T) + c + 0;
    return { text: `F'(x) = ${p.s()} and F(0) = ${m(c)}. What is F(${T})?`, ans, kind: 'int', wrong: [P.f(T), p.f(T) + c, p.f(T), ans - 2 * c], steps: [`Integrate: F = ${P.s()} + c`, `F(0) = ${m(c)}, so c = ${m(c)}`, `F(${T}) = ${m(P.f(T))} ${c < 0 ? '−' : '+'} ${Math.abs(c)} = ${m(ans)}`], sim: () => c + simp(p.f, 0, T) };
  });
  skill('integ', 'it_cost', 'Cost from marginal cost', () => {
    const fc = 5 * ri(2, 12);
    if (Math.random() < .35) { const a = ri(1, 6), k = pick([1, 1, 2]), b = ri(1, 6), A = a * k; return { text: `MC = ${terms([[A, k === 1 ? 'e^q' : `e^(${k}q)`], [b, '']])} and the fixed cost is ${fc}. Then C(q) = ${terms([[a, k === 1 ? 'e^q' : `e^(${k}q)`], [b, 'q']])} + c. What is c?`, ans: fc - a, kind: 'int', wrong: [fc, fc + a, fc - A - b], steps: [`At q = 0, e⁰ = 1, so C(0) = ${a} + c`, `That has to be ${fc}, so c = ${fc - a}`], sim: () => { const q = 1.3; return fc + simp(x => A * Math.exp(k * x) + b, 0, q) - a * Math.exp(k * q) - b * q; } }; }
    const a = ri(0, 2), b = ri(a ? -3 : 1, 5), c = ri(b < 0 ? 5 : 1, 12), T = ri(2, 5), P = poly([0, c, b, a]), p = poly([c, 2 * b, 3 * a]), ans = P.f(T) + fc;
    return { text: `MC = ${p.s('q')} and the fixed cost is ${fc}. What is the total cost of making ${T}?`, ans, kind: 'int', wrong: [P.f(T), p.f(T) + fc, p.f(T) * T + fc], steps: [`Integrate: C = ${P.s('q')} + c`, `C(0) = ${fc}, so c = ${fc}`, `C(${T}) = ${P.f(T)} + ${fc} = ${ans}`], sim: () => fc + simp(p.f, 0, T) };
  });
  skill('integ', 'it_area', 'Areas', () => {
    if (Math.random() < .3) { const e = Math.random() < .5, k = ri(1, 6); if (e) { const c = pick([1, 2]), b = ri(1, 2), v = k / c * (Math.exp(c * b) - 1); return { text: `What is ∫ from 0 to ${b} of ${k === 1 ? '' : k}${ex(c)} dx? (e = 2.71828)`, ans: v, kind: 'num', tol: Math.max(.01, v * .006), wrong: [k / c * Math.exp(c * b), k * c * (Math.exp(c * b) - 1), k * (Math.exp(b) - 1)], steps: [`F = ${c === 1 ? (k === 1 ? '' : k) : F(k, c) + ' × '}${ex(c)}`, `At ${b}, minus at 0 (where e⁰ = 1)`, `${F(k, c)} × (e^${c * b} − 1) = ${dec(v)}`], sim: () => simp(x => k * Math.exp(c * x), 0, b) }; }
      const a = ri(1, 3), r = ri(2, 5), v = k * Math.log(r); return { text: `∫ from ${a} to ${a * r} of ${k}/x dx = k ln ${r}. What is k?`, ans: k, kind: 'int', wrong: [k * r, k * a, k * r * a], steps: [`F = ${k === 1 ? '' : k + ' '}ln x`, `${k} × (ln ${a * r} − ln ${a}) = ${k} ln(${a * r}/${a}) = ${k} ln ${r}`], sim: () => simp(x => k / x, a, a * r, 2000) / Math.log(r) }; }
    const { P, p } = pair(), a = ri(-2, 2), b = a + ri(1, 3), ans = P.f(b) - P.f(a) + 0;
    return { text: `What is ∫ from ${m(a)} to ${m(b)} of (${p.s()}) dx?`, ans, kind: 'int', wrong: [P.f(b) + P.f(a), P.f(b), p.f(b) - p.f(a), 0 - ans], steps: [`F = ${P.s()}`, `F(${m(b)}) = ${m(P.f(b) + 0)} and F(${m(a)}) = ${m(P.f(a))}`, `${m(P.f(b))} − ${br(P.f(a) + 0)} = ${m(ans)}`], sim: () => simp(p.f, a, b) };
  });
  skill('integ', 'it_cs', 'Consumer and producer surplus', () => {
    const t = ri(0, 2);
    if (t === 1) { const r = ri(2, 6), P = ri(2, 9), k = P * r, q = r * r, ar = 2 * k * r; return { text: `Demand is p = ${k}/√q and the price is ${P}. What is consumer surplus?`, ans: ar - P * q, kind: 'int', wrong: [ar, P * q / 2, ar + P * q], steps: [`${k}/√q = ${P}, so √q = ${r} and q* = ${q}`, `Area: ${2 * k}√q at ${q} = ${ar}`, `Minus what they pay, ${P} × ${q} = ${P * q}: ${ar - P * q}`], sim: () => simp(u => 2 * k, 0, r) - P * q }; } // with q = u², dq = 2u du
    const b = pick([1, 2, 3, 4]), q = b % 2 ? 2 * ri(1, 5) : ri(2, 9), P = ri(3, 20), tri = b * q * q / 2;
    if (!t) { const a = P + b * q; return { text: `Demand is p = ${a} − ${b === 1 ? '' : b}q and the price is ${P}. What is consumer surplus?`, ans: tri, kind: 'int', wrong: [2 * tri, tri + P * q, P * q], steps: [`${a} − ${b === 1 ? '' : b}q = ${P}, so q* = ${q}`, `Area under demand ${tri + P * q}, minus the ${P * q} they pay`, `${tri}. (Triangle: ½ × ${q} × ${a - P})`], sim: () => simp(x => a - b * x, 0, q) - P * q }; }
    const c = ri(1, 9), top = c + b * q; return { text: `Supply is p = ${c} + ${b === 1 ? '' : b}q and the price is ${top}. What is producer surplus?`, ans: tri, kind: 'int', wrong: [2 * tri, tri + c * q, top * q], steps: [`${c} + ${b === 1 ? '' : b}q = ${top}, so q* = ${q}`, `They get ${top} × ${q} = ${top * q}. Area under supply: ${top * q - tri}`, `${tri}. (Triangle: ½ × ${q} × ${top - c})`], sim: () => top * q - simp(x => c + b * x, 0, q) };
  });
  skill('integ', 'it_move', 'When the end moves', () => {
    const a = nz(-3, 5), b = ri(-5, 6), sq = Math.random() < .4, f = x => a * (sq ? x * x : x) + b, T = ri(1, 3), E = pick([{ s: 't', f: t => t, d: () => 1 }, { s: 't²', f: t => t * t, d: t => 2 * t }, (k => ({ s: `${k}t`, f: t => k * t, d: () => k }))(ri(2, 3)), (k => ({ s: `t + ${k}`, f: t => t + k, d: () => 1 }))(ri(1, 4))]), low = Math.random() < .35, c = low ? ri(10, 20) : 0, e = E.f(T), h = f(e), ans = (low ? -1 : 1) * h * E.d(T) + 0, G = t => low ? simp(f, E.f(t), c) : simp(f, 0, E.f(t));
    return { text: `G(t) = ∫ from ${low ? E.s : 0} to ${low ? c : E.s} of (${terms([[a, sq ? 'x²' : 'x'], [b, '']])}) dx. What is G'(${T})?`, ans, kind: 'int', wrong: [h, 0 - ans, f(T), h * (E.d(T) + 1)], steps: [`At t = ${T} the ${low ? 'bottom' : 'top'} end is ${e}, and its slope is ${E.d(T)}`, `f(${e}) = ${m(h)}`, `${low ? 'Bottom end, so minus: −' : ''}${br(h)} × ${E.d(T)} = ${m(ans)}`], sim: () => (G(T + 1e-3) - G(T - 1e-3)) / 2e-3 };
  });
  skill('integ', 'it_inf', 'Areas with no end', () => {
    const t = ri(0, 2), k = ri(1, 12);
    if (t === 0) { const p = ri(2, 4), a = ri(1, 3), ans = F(k, (p - 1) * a ** (p - 1)); return { text: `What is the area under ${k}/x${SUP[p]} from ${a} to ∞?`, ans, kind: 'num', wrong: [k, F(k, a ** p), F(k, p * a ** (p - 1)), F(k, p + 1)], steps: [`F = −${k % (p - 1) ? `${F(k, p - 1)} × 1` : k / (p - 1)}/x${SUP[p - 1]}, which goes to 0 at ∞`, `0 − F(${a}) = ${ans}`], sim: () => simp(u => k * u ** (p - 2), 0, 1 / a) }; } // with u = 1/x
    if (t === 1) { const r = pick([.02, .04, .05, .1, .2, .5]), A = 10 * k; return { text: `You get £${A} a year, paid all the time, for ever, at a ${dec(r * 100)}% interest rate. The value now is the area under ${A}e^(−${r}t) from 0 to ∞. What is it, in £?`, ans: Math.round(A / r), kind: 'int', wrong: [A * r, A / r / 2, A * (1 + r)].map(Math.round), steps: [`F = −${A}/${r} × e^(−${r}t), which goes to 0 at ∞`, `0 − (−${A}/${r}) = ${Math.round(A / r)}`], sim: () => simp(x => A * Math.exp(-r * x), 0, 40 / r, 4000) }; }
    const r = ri(1, 5); return { text: `What is the area under ${k}/√x from 0 to ${r * r}?`, ans: 2 * k * r, kind: 'int', wrong: [k * r, F(k, r), 2 * k * r * r], steps: [`F = ${2 * k}√x. It's fine at 0, even though ${k}/√x isn't`, `${2 * k} × ${r} − 0 = ${2 * k * r}`], sim: () => simp(() => 2 * k, 0, r) }; // with x = u²
  });
  const PW = [['1/√x', .5], ['1/x', 1], ['1/x²', 2], ['1/x³', 3], ['1/x^1.1', 1.1], ['1/x^0.9', .9], ['1/x^(3/2)', 1.5], ['1/x^(1/3)', 1 / 3]];
  skill('integ', 'it_conv', 'Finite or infinite?', () => {
    if (Math.random() < .15) { const n = pick([1, 2]), a = ri(1, 3); return { text: `What is the area under 1/x² from −${a} to ${n}?`, options: ['Finite', 'Infinite'], ans: 1, kind: 'choice', steps: ['It blows up at 0, in the middle, so split it there', '1/x² near 0 is infinite (p = 2 isn\'t under 1)', 'Going straight through would give a negative number for a positive curve'] }; }
    const [s, p] = pick(PW), inf = Math.random() < .5, k = ri(1, 9), fin = inf ? p > 1 : p < 1;
    return { text: `The area under ${s.replace('1', k)} ${inf ? 'from 1 to ∞' : 'from 0 to 1'}: finite or infinite?`, options: ['Finite', 'Infinite'], ans: fin ? 0 : 1, kind: 'choice', tail: [x => k / x ** p, inf ? 2 : .5], steps: [`The power is ${dec(p, 2)}`, inf ? 'Out to infinity you need a power over 1' : 'Down to 0 you need a power under 1', fin ? 'Finite' : p === 1 ? 'Exactly 1 gives ln, which never settles: infinite' : 'Infinite'] };
  });
  skill('integ', 'it_dbl', 'Two letters', () => {
    const X = ri(1, 3), Y = ri(1, 3), a = ri(1, 6), b = ri(1, 6), t = ri(0, 2), x0 = Math.random() < .3 ? 1 : 0, x1 = x0 + X, dx = x1 - x0, x2 = (x1 * x1 - x0 * x0), z = [(x, y) => a * x + b * y, (x, y) => a * x * y, (x, y) => a * x * x + b * y][t], s = [terms([[a, 'x'], [b, 'y']]), terms([[a, 'xy']]), terms([[a, 'x²'], [b, 'y']])][t];
    const x3 = x1 ** 3 - x0 ** 3, half = Math.random() < .3, [c0, c1] = [[F(a * x2, 2), F(b * dx)], [F(0), F(a * x2, 2)], [F(a * x3, 3), F(b * dx)]][t], ans = half ? c0.add(c1.mul(Y)) : c0.mul(Y).add(c1.mul(F(Y * Y, 2))), inner = [c0, c1].map((c, i) => c.n ? `${i && c.toString() === '1' ? '' : c}${i ? (c.d > 1 ? ' y' : 'y') : ''}` : '').filter(Boolean).join(' + ');
    return { text: half ? `Integrate ${s} in x only, from ${x0} to ${x1}. What is the answer when y = ${Y}?` : `Integrate ${s}, with x from ${x0} to ${x1} and y from 0 to ${Y}. What do you get?`, ans, kind: 'num', wrong: half ? [c0, c1.mul(Y), z(x1, Y)] : [c0.add(c1.mul(Y)), c0.mul(Y).add(c1.mul(Y * Y)), z(x1, Y)], steps: [`Inside, with y frozen: ${inner}`, half ? `At y = ${Y}: ${ans}` : `Then in y from 0 to ${Y}: ${ans}`], sim: () => half ? simp(x => z(x, Y), x0, x1) : simp(x => simp(y => z(x, y), 0, Y, 20), x0, x1, 20) };
  });

  const EG = [[2, 1, 0], [1, 3, 1], [0, 2, 1]];
  g.PIC.PICS.inv = {
    'Cross out, then sign': { try: 'Pick any spot. The four bright numbers are all you need. Move one step sideways or down and the sign flips.',
      ctl: [{ label: 'Row', opts: ORD, val: 0 }, { label: 'Column', opts: ORD, val: 1 }],
      draw: ([i, j]) => { const X = c => 110 + c * 60, Y = r => 50 + r * 50, s = less(EG, i, j), cell = (r, c) => { const off = r === i || c === j; return `<text x="${X(c)}" y="${Y(r)}" text-anchor="middle" fill="var(--${off ? 'mut' : 'acc'})" style="font-size:24px;font-weight:700">${EG[r][c]}</text>`; };
        return [svg(EG.map((r, a) => r.map((_, b) => cell(a, b)).join('')).join('') + ln(X(0) - 30, Y(i) - 8, X(2) + 30, Y(i) - 8, 'var(--hot)', 2) + ln(X(j), Y(0) - 32, X(j), Y(2) + 14, 'var(--hot)', 2), `The 3 by 3 matrix with row ${i + 1} and column ${j + 1} crossed out`),
          `Cofactor ${m(cof(EG, i, j))}`, `Left over: ${two(s)} = ${m(det(s))}. The sign for ${spot(i, j)} is ${sgn(i, j) > 0 ? 'plus, so it stays' : 'minus, so flip it'}.`]; } },
  };
  g.PIC.PICS.integ = {
    'Area under a curve': { try: 'Slide the end from 1 to 6. The total climbs until 4, then the part under the axis eats into it. At 6 the two cancel completely.',
      ctl: [{ label: 'Area from 0 to', min: 1, max: 6, val: 3, unit: '' }],
      draw: ([b]) => { const f = x => 4 * x - x * x, X = x => 24 + x * 48, Y = v => 58 - v * 10, area = (p, q, c) => `<path d="M${X(p)} ${Y(0)}${Array.from({ length: 41 }, (_, i) => { const x = p + (q - p) * i / 40; return `L${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`; }).join('')}L${X(q)} ${Y(0)}Z" fill="${c}" opacity=".35"/>`, T = F(6 * b * b - b ** 3, 3);
        return [svg(area(0, Math.min(b, 4), 'var(--acc)') + (b > 4 ? area(4, b, 'var(--hot)') : '') + ln(X(0), Y(0), X(6.2), Y(0), 'var(--line)', 1) + curve(f, 0, 6, X, Y, 'var(--acc)') + txt(X(4) + 6, Y(0) - 6, '4') + txt(12, 176, 'f = 4x − x²'), 'The curve 4x minus x squared, shaded from 0 to a movable end'),
          `Total: ${T.d === 1 ? T : `${T} ≈ ${dec(T.v, 2)}`}`, b <= 4 ? `2b² − b³/3 at b = ${b}. All of it is above the axis.` : `Up to 4 it's 32/3 ≈ 10.67. After that the orange part counts as minus.`]; } },
  };

  // ================================================================ Maths B: difference equations
  after('integ', { id: 'dyn', mod: 'Maths B', name: 'Step by Step', tag: 'This year depends on last year',
    lesson: `
<ul>
<li><b>Difference equation:</b> next period's x (xₜ₊₁) written in terms of this period's (xₜ).</li>
<li><b>Steady state x*:</b> put the same x on both sides. For xₜ₊₁ = axₜ + b it's b/(1 − a).</li>
<li><b>Formula:</b> xₜ = x* + aᵗ(x₀ − x*). The gap is multiplied by a each time.</li>
<li><b>a = 1:</b> xₜ = x₀ + bt. No steady state, unless b = 0.</li>
<li><b>Stable:</b> only if a is between −1 and 1. Minus a swings from side to side.</li>
<li><b>Debt:</b> dₜ₊₁ = (1 + r)dₜ − c. Level at c/r, and unstable.</li>
<li><b>Curved:</b> look at xₜ₊₁ − xₜ. Positive means up, negative means down.</li>
<li><b>Solow, with output k^α:</b> k* = (s/δ)^(1/(1 − α)).</li>
</ul>` });
  L.dyn = [
    { t: 'One step at a time', h: `
<p>You have x this year. A rule tells you next year's. Write this year's as xₜ and next year's as xₜ₊₁:</p>
<pre>xₜ₊₁ = ½xₜ + 6,   start at x = 4</pre>
<p>Just keep feeding the answer back in:</p>
<pre>½ × 4  + 6 = 8
½ × 8  + 6 = 10
½ × 10 + 6 = 11
½ × 11 + 6 = 11.5</pre>
<p>That's a <b>difference equation</b>. "Solving" it means a formula for year t that skips the steps in between.</p>
<p>If the rule reaches back two years, it's called second order. These are all first order.</p>
<p>Look at the numbers: they rise, but by less each time. They're heading somewhere.</p>`,
      q: Q('xₜ₊₁ = 2xₜ − 3, starting at x = 5. What is x after two steps?', 11, 'int', '2 × 5 − 3 = 7, then 2 × 7 − 3 = 11.') },
    { t: 'Where it stops moving', h: `
<p>If x ever hits a value where next year is the same as this year, it stays for good. That's the <b>steady state</b>, x*. Find it by putting x* on both sides:</p>
<pre>x* = ½x* + 6
½x* = 6
x* = 12</pre>
<p>Check: ½ × 12 + 6 = 12. It doesn't move.</p>
<p>In general, for xₜ₊₁ = axₜ + b:</p>
<pre>x* = b/(1 − a)</pre>
<p><b>The trap:</b> dividing by a − 1 instead. If you forget which, don't use the formula. Put x* on both sides, it takes ten seconds.</p>
<p>And finding x* does <b>not</b> tell you whether you ever get there. That's two pages on.</p>`,
      q: Q('xₜ₊₁ = 0.8xₜ + 10. What is the steady state?', 50, 'int', '0.2x* = 10, so x* = 50.') },
    { t: 'The gap shrinks', h: `
<p>Same example, x* = 12. This time write down how far away you are:</p>
<pre>x:    4    8    10   11
gap: −8   −4   −2   −1</pre>
<p>The gap halves every time. It's multiplied by <b>a</b>. So after t steps it's aᵗ times the first gap:</p>
<pre>xₜ = x* + aᵗ(x₀ − x*)
xₜ = 12 − 8 × (½)ᵗ</pre>
<p>You can be asked to <b>derive</b> it. Write out the steps and watch b pile up:</p>
<pre>x₁ = ax₀ + b
x₂ = a²x₀ + ab + b
xₜ = aᵗx₀ + b(1 + a + ... )</pre>
<p>The bracket has t terms and is a geometric series: (1 − aᵗ)/(1 − a). Tidy up and you get the formula above.</p>
<p><b>The trap:</b> aᵗx₀ + x*. It's the <b>gap</b> that gets multiplied, not x₀.</p>`,
      q: Q('xₜ₊₁ = ½xₜ + 6, starting at 4. What is x after 5 steps?', 11.75, 'num', '12 − 8 × (½)⁵ = 12 − 8/32 = 11.75.') },
    { t: 'Settle or run away', h: `
<p>Everything depends on aᵗ. Does it die out or blow up?</p>
<pre>a between 0 and 1:   creeps in
a between −1 and 0:  swings in
a above 1:           runs away
a below −1:          swings wider
a = −1:              just flips</pre>
<p>So x* is <b>stable</b> only when a is between −1 and 1. It doesn't matter where you start: for these straight-line rules it's stable from anywhere, called <b>globally</b> stable.</p>
<p>b has nothing to do with it. b moves <b>where</b> x* is. a decides <b>whether</b> you get there.</p>
<p>Try different a's in the picture. The steady state is 4 every time.</p>
<p><b>The trap:</b> a steady state that exists but that you never reach. xₜ₊₁ = 2xₜ − 1 has x* = 1. Start at 1.01 and you're off to infinity.</p>`,
      q: MC('xₜ₊₁ = −0.6xₜ + 8. What happens?', ['Creeps to 5', 'Swings to 5', 'Runs away'], 1, 'x* = 8/1.6 = 5. a is between −1 and 0, so it swings either side and settles.') },
    { t: 'When a is exactly 1', h: `
<p>xₜ₊₁ = xₜ + 3. Put x* on both sides and you get 0 = 3. That's never true, so there's <b>no steady state</b>. It just adds 3 every time:</p>
<pre>xₜ = x₀ + 3t</pre>
<p>If b is 0 as well, xₜ₊₁ = xₜ. Nothing ever moves, so <b>every</b> x is a steady state.</p>
<p>Be careful with that second one. None of them is stable: get pushed away a little and you stay pushed. Nothing pulls you back.</p>
<p>It's also the case where the usual formula breaks, because 1 − a = 0 is on the bottom. So <b>check for a = 1 first</b>.</p>`,
      q: Q('xₜ₊₁ = xₜ − 4, starting at 50. What is x after 10 steps?', 10, 'int', '50 − 4 × 10 = 10.') },
    { t: 'Debt', h: `
<p>You owe d. Interest adds r of it, and you pay back c each year:</p>
<pre>dₜ₊₁ = (1 + r)dₜ − c</pre>
<p>Owe 100 at 5% and pay 4: next year it's 105 − 4 = 101. It's growing, even though you're paying.</p>
<p>What keeps it level? Paying exactly the interest, 5. Turn that round and the steady state is:</p>
<pre>d* = c/r = 4/0.05 = 80</pre>
<p>Now a = 1.05, which is <b>above 1</b>. So it's unstable:</p>
<ul>
<li>Start above 80 and debt grows for ever.</li>
<li>Start below 80 and you pay it all off.</li>
</ul>
<p>So d* isn't where debt is heading. It's a <b>cliff edge</b>: the most you can owe and still cope with paying 4 a year.</p>`,
      q: Q('Debt is 200 and the interest rate is 3%. What payment keeps it level?', 6, 'int', 'Exactly the interest: 3% of 200 = 6.') },
    { t: 'Rules that curve', h: `
<p>xₜ₊₁ = 3√xₜ isn't a straight line, so there's no formula. Two questions still work. <b>Where does it stop?</b></p>
<pre>x = 3√x  →  √x = 3 or x = 0
x* = 9  and  x* = 0</pre>
<p><b>Which way does it go?</b> Test a number in each gap:</p>
<pre>x = 1:   3√1 = 3     goes up
x = 16:  3√16 = 12   goes down</pre>
<p>Below 9 it goes up, above 9 it goes down. The arrows point <b>in</b>, so 9 is stable. They point <b>away</b> from 0, so 0 is unstable.</p>
<p>That drawing, xₜ₊₁ − xₜ with arrows, is a <b>phase diagram</b>.</p>
<p>Compare xₜ₊₁ = xₜ². Steady states 0 and 1. From 0.9 you fall to 0, from 1.1 you run away. So 0 is stable, but only if you start <b>close enough</b>: <b>locally</b> stable.</p>
<p><b>The trap:</b> arrows can fool you if x jumps right over x*. With xₜ₊₁ = −2xₜ they point in, but it swings wider and wider.</p>`,
      q: MC('xₜ₊₁ = 4√xₜ and x is 25 now. What happens next?', ['Goes up', 'Goes down', 'Stays'], 1, '4 × 5 = 20, which is less than 25. It\'s heading for 16.') },
    { t: 'The Solow model', h: `
<p>A country's machines, k. Each year it saves a share s of output and that becomes new machines. A share δ wears out:</p>
<pre>kₜ₊₁ = kₜ + s f(kₜ) − δkₜ</pre>
<p>It stops growing when new machines just replace the worn-out ones: s f(k) = δk. With f(k) = √k:</p>
<pre>s√k = δk
√k = s/δ
k* = (s/δ)²</pre>
<p>Save 30%, lose 10%: √k = 3, so k* = 9 and output is 3.</p>
<p>In general, with output k^α:</p>
<pre>k* = (s/δ)^(1/(1 − α))</pre>
<p>It's stable: below k*, saving wins and k grows. Above it, wear and tear wins.</p>
<p>So saving more makes a country <b>richer</b>, but it doesn't make it grow for ever. That's the big idea, and you'll see it in macro.</p>`,
      q: Q('Output is √k, s = 0.2 and δ = 0.05. What is k*?', 16, 'int', '√k = 0.2/0.05 = 4, so k* = 16.') },
  ];
  const rule = (a, b) => `xₜ₊₁ = ${terms([[a, 'xₜ'], [b, '']])}`, run = (f, x, n) => { for (let i = 0; i < n; i++) x = f(x); return x; };
  skill('dyn', 'dy_step', 'One step at a time', () => {
    const a = pick([-3, -2, -1, 2, 3, .5, .5]), n = a === .5 ? 2 : ri(2, 3), b = nz(-6, 9), B = a === .5 ? 2 * b : b, x = (z => { let v; do v = a === .5 ? 4 * ri(1, 10) : ri(-3, 6); while (v === z); return v; })(B / (1 - a)), f = v => a * v + B, seq = [x]; for (let i = 0; i < n; i++) seq.push(f(seq[i]) + 0);
    return { text: `${rule(a, B)}, starting at x = ${m(x)}. What is x after ${n} steps?`, ans: seq[n], kind: 'int', wrong: [seq[n - 1], f(seq[n]), a * n * x + B], steps: seq.slice(1).map((v, i) => `${m(a)} × ${br(seq[i])} ${B < 0 ? '−' : '+'} ${Math.abs(B)} = ${m(v)}`), sim: () => { let p = 0; for (let i = 0; i < n; i++) p += a ** i; return a ** n * x + B * p; } };
  });
  skill('dyn', 'dy_ss', 'Find the steady state', () => {
    const a = pick([-3, -2, -1, 2, 3, 4, .5, .2, .8, .75, .9, -.5]), s = nz(-12, 20) * (a % 1 ? 5 : 1), b = +((1 - a) * s).toFixed(6);
    return { text: `${rule(a, b)}. What is the steady state?`, ans: s, kind: 'int', wrong: [0 - s, b, +(b / a).toFixed(3)], steps: ['Same x on both sides', `${terms([[+(1 - a).toFixed(4), 'x']])} = ${m(b)}`, `x = ${m(s)}`], sim: () => { let lo = -500, hi = 500; const g = v => (a * v + b - v) * (a < 1 ? 1 : -1); for (let i = 0; i < 60; i++) { const c = (lo + hi) / 2; if (g(c) > 0) lo = c; else hi = c; } return lo; } };
  });
  skill('dyn', 'dy_form', 'Jump to year t', () => {
    if (Math.random() < .2) { const b = nz(-6, 9), x = ri(10, 90), t = ri(8, 30); return { text: `${rule(1, b)}, starting at ${x}. What is x after ${t} steps?`, ans: x + b * t, kind: 'int', wrong: [x + b, x - b * t, b * t], steps: ['a = 1, so it just adds the same thing every time', `${x} + ${t} × ${br(b)} = ${m(x + b * t)}`], sim: () => run(v => v + b, x, t) }; }
    const a = pick([.5, .5, 2, 3, -1, -2, .1]), t = a === 3 ? ri(3, 4) : a === .1 ? ri(2, 3) : ri(4, 6), s = ri(-5, 20), gap = nz(-6, 6) * (a === .5 ? 8 : a === .1 ? 10 : 1), b = +((1 - a) * s).toFixed(6), ans = s + a ** t * gap;
    return { text: `${rule(a, b)}, starting at ${m(s + gap)}. What is x after ${t} steps?`, ans: +ans.toFixed(8), kind: 'num', tol: Math.max(.0006, Math.abs(ans) * .0002), wrong: [a ** t * (s + gap) + s, s - a ** t * gap, s + a * t * gap], steps: [`Steady state: ${m(s)}. The first gap is ${m(gap)}`, `Gap after ${t} steps: ${m(gap)} × ${br(a)}^${t} = ${m(dec(gap * a ** t, 5))}`, `${m(s)} ${a ** t * gap < 0 ? '−' : '+'} ${dec(Math.abs(gap * a ** t), 5)} = ${m(dec(ans, 5))}`], sim: () => run(v => a * v + b, s + gap, t) };
  });
  const ENDS = ['Settles at the steady state', 'Runs away from it', 'Flips between two values'];
  skill('dyn', 'dy_stab', 'Settle or run away?', () => {
    const a = pick([.5, .9, -.5, -.8, .2, -.3, 2, 1.1, 1.5, -1.2, -2, -3, -1, -1]), s = ri(-9, 12), b = +((1 - a) * s).toFixed(6), x = s + nz(-5, 5), ans = a === -1 ? 2 : Math.abs(a) < 1 ? 0 : 1;
    return { text: `${rule(a, b)}, starting at ${m(x)}. What happens in the long run?`, options: ENDS, ans, kind: 'choice', it: [a, b, x, s], steps: [`Steady state ${m(s)}, and you don't start there`, `The gap is multiplied by ${m(a)} each time`, ans === 2 ? 'Same size, sign flips: it goes back and forth for ever' : ans ? 'That makes it bigger' : `That makes it smaller${a < 0 ? ', swinging from side to side' : ''}`] };
  });
  skill('dyn', 'dy_debt', 'Debt', () => {
    const r = pick([2, 4, 5, 10]), t = ri(0, 2), k = ri(2, 12), d = 100 * k, int = r * k;
    if (t === 0) return { text: `Debt is ${d} and the interest rate is ${r}%. What yearly payment keeps it level?`, ans: int, kind: 'int', wrong: [int * 2, d / r, r], steps: [`Pay exactly the interest: ${r}% of ${d} = ${int}`], sim: () => d * (1 + r / 100) - d };
    if (t === 1) return { text: `You pay ${int} a year and the interest rate is ${r}%. Above what debt will it grow for ever?`, ans: d, kind: 'int', wrong: [int * (1 + r / 100), int * r, d / 2], steps: [`Level when the interest equals the payment: ${r / 100} × d = ${int}`, `d = ${int}/${r / 100} = ${d}`, `1 + r is above 1, so it's unstable: over ${d} it grows, under it you pay it off`], sim: () => { let lo = 0, hi = 1e5; for (let i = 0; i < 50; i++) { const c = (lo + hi) / 2; if (c * (1 + r / 100) - int > c) hi = c; else lo = c; } return lo; } };
    let c; do c = ri(1, 60); while (c === int); const one = d * (1 + r / 100) - c, two2 = one * (1 + r / 100) - c; return { text: `You owe ${d} at ${r}% and pay ${c} at the end of each year. How much do you owe after 2 years?`, ans: +two2.toFixed(6), kind: 'num', tol: .02, wrong: [one, d + 2 * int - 2 * c, d * (1 + r / 100) ** 2 - c], steps: [`Year 1: ${d} × ${1 + r / 100} − ${c} = ${dec(one)}`, `Year 2: ${dec(one)} × ${1 + r / 100} − ${c} = ${dec(two2)}`, c < int ? 'You pay less than the interest, so it grows' : 'You pay more than the interest, so it falls'], sim: () => c / (r / 100) + (1 + r / 100) ** 2 * (d - c / (r / 100)) };
  });
  skill('dyn', 'dy_curve', 'Rules that curve', () => {
    const k = ri(2, 6), t = Math.random() < .6;
    if (Math.random() < .4) return { text: `xₜ₊₁ = ${k}√xₜ, starting at ${ri(1, 60)}. Where does it end up?`, ans: k * k, kind: 'int', wrong: [k, 2 * k, 0, k ** 3], steps: [`Steady state: x = ${k}√x, so √x = ${k} (or x = 0)`, `Below ${k * k} it goes up, above it goes down. So it heads for ${k * k}`], sim: () => run(v => k * Math.sqrt(v), 7, 80) };
    const s = t ? k * k : k, x = t ? pick([1, 4, 9, 16, 25, 36, 49, k * k]) : pick([ri(1, 2 * k), ri(1, 2 * k), k]), nx = t ? k * Math.sqrt(x) : x * x / k, ans = Math.abs(nx - x) < 1e-9 ? 2 : nx > x ? 0 : 1;
    return { text: `xₜ₊₁ = ${t ? k + '√xₜ' : 'xₜ²/' + k} and x is ${x} now. What happens next?`, options: ['Goes up', 'Goes down', 'Stays'], ans, kind: 'choice', steps: [`Next: ${t ? `${k} × ${Math.sqrt(x)}` : `${x * x}/${k}`} = ${dec(nx)}`, ans === 2 ? 'The same, so it\'s a steady state' : `${ans ? 'Less' : 'More'} than ${x}. (The steady state is ${s}, and it's ${t ? 'stable' : 'unstable'})`] };
  });
  skill('dyn', 'dy_solow', 'The Solow model', () => {
    const third = Math.random() < .3, R = ri(2, third ? 4 : 6), d = pick([.05, .1].filter(v => v * R <= .5)), s = +(R * d).toFixed(2), al = third ? '⅔' : '½', k = R ** (third ? 3 : 2), y = Math.random() < .4, A = third ? 2 / 3 : .5;
    return { text: `Output is k^${al}, the saving rate is ${s} and depreciation is ${d}. What is steady-state ${y ? 'output' : 'k'}?`, ans: y ? k / R : k, kind: 'int', wrong: [y ? k : k / R, R, k * R], steps: [`${s} × k^${al} = ${d} × k`, `k^${third ? '⅓' : '½'} = ${s}/${d} = ${R}, so k = ${k}`, ...(y ? [`Output: ${k}^${al} = ${k / R}`] : [])], sim: () => { const e = run(v => v + s * v ** A - d * v, 1, 3000); return y ? e ** A : e; } };
  });

  // ================================================================ Maths B: logic and limits
  g.UNI.splice(g.UNI.findIndex(x => x.id === 'cvx'), 0, { id: 'lim', mod: 'Maths B', name: 'Logic and Limits', tag: 'What follows from what, and 0 over 0',
    lesson: `
<ul>
<li><b>A ⇒ B:</b> A is sufficient for B. B is necessary for A.</li>
<li><b>Both ways (⇔, iff):</b> necessary and sufficient.</li>
<li><b>Contrapositive:</b> "not B ⇒ not A" says exactly the same. "B ⇒ A" doesn't.</li>
<li><b>Limit:</b> where f is heading, from both sides. It ignores f at the point itself.</li>
<li><b>Continuous:</b> f(a) exists, the limit exists, and they're equal.</li>
<li><b>L'Hôpital:</b> only for 0/0 (or ∞/∞). Differentiate top and bottom <b>separately</b>. Still 0/0? Again.</li>
<li><b>Kink:</b> no gap, but the slopes on the two sides differ.</li>
<li><b>Differentiable ⇒ continuous.</b> Not the other way.</li>
</ul>` });
  L.lim = [
    { t: 'Necessary or sufficient', h: `
<p>If you're in Glasgow, you're in Scotland. That's one-way: being in Scotland doesn't put you in Glasgow.</p>
<pre>Glasgow ⇒ Scotland</pre>
<ul>
<li>Glasgow is <b>sufficient</b> for Scotland. It's enough.</li>
<li>Scotland is <b>necessary</b> for Glasgow. You can't do without it.</li>
</ul>
<p>With numbers: x ≥ 7 and x ≥ 3. Every number over 7 is over 3, so x ≥ 7 is sufficient for x ≥ 3. The <b>smaller</b> group is sufficient, the <b>bigger</b> one is necessary.</p>
<p>In maths: at an interior max of a smooth f, the slope is 0.</p>
<pre>interior max ⇒ f' = 0</pre>
<p>So f' = 0 is necessary, but <b>not</b> sufficient. It could be a min. Add "f is concave" and it becomes sufficient too.</p>
<p>If the arrow goes both ways, it's "if and only if", written iff or ⇔.</p>`,
      q: MC('For x > 5, the statement x > 9 is...', ['Necessary only', 'Sufficient only', 'Both', 'Neither'], 1, 'Being over 9 is enough to be over 5. But you don\'t need it: 6 is over 5 too.') },
    { t: 'Flip it and say no', h: `
<p>"If it rained, the ground is wet." Which of these says the same thing?</p>
<pre>1. If the ground's wet, it rained.
2. If it didn't rain, it's dry.
3. If it's dry, it didn't rain.</pre>
<p>Only <b>3</b>. The first two forget the sprinkler. Number 3 is the <b>contrapositive</b>: swap them round and put "not" on both.</p>
<pre>A ⇒ B   is the same as
not B ⇒ not A</pre>
<p>It's handy because sometimes the flipped version is much easier to show. Economists do it with <b>Pareto efficient</b>: "if anyone gains, someone loses" is the same as "if nobody loses, nobody gains".</p>
<p><b>The trap:</b> number 1, the <b>converse</b>. It feels right, and it's a separate claim.</p>`,
      q: MC('"If f is differentiable, it\'s continuous." Which says the same?', ['If it\'s continuous, it\'s differentiable', 'If it isn\'t continuous, it isn\'t differentiable', 'If it isn\'t differentiable, it isn\'t continuous'], 1, 'Swap and put "not" on both.') },
    { t: 'Where is it heading?', h: `
<p>f = (x² − 9)/(x − 3). At x = 3 it's 0/0, so there's no value. But go near:</p>
<pre>x = 2.9    f = 5.9
x = 2.99   f = 5.99
x = 3.01   f = 6.01</pre>
<p>It's heading for 6. That's the <b>limit</b>. It doesn't care about x = 3 itself, just about nearby.</p>
<p>You can see why: x² − 9 = (x − 3)(x + 3), and the (x − 3) cancels, leaving x + 3.</p>
<p><b>Both sides must agree.</b> If f heads for 6 from the left and 8 from the right, there's no limit.</p>
<p>The exact definition uses ε and δ. It says: name any tiny distance ε from 6, and I can find a δ so that every x within δ of 3 (but not 3) keeps f within ε of 6.</p>`,
      q: Q('What does (x² − 25)/(x − 5) head for as x goes to 5?', 10, 'int', 'It\'s (x − 5)(x + 5)/(x − 5) = x + 5, which heads for 10.') },
    { t: 'No gaps allowed', h: `
<p><b>Continuous</b> at a means you can draw through it without lifting your pen. Three things have to hold:</p>
<pre>1. f(a) exists
2. the limit exists
3. they're the same number</pre>
<p>The usual question gives you two pieces and a letter:</p>
<pre>f = kx   for x < 2
f = x²   for x ≥ 2</pre>
<p>The left piece heads for 2k. The right one is 4. No gap means 2k = 4, so <b>k = 2</b>. Change k in the picture until they join.</p>
<p>Three ways to fail:</p>
<ul>
<li>a <b>jump</b>: the sides disagree</li>
<li>a <b>hole</b>: the sides agree but f(a) is missing or somewhere else</li>
<li>a <b>blow-up</b>, like 1/x² at 0</li>
</ul>`,
      q: Q('f = x + k for x < 3, and f = 2x for x ≥ 3. Which k makes it continuous?', 3, 'int', '3 + k = 6, so k = 3.') },
    { t: '0 over 0', h: `
<p>When you put a in and get 0/0, there's a shortcut called <b>L'Hôpital's rule</b>. Differentiate the top and the bottom, <b>separately</b>, then put a in:</p>
<pre>(e^(3x) − 1)/x   at x → 0

top:     e⁰ − 1 = 0
bottom:  0              so 0/0

slopes:  3e^(3x) / 1
at 0:    3</pre>
<p>Why does it work? Near a, both are almost straight lines starting from 0. So their ratio is just the ratio of their slopes.</p>
<p><b>Trap 1:</b> using the quotient rule. Don't. It's top' over bottom', nothing else.</p>
<p><b>Trap 2:</b> using it when it isn't 0/0. (x + 4)/(x + 2) at 0 is just 4/2 = 2. L'Hôpital would say 1, and that's wrong. <b>Always put a in first.</b></p>`,
      q: Q('What does ln(1 + 5x)/x head for as x goes to 0?', 5, 'int', '0/0. Slopes: 5/(1 + 5x) over 1, which is 5 at x = 0.') },
    { t: 'Still 0 over 0? Again', h: `
<p>Sometimes one go isn't enough:</p>
<pre>(e^x − 1 − x)/x²    0/0
(e^x − 1)/(2x)      0/0 again
e^x/2               ½</pre>
<p>Check <b>each time</b> that it's still 0/0. The moment it isn't, stop and put the number in.</p>
<p>If you see two fractions being taken away, like 1/x − 1/(e^x − 1), make them one fraction first. Then it's 0/0 and the rule works.</p>
<p>It's how Cobb-Douglas shows up in micro. A more general production function turns into 0/0 as one of its numbers goes to 0, and L'Hôpital turns it into K^α L^(1−α).</p>
<p><b>The trap:</b> going one round too many. e^x/2 isn't 0/0, so differentiating again is wrong.</p>`,
      q: Q('What does (e^(2x) − 1 − 2x)/x² head for as x goes to 0?', 2, 'int', 'Round 1: (2e^(2x) − 2)/(2x), still 0/0. Round 2: 4e^(2x)/2 = 2.') },
    { t: 'Kinks', h: `
<p>A curve can join up and still have a sharp corner. |x| at 0: slope −1 on the left, +1 on the right.</p>
<p>That's a <b>kink</b>: no gap, but the two slopes disagree. So there's no single derivative there.</p>
<pre>f = kx  (x < 2),  x²  (x ≥ 2)
k = 2 joins them at 4

slope on the left:   2
slope on the right:  2x = 4</pre>
<p>Different, so it's a kink.</p>
<p>That gives a one-way arrow:</p>
<pre>differentiable ⇒ continuous</pre>
<p>Never the other way. |x| is continuous at 0 and has no slope there.</p>
<p>It matters because the best point can <b>be</b> a kink. −|x| is highest at 0, and f' = 0 would never find it. Tax bands make budget lines like that, and lots of people do end up right at the corner.</p>`,
      q: MC('f = 3x for x < 1, and f = x² + x + 1 for x ≥ 1. What happens at x = 1?', ['Smooth', 'Kink', 'Jump'], 0, 'Both are 3, so no gap. Slopes: 3 on the left, 2x + 1 = 3 on the right. The same, so smooth.') },
  ];
  const NS = ['Necessary only', 'Sufficient only', 'Both', 'Neither'], SG = { '>': (x, c) => x > c, '≥': (x, c) => x >= c, '<': (x, c) => x < c, '≤': (x, c) => x <= c };
  const FACTS = [
    ['a smooth f to have an interior max at c', 'f\'(c) = 0', 0, 'Every interior max has slope 0, but so do mins'], ['f to be continuous at a', 'f is differentiable at a', 1, 'Differentiable forces continuous. |x| shows you don\'t need it'], ['f to be differentiable at a', 'f is continuous at a', 0, 'You need it, but |x| at 0 shows it isn\'t enough'],
    ['f to be strictly increasing', 'f\' > 0 everywhere', 1, 'It\'s enough, but x³ is strictly increasing with slope 0 at 0'], ['a square matrix A to have an inverse', '|A| ≠ 0', 2, 'It works both ways'], ['f to have a max on a set', 'f is continuous and the set is closed and bounded', 1, 'That guarantees one. But plenty of other functions have a max too'],
    ['an inflection point at c (f\'\' exists)', 'f\'\'(c) = 0', 0, 'x⁴ at 0 has f\'\' = 0 and no inflection'], ['f to have a limit at a', 'the limits from the left and right exist and are equal', 2, 'That\'s exactly what having a limit means'], ['a max of f at c', 'f\'\'(c) < 0', 3, 'x² − x³ has f\'\' < 0 at x = 1, which isn\'t a max. And −x⁴ has a max with f\'\' = 0'], ['f to be concave', 'f has a max', 3, 'ln x is concave with no max, and sin x has a max without being concave'],
  ];
  skill('lim', 'li_nec', 'Necessary or sufficient?', () => {
    if (Math.random() < .5) { const [B, A, ans, why] = pick(FACTS); return { text: `For ${B}, "${A}" is...`, options: NS, ans, kind: 'choice', steps: [why, NS[ans]] }; }
    const s = pick(['>', '≥', '<', '≤']), u = Math.random() < .75 ? s : pick(['>', '≥', '<', '≤']), c = ri(-6, 9), d = Math.random() < .2 ? c : c + nz(-5, 5), k = ri(2, 5), P = Math.random() < .5;
    let ab = true, ba = true; for (let i = -80; i <= 80; i++) { const x = i / 4, B = SG[s](x, c), A = SG[u](x, d); if (A && !B) ab = false; if (B && !A) ba = false; }
    const ans = ab && ba ? 2 : ab ? 1 : ba ? 0 : 3; return { text: `For ${P ? `${k}x + 1 ${s} ${m(k * c + 1)}` : `x ${s} ${m(c)}`}, the statement x ${u} ${m(d)} is...`, options: NS, ans, kind: 'choice', steps: [...(P ? [`First solve it: x ${s} ${m(c)}`] : []), ab ? `Everything with x ${u} ${m(d)} works, so it's enough` : `Some numbers with x ${u} ${m(d)} don't work, so it isn't enough`, ba ? 'And you can\'t do without it, so it\'s necessary' : 'And some numbers work without it, so it isn\'t necessary'] };
  });
  const IFS = [['a firm makes a profit', 'a firm doesn\'t make a profit', 'it stays open', 'it closes'], ['x = 3', 'x isn\'t 3', 'x² = 9', 'x² isn\'t 9'], ['the price rises', 'the price doesn\'t rise', 'sales fall', 'sales don\'t fall'], ['f is differentiable', 'f isn\'t differentiable', 'f is continuous', 'f isn\'t continuous'], ['A has an inverse', 'A has no inverse', '|A| isn\'t 0', '|A| is 0'], ['someone gains', 'nobody gains', 'someone else loses', 'nobody else loses'], ['it\'s a Tuesday', 'it isn\'t a Tuesday', 'the shop is open', 'the shop is closed'], ['n is divisible by 6', 'n isn\'t divisible by 6', 'n is even', 'n is odd']];
  skill('lim', 'li_flip', 'Say it backwards', () => { const [a, na, b, nb] = pick(IFS), o = shuffle([[`If ${nb}, then ${na}`, 1], [`If ${b}, then ${a}`], [`If ${na}, then ${nb}`]]); return { text: `"If ${a}, then ${b}." Which one says exactly the same?`, options: o.map(x => x[0]), ans: o.findIndex(x => x[1]), kind: 'choice', steps: ['Swap the two halves and put "not" on both', o.find(x => x[1])[0]] }; });
  const near = (f, a, h = 1e-3) => (f(a + h) + f(a - h)) / 2;
  skill('lim', 'li_lhop', 'Limits', () => {
    const t = ri(0, 5), a = nz(-5, 6), b = ri(1, 5); let s, f, at = 0, ans, st, w;
    if (t === 0) { const q = nz(-6, 6), p = a === -q ? a : q; at = a; s = `(${terms([[1, 'x²'], [-(a + p), 'x'], [a * p, '']])})/(${terms([[1, 'x'], [-a, '']])})`; f = x => (x - a) * (x - p) / (x - a); ans = F(a - p); w = [a + p, p - a, 2 * a]; st = ['0/0, so differentiate top and bottom', `${terms([[2, 'x'], [-(a + p), '']])} over 1, at x = ${m(a)}`]; }
    else if (t === 1) { s = `(${ex(a)} − 1)/${b === 1 ? 'x' : `(${b}x)`}`; f = x => (Math.exp(a * x) - 1) / (b * x); ans = F(a, b); w = [F(1, b), a * b, F(b, a)]; st = ['0/0, so differentiate top and bottom', `${terms([[a, `${ex(a)}`]])} over ${b}, at x = 0`]; }
    else if (t === 2) { s = `ln(1 ${a < 0 ? '−' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}x)/${b === 1 ? 'x' : `(${b}x)`}`; f = x => Math.log(1 + a * x) / (b * x); ans = F(a, b); w = [F(1, b), a * b, F(b, a)]; st = ['0/0, so differentiate top and bottom', `${m(a)}/(1 ${a < 0 ? '−' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}x) over ${b}, at x = 0`]; }
    else if (t === 3) { const r = ri(1, 6); at = r * r; s = `(√x − ${r})/(x − ${at})`; f = x => (Math.sqrt(x) - r) / (x - at); ans = F(1, 2 * r); w = [F(1, r), 2 * r, F(1, r * r + 1)]; st = ['0/0, so differentiate top and bottom', `1/(2√x) over 1, at x = ${at}`]; }
    else if (t === 4) { const n = ri(3, 5), k = ri(1, n - 1); at = 1; s = `(x${SUP[n]} − ${k === 1 ? '' : k}x${k === 1 ? '' : ` + ${k - 1}`})/(x − 1)`; f = x => (x ** n - k * x + k - 1) / (x - 1); ans = F(n - k); w = [n, n + k, n - 1]; st = ['0/0, so differentiate top and bottom', `${n}x${SUP[n - 1]} − ${k} over 1, at x = 1`]; }
    else { const p = ri(2, 9), q = ri(1, 6), r = pick([1, 2, 3].filter(v => p % v || v === 1)); at = ri(0, 2); s = `(x + ${p})/(${r === 1 ? '' : r}x + ${q})`; f = x => (x + p) / (r * x + q); ans = F(at + p, r * at + q); w = [F(1, r), 0, F(p, q)]; st = ['Put it in first. It isn\'t 0/0, so no L\'Hôpital', `${at + p}/${r * at + q}`]; }
    return { text: `What does ${s} head for as x goes to ${m(at)}?`, ans, kind: 'frac', wrong: w, steps: st[1] === m(ans) ? st : [...st, m(ans)], sim: () => near(f, at) };
  });
  skill('lim', 'li_twice', 'Two rounds', () => {
    const t = ri(0, 2), a = nz(-4, 5), b = ri(1, 4); let s, f, ans, st, w;
    if (t === 0) { s = `(${ex(a)} − 1 ${a < 0 ? '+' : '−'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}x)/${b === 1 ? 'x²' : `(${b}x²)`}`; f = x => (Math.exp(a * x) - 1 - a * x) / (b * x * x); ans = F(a * a, 2 * b); w = [F(a * a, b), F(a, 2 * b), 0]; st = [`Round 1: (${terms([[a, `${ex(a)}`], [-a, '']])})/(${2 * b}x). Still 0/0`, `Round 2: ${a * a === 1 ? '' : a * a}${ex(a)}/${2 * b}, at x = 0`]; }
    else if (t === 1) { const c = Math.abs(a), cx = c === 1 ? 'x' : c + 'x'; s = `(${cx} − ln(1 + ${cx}))/${b === 1 ? 'x²' : `(${b}x²)`}`; f = x => (c * x - Math.log(1 + c * x)) / (b * x * x); ans = F(c * c, 2 * b); w = [F(c * c, b), F(-c * c, 2 * b), F(c, 2 * b)]; st = [`Round 1: (${c} − ${c}/(1 + ${cx}))/(${2 * b}x). Still 0/0`, `Round 2: ${c * c}/(1 + ${cx})² over ${2 * b}, at x = 0`]; }
    else { const n = ri(3, 5); s = `(x${SUP[n]} − ${n}x + ${n - 1})/${b === 1 ? '(x − 1)²' : `(${b}(x − 1)²)`}`; f = x => (x ** n - n * x + n - 1) / (b * (x - 1) ** 2); ans = F(n * (n - 1), 2 * b); w = [F(n * (n - 1), b), F(n, 2 * b), 0]; st = [`Round 1: (${n}x${SUP[n - 1]} − ${n})/(${2 * b}(x − 1)). Still 0/0`, `Round 2: ${n * (n - 1)}x${SUP[n - 2]}/${2 * b}, at x = 1`]; }
    return { text: `What does ${s} head for as x goes to ${t === 2 ? 1 : 0}?`, ans, kind: 'frac', wrong: w, steps: [...st, m(ans)], sim: () => near(f, t === 2 ? 1 : 0, 2e-3) };
  });
  skill('lim', 'li_cont', 'Close the gap', () => {
    const a = nz(-3, 5), t = ri(0, 1), p = nz(-3, 4), q = ri(-6, 8), R = p * a * a + q, k = t ? F(R - a) : F(R, a), rs = terms([[p, 'x²'], [q, '']]);
    return { text: `f = ${t ? 'x + k' : 'kx'} for x < ${m(a)}, and f = ${rs} for x ≥ ${m(a)}. Which k makes it continuous?`, ans: k, kind: 'num', wrong: [R, F(2 * p * a), F(R + a)], steps: [`Right side at ${m(a)}: ${m(R)}`, `Left side heads for ${t ? `${m(a)} + k` : `${terms([[a, 'k']])}`}`, `Equal when k = ${fr(k)}`], sim: () => t ? near(x => p * x * x + q, a, 1e-5) - a : near(x => p * x * x + q, a, 1e-5) / a };
  });
  skill('lim', 'li_kink', 'Smooth, kink or jump?', () => {
    const want = ri(0, 2), a = ri(-2, 3), p = nz(-2, 3), q = ri(-4, 5), v = p * a * a + q * a, sl = 2 * p * a + q, M = want ? sl + (want === 1 ? nz(-4, 4) : ri(-3, 3)) : sl, c = v - M * a + (want === 2 ? nz(-5, 5) : 0);
    return { text: `f = ${terms([[M, 'x'], [c, '']])} for x < ${m(a)}, and f = ${terms([[p, 'x²'], [q, 'x']])} for x ≥ ${m(a)}. What happens at x = ${m(a)}?`, options: ['Smooth', 'Kink', 'Jump'], ans: want, kind: 'choice', join: [x => M * x + c, x => p * x * x + q * x, a], steps: [`Left heads for ${m(M * a + c + 0)}, right is ${m(v + 0)}`, ...(want === 2 ? ['Different, so there\'s a jump'] : [`No gap. Slopes: ${m(M)} on the left, ${m(sl + 0)} on the right`, want ? 'Different, so a kink' : 'The same, so it\'s smooth'])] };
  });

  // ================================================================ Maths B: sets, edges and the mean value theorem
  after('hess', { id: 'sets', mod: 'Maths B', name: 'Regions and Edges', tag: 'When must a best point exist?',
    lesson: `
<ul>
<li><b>Closed:</b> includes all of its edge (≤, ≥, =). <b>Open:</b> includes none of it (&lt;, &gt;). Some of it: neither.</li>
<li><b>Bounded:</b> fits inside some big circle. <b>Compact:</b> closed and bounded.</li>
<li><b>Extreme value theorem:</b> continuous on a compact set means a max and a min exist.</li>
<li><b>Finding them:</b> flat points inside, then the best and worst round the edge, then compare.</li>
<li><b>Straight-line f:</b> no flat points, so the answer is at a corner.</li>
<li><b>Mean value theorem:</b> somewhere in between, the slope equals the average slope.</li>
<li><b>Distance:</b> √(sum of squared differences), however many letters.</li>
</ul>` });
  L.sets = [
    { t: 'Is the edge included?', h: `
<p>[0, 5] includes both its ends. (0, 5) includes neither. That small difference decides whether a best point exists.</p>
<p>Ask it about the <b>edge</b>:</p>
<pre>all of it in:   closed   ≤  ≥  =
none of it in:  open     <  >
some of it in:  neither</pre>
<p>So (0, 5] is neither open nor closed. A door is open or closed. A set can be neither.</p>
<p>In two letters it's the same question. x² + y² ≤ 4 is a disc <b>with</b> its rim: closed. x² + y² &lt; 4 is the disc without it: open.</p>
<p>A budget set, px + qy ≤ m with x, y ≥ 0, has every sign with an "or equal". Closed.</p>
<p><b>The trap:</b> one strict sign is enough to stop it being closed.</p>`,
      q: MC('The points with x ≥ 0, y ≥ 0 and x + y < 3. What is it?', ['Open', 'Closed', 'Neither'], 2, 'Two of the edges are in, the slanted one isn\'t. Some but not all: neither.') },
    { t: 'Bounded and compact', h: `
<p><b>Bounded</b> means it doesn't go on for ever: you could draw some big circle round it.</p>
<pre>[0, 5]            bounded
x ≥ 0             not bounded
x² + y² ≤ 4       bounded
x + y = 4         not bounded
x + y = 4, x,y≥0  bounded</pre>
<p>The line x + y = 4 is closed, but it runs off both ways. Add x, y ≥ 0 and it's just a short piece.</p>
<p>Closed <b>and</b> bounded together is called <b>compact</b>. It's two separate checks:</p>
<ul>
<li>(0, 5) is bounded but not closed.</li>
<li>x ≥ 0 is closed but not bounded.</li>
</ul>
<p>Neither one is compact. A budget set is, as long as both prices are above 0. If something's free, you could take endless amounts of it.</p>`,
      q: MC('Is x² + y² = 9 compact?', ['Yes', 'No'], 0, 'It\'s a circle. It fits in a bigger circle, and it\'s all edge, all included. Closed and bounded.') },
    { t: 'When a best point must exist', h: `
<p>What's the highest value of f = x on (0, 5)? 4.9 isn't it, nor 4.99. You get as close to 5 as you like but never there. <b>No max.</b></p>
<p>On [0, 5] it's 5. Easy.</p>
<p>That's the <b>extreme value theorem</b>: if f is <b>continuous</b> and the set is <b>compact</b> (and not empty), there's a max and a min. Drop any part and it can fail:</p>
<pre>not closed:      x on (0, 5)
not bounded:     x on x ≥ 0
not continuous:  jumps away just
                 before the top</pre>
<p>It's <b>sufficient, not necessary</b>. x² on the whole line has a min at 0, even though the line isn't bounded.</p>
<p>And it only says they exist. It doesn't say where.</p>`,
      q: MC('f = 1/x on (0, 1]. Does the theorem promise a max?', ['Yes', 'No'], 1, 'The set isn\'t closed at 0. And there\'s really no max: f shoots up near 0.') },
    { t: 'Inside, then round the edge', h: `
<p>Find the highest and lowest of f = x² + y² + y on the disc x² + y² ≤ 1.</p>
<p><b>Inside.</b> Flat where 2x = 0 and 2y + 1 = 0:</p>
<pre>(0, −½):  f = ¼ − ½ = −¼</pre>
<p><b>Round the edge.</b> There x² + y² is exactly 1, so f = 1 + y, and y goes from −1 to 1:</p>
<pre>lowest:   (0, −1)  f = 0
highest:  (0, 1)   f = 2</pre>
<p><b>Compare:</b> −¼, 0 and 2. The max is 2, on the edge. The min is −¼, inside.</p>
<p>Walk round the edge in the picture and watch f.</p>
<p><b>The trap:</b> finding a flat point <b>outside</b> the region. Always check it's in there before you use it.</p>`,
      q: Q('f = x² + y² + 2y on x² + y² ≤ 9. What is the biggest value of f?', 15, 'int', 'On the edge f = 9 + 2y, biggest at y = 3: 15. The flat point (0, −1) gives −1.') },
    { t: 'Boxes and corners', h: `
<p>Now a rectangle: x from 0 to 4, y from 0 to 3. If f splits into an x part and a y part, do them <b>one at a time</b>:</p>
<pre>f = x² − 2x + y

x² − 2x:  0 at x = 0
         −1 at x = 1
          8 at x = 4
y:        0 up to 3

max = 8 + 3 = 11  at (4, 3)
min = −1 + 0 = −1 at (1, 0)</pre>
<p>If f is a <b>straight line</b>, like 2x + 3y, there's nothing flat inside at all. So the answer has to be on the edge, and in fact at a <b>corner</b>. Try each corner and you're done.</p>
<p>That's all linear programming is: check the corners.</p>`,
      q: Q('f = 2x − y, with x from 0 to 5 and y from 1 to 4. What is the smallest value?', -4, 'int', 'Small x, big y: 2 × 0 − 4 = −4, at the corner (0, 4).') },
    { t: 'The mean value theorem', h: `
<p>You drive 100 miles in 2 hours. Your average is 50 mph. So at <b>some</b> moment your speedometer read exactly 50. It must have.</p>
<p>That's the <b>mean value theorem</b>. If f is continuous on [a, b] and has a slope in between, then somewhere:</p>
<pre>f'(c) = (f(b) − f(a))/(b − a)</pre>
<p>f = x² from 1 to 5. Average slope: (25 − 1)/4 = 6. So 2c = 6 and c = 3.</p>
<p>For any quadratic, c is exactly halfway. For other curves it isn't:</p>
<pre>f = √x from 0 to 16
average:  4/16 = ¼
1/(2√c) = ¼  →  c = 4</pre>
<p>Special case: if f(a) = f(b), the average slope is 0, so there's a <b>flat spot</b> in between. That's <b>Rolle's theorem</b>.</p>
<p><b>The trap:</b> it needs a slope everywhere in between. |x| from −1 to 1 has average 0, but it's never flat.</p>`,
      q: Q('f = x² + 3x from 2 to 8. Where does the slope equal the average slope?', 5, 'int', 'Average: (88 − 10)/6 = 13. 2c + 3 = 13 gives c = 5. Halfway, as for any quadratic.') },
    { t: 'Distance with more letters', h: `
<p>How far is it from (6, 7) to (2, 4)? Pythagoras: 4 across, 3 up.</p>
<pre>√(4² + 3²) = √25 = 5</pre>
<p>With three letters, or ten, it's the same: square each difference, add, square root.</p>
<pre>(1, 2, 2) to (3, 5, 8)
√(2² + 3² + 6²) = √49 = 7</pre>
<p>Why bother? "Near" needs a distance. With two letters, the points closer than r make a circle round you. With three or more it's called a <b>ball</b>. Swap "circle" for "ball" and everything on these pages still works:</p>
<ul>
<li>open: every point has a small ball that stays inside</li>
<li>bounded: it all fits in one big ball</li>
</ul>`,
      q: Q('How far is (0, 1, 4) from (2, 3, 5)?', 3, 'int', '√(4 + 4 + 1) = √9 = 3.') },
  ];
  // Each region: words, open 0 / closed 1 / neither 2, bounded, and why. rel lets the tests rebuild the first answer from the signs.
  const region = () => {
    const a = ri(-4, 4), b = a + ri(1, 7), r = ri(1, 6), t = ri(0, 6), le = () => pick(['≤', '≤', '<']);
    if (t === 0) { const l = pick('[('), h = pick('])'), n = (l === '[') + (h === ']'); return { s: `The interval ${l}${m(a)}, ${m(b)}${h}`, o: [0, 2, 1][n], bd: true, why: `${['Neither end is', 'One end is', 'Both ends are'][n]} in. It fits between ${m(a)} and ${m(b)}` }; }
    if (t === 1) { const s = le(); return { s: `x² + y² ${s} ${r * r}`, o: s === '<' ? 0 : 1, bd: true, why: `A disc ${s === '<' ? 'without' : 'with'} its rim` }; }
    if (t === 2) return { s: `x² + y² = ${r * r}`, o: 1, bd: true, why: 'A circle: all edge, and all of it is in' };
    if (t === 3) { const s = le(), u = le(); return { s: `x, y ${u === '<' ? '>' : '≥'} 0 and ${r + 1}x + ${ri(2, 6)}y ${s} ${12 * r}`, o: s === '<' && u === '<' ? 0 : s === '≤' && u === '≤' ? 1 : 2, bd: true, why: 'A triangle, so it\'s bounded. Look at which of its sides are in' }; }
    if (t === 4) { const s = pick(['≥', '>']); return { s: `x + y ${s} ${r}`, o: s === '>' ? 0 : 1, bd: false, why: `Everything on one side of a line, ${s === '>' ? 'without' : 'with'} the line. It goes on for ever` }; }
    if (t === 5) return { s: `x + y = ${r}`, o: 1, bd: false, why: 'A whole line. All of it is in, but it goes on for ever' };
    const s = le(), u = le(); return { s: `0 ${s} x ${s} ${r} and 0 ${u} y ${u} ${r + 1}`, o: s === '<' && u === '<' ? 0 : s === '≤' && u === '≤' ? 1 : 2, bd: true, why: 'A rectangle, so it\'s bounded. Look at which of its sides are in' };
  };
  skill('sets', 'se_type', 'Open, closed or neither?', () => { const R = region(); return { text: `${R.s}. Open, closed or neither?`, options: ['Open', 'Closed', 'Neither'], ans: R.o, kind: 'choice', steps: [R.why, ['None of the edge is in: open', 'All of the edge is in: closed', 'Some of the edge is in, some isn\'t: neither'][R.o]] }; });
  skill('sets', 'se_comp', 'Is it compact?', () => { const R = region(), c = R.o === 1, i = c && R.bd ? 0 : !c && R.bd ? 1 : c ? 2 : 3; return { text: `${R.s}. Is it compact?`, options: ['Yes', 'No: not closed', 'No: not bounded', 'No: neither'], ans: i, kind: 'choice', steps: [R.why, `${c ? 'Closed' : 'Not closed'}, ${R.bd ? 'bounded' : 'not bounded'}`] }; });
  skill('sets', 'se_disc', 'Best on a disc', () => {
    const r = ri(1, 5), a = nz(-5, 5), mx = Math.random() < .5, inn = Math.abs(a) < r, hi = r * r + 2 * Math.abs(a) * r, eLo = r * r - 2 * Math.abs(a) * r, lo = inn ? -a * a : eLo, ans = mx ? hi : lo, v = pick(['x', 'y']), f = (x, y) => x * x + y * y + 2 * a * (v === 'x' ? x : y), P = c => v === 'x' ? `(${m(c)}, 0)` : `(0, ${m(c)})`;
    return { text: `f = ${terms([[1, 'x²'], [1, 'y²'], [2 * a, v]])} on x² + y² ≤ ${r * r}. What is the ${mx ? 'biggest' : 'smallest'} value of f?`, ans, kind: 'int', wrong: [mx ? lo : hi, eLo, -a * a, r * r], steps: [`Flat at ${P(-a)}${inn ? `, which is inside: f = ${m(-a * a)}` : `, which is ${Math.abs(a) === r ? 'on the edge' : 'outside, so ignore it'}`}`, `On the edge f = ${terms([[r * r, ''], [2 * a, v]])}, from ${m(eLo)} to ${m(hi)}`, `${mx ? 'Biggest' : 'Smallest'}: ${m(ans)}`],
      sim: () => { let best = -Infinity; for (let i = 0; i <= 200; i++) for (let j = 0; j < 360; j++) { const R = r * i / 200, w = j * Math.PI / 180, z = (mx ? 1 : -1) * f(R * Math.cos(w), R * Math.sin(w)); if (z > best) best = z; } return (mx ? 1 : -1) * Math.round(best * 100) / 100; } };
  });
  skill('sets', 'se_box', 'Best on a box', () => {
    const part = v => { const lo = ri(-2, 1), hi = lo + ri(2, 5); if (Math.random() < .4) { const k = nz(-4, 5); return { v, lo, hi, s: [[k, v]], f: x => k * x, at: [lo, hi] }; } const k = pick([1, -1, 1]), h = ri(lo - 1, hi + 1); return { v, lo, hi, s: [[k, v + '²'], [-2 * k * h, v]], f: x => k * x * x - 2 * k * h * x, at: h > lo && h < hi ? [lo, h, hi] : [lo, hi] }; };
    const X = part('x'), Y = part('y'), mx = Math.random() < .5, best = P => (mx ? Math.max : Math.min)(...P.at.map(P.f)) + 0, a = best(X), b = best(Y), say = P => `${terms(P.s)}: ${P.at.map(x => `${m(P.f(x) + 0)} at ${m(x)}`).join(', ')}`;
    return { text: `f = ${terms([...X.s, ...Y.s])}, with x from ${m(X.lo)} to ${X.hi} and y from ${m(Y.lo)} to ${Y.hi}. What is the ${mx ? 'biggest' : 'smallest'} value of f?`, ans: a + b, kind: 'int', wrong: [X.f(X.hi) + Y.f(Y.hi), X.f(X.lo) + Y.f(Y.lo), a, b], steps: [say(X), say(Y), `${m(a)} + ${br(b)} = ${m(a + b)}`], sim: () => { let z = -Infinity; const s = mx ? 1 : -1; for (let i = 0; i <= 200; i++) for (let j = 0; j <= 200; j++) z = Math.max(z, s * (X.f(X.lo + (X.hi - X.lo) * i / 200) + Y.f(Y.lo + (Y.hi - Y.lo) * j / 200))); return s * Math.round(z * 50) / 50; } };
  });
  skill('sets', 'se_mvt', 'The mean value theorem', () => {
    const t = ri(0, 3); let s, f, a, b, ans, st, w;
    if (t === 0) { const k = nz(-3, 4), p = ri(-6, 7); a = ri(-3, 5); b = a + ri(1, 8); s = terms([[k, 'x²'], [p, 'x']]); f = x => k * x * x + p * x; ans = F(a + b, 2); const av = (f(b) - f(a)) / (b - a); w = [b - a, av, a + b]; st = [`Average slope: ${m(av)}`, `${terms([[2 * k, 'c'], [p, '']])} = ${m(av)}, so c = ${fr(ans)} (halfway, as for any quadratic)`]; }
    else if (t === 1) { const r = 2 * ri(1, 5); a = 0; b = r * r; s = '√x'; f = Math.sqrt; ans = F(b, 4); w = [b / 2, r, F(1, r)]; st = [`Average slope: ${r}/${b} = ${F(1, r)}`, `1/(2√c) = ${F(1, r)}, so √c = ${r / 2} and c = ${ans}`]; }
    else if (t === 2) { const p = ri(1, 3), q = p + ri(1, 3); a = p * p; b = q * q; s = '1/x'; f = x => 1 / x; ans = F(p * q); w = [F(a + b, 2), b - a, p + q]; st = [`Average slope: −1/(${a} × ${b}) = −1/${a * b}`, `−1/c² = −1/${a * b}, so c = ${p * q}`]; }
    else { const k = ri(1, 4); a = 0; b = 3 * k; s = 'x³'; f = x => x ** 3; ans = b / Math.sqrt(3); w = [b / 2, b * b / 3, b / 3]; st = [`Average slope: ${b ** 3}/${b} = ${b * b}`, `3c² = ${b * b}, so c² = ${b * b / 3} and c = ${dec(ans)}`]; }
    return { text: `f = ${s} from x = ${m(a)} to x = ${m(b)}. Where does the slope equal the average slope?`, ans, kind: 'num', wrong: w, steps: st, sim: () => { const av = (f(b) - f(a)) / (b - a), d = x => (f(x + 1e-6) - f(x - 1e-6)) / 2e-6 - av; let lo = a + 1e-3, hi = b - 1e-3; const up = d(hi) > d(lo); for (let i = 0; i < 50; i++) { const c = (lo + hi) / 2; if (d(c) > 0 === up) hi = c; else lo = c; } return lo; } };
  });
  skill('sets', 'se_dist', 'Distance', () => {
    const D = shuffle(pick([[3, 4], [6, 8], [5, 12], [1, 2, 2], [2, 3, 6], [1, 4, 8], [4, 4, 7], [2, 6, 9], [1, 1, 1, 1], [2, 4, 5, 6], [1, 3, 5, 1]])), p = D.map(() => ri(-5, 7)), q = p.map((x, i) => x + D[i] * pick([-1, 1])), S = D.reduce((s, x) => s + x * x, 0), ans = Math.sqrt(S), v = u => `(${u.map(m).join(', ')})`;
    return { text: `How far is ${v(p)} from ${v(q)}?`, ans, kind: 'int', wrong: [S, D.reduce((a, b) => a + b, 0), Math.max(...D)], steps: [`Differences: ${D.join(', ')}`, `Squares: ${D.map(x => x * x).join(' + ')} = ${S}`, `√${S} = ${ans}`], sim: () => Math.hypot(...p.map((x, i) => x - q[i])) };
  });

  const AS = [-1.5, -1, -.5, .5, .9, 1, 1.5];
  g.PIC.PICS.dyn = {
    'Settle or run away': { try: 'Start with ½, then 0.9: slower, but it still gets there. Then go past 1. Then try the minus ones.',
      ctl: [{ label: 'a (the steady state is always 4)', opts: AS.map(m), val: 3 }],
      draw: ([i]) => { const a = AS[i], xs = [1]; for (let t = 0; t < 10; t++) xs.push(a * xs[t] + (1 - a) * 4); const X = t => 24 + t * 30, Y = v => 95 - (v - 4) * 10.5, ok = v => v > -4.6 && v < 12.6, n = xs.findIndex(v => !ok(v)), S = n < 0 ? xs : xs.slice(0, n);
        return [svg(`<g stroke-dasharray="4 5">${ln(X(0), Y(4), X(10.3), Y(4), 'var(--mut)', 1)}</g>` + S.slice(1).map((v, t) => ln(X(t), Y(S[t]), X(t + 1), Y(v), 'var(--line)', 2)).join('') + S.map((v, t) => `<circle cx="${X(t)}" cy="${Y(v).toFixed(1)}" r="5" fill="var(--${t ? 'acc' : 'hot'})"/>`).join('') + txt(W - 6, Y(4) - 6, 'x* = 4', 'end'), 'The first ten steps of x, starting at 1, with the steady state at 4 marked'),
          a === 1 ? 'Stays at 1' : a === -1 ? 'Flips for ever' : Math.abs(a) < 1 ? 'Settles' : 'Runs away', a === 1 ? 'With b = 0 as well, nothing moves. Every x is a steady state.' : `The gap starts at −3 and is multiplied by ${m(a)} each step.${n < 0 ? '' : ' It soon leaves the picture.'}`]; } },
  };
  g.PIC.PICS.lim = {
    'No gaps allowed': { try: 'Change k until the two pieces meet. Even when they do, look at the corner: that\'s a kink, two pages on.',
      ctl: [{ label: 'k', opts: ['0', '1', '2', '3'], val: 0 }],
      draw: ([k]) => { const X = x => 30 + x * 90, Y = v => 175 - v * 18, c = (x, y, full) => `<circle cx="${X(x)}" cy="${Y(y)}" r="6" fill="var(--${full ? 'hot' : 'bg'})" stroke="var(--hot)" stroke-width="2"/>`;
        return [svg(ln(X(0), Y(0), X(3.3), Y(0), 'var(--line)', 1) + ln(X(0), Y(0), X(2), Y(2 * k), 'var(--acc)') + curve(x => x * x, 2, 3, X, Y, 'var(--acc)') + (k === 2 ? '' : `<g stroke-dasharray="4 5">${ln(X(2), Y(2 * k), X(2), Y(4), 'var(--mut)', 2)}</g>` + c(2, 2 * k, false)) + c(2, 4, true) + txt(X(2), Y(0) + 13, 'x = 2', 'middle') + txt(X(3) + 6, Y(8), 'x²'), 'A line kx up to x = 2 and the curve x squared after it'),
          k === 2 ? 'Joined' : `Gap of ${Math.abs(4 - 2 * k)}`, `Left heads for ${2 * k}, right starts at 4.${k === 2 ? ' Continuous.' : ' Not continuous.'}`]; } },
  };
  g.PIC.PICS.sets = {
    'Inside, then round the edge': { try: 'Go all the way round. On the rim f is 1 + y, so only the height matters. The lowest point of all isn\'t on the rim.',
      ctl: [{ label: 'Where on the edge (degrees)', opts: ['0', '45', '90', '135', '180', '225', '270', '315'], val: 0 }],
      draw: ([i]) => { const w = i * Math.PI / 4, x = Math.cos(w), y = Math.sin(w), X = v => 170 + v * 75, Y = v => 95 - v * 75;
        return [svg(`<circle cx="170" cy="95" r="75" fill="var(--acc)" fill-opacity=".12" stroke="var(--acc)" stroke-width="3"/>` + ln(X(-1.2), Y(0), X(1.2), Y(0), 'var(--line)', 1) + ln(X(0), Y(-1.2), X(0), Y(1.2), 'var(--line)', 1) + `<circle cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="7" fill="var(--hot)"/><circle cx="${X(0)}" cy="${Y(-.5)}" r="5" fill="var(--txt)"/>` + txt(X(0) + 9, Y(-.5) + 4, 'f = −¼') + txt(12, 16, 'x² + y² ≤ 1'), 'The unit disc with a point on its edge and the flat point inside'),
          `f = ${m(dec(1 + y, 2))}`, i === 2 ? 'The top of the rim: the biggest value anywhere on the disc.' : i === 6 ? 'The lowest on the rim, but the flat point inside is lower still.' : `On the edge, at height y = ${m(dec(y, 2))}.`]; } },
  };
})(typeof window !== 'undefined' ? window : globalThis);
