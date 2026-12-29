'use strict';
// Uni maths, more Maths B: bigger inverses with elimination, and integration. Loads after uni-b.js.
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
})(typeof window !== 'undefined' ? window : globalThis);
