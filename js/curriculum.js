'use strict';
// The curriculum: 15 units, each with a lesson and question generators.
// Every generator returns { text, ans, kind, steps[], wrong?[], tol?, options? , sim? }.
// sim() plays the situation once at random (returns a number, or null to skip); the
// tests average it to check the answer independently of the formula.
(function (g) {
  const { F, Frac, ri, pick, shuffle, fact, C, P, die, dec, lcm, gcd } = g.U;
  const SK = {};
  const skill = (unit, id, name, gen) => { SK[id] = { id, unit, name, gen }; };
  const pct = f => dec(f.v * 100, 2) + '%';
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const DICE = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) DICE.push([a, b]);
  const isPrime = n => n > 1 && range(2, Math.floor(Math.sqrt(n))).every(k => n % k);

  // ---------------------------------------------------------------- lessons
  const UNITS = [
    { id: 'mental', name: 'Mental Maths', tag: 'Speed is the foundation',
      lesson: `
<p>Every trading test is timed. If 37 × 24 takes you 40 seconds, you never get to the probability. So you start here.</p>
<h3>Five tricks</h3>
<ul>
<li><b>Split and add.</b> 37 × 24 = 37 × 20 + 37 × 4 = 740 + 148 = 888.</li>
<li><b>Round and fix.</b> 49 × 6 = 50 × 6 − 6 = 294. 198 + 367 = 200 + 367 − 2 = 565.</li>
<li><b>Squares near a round number.</b> 47² = (50 − 3)² = 2500 − 300 + 9 = 2209. The rule is (a − b)² = a² − 2ab + b².</li>
<li><b>Percentages from 10%.</b> 15% of 240 = 10% (24) + 5% (12) = 36. Also x% of y = y% of x, so 8% of 50 = 50% of 8 = 4.</li>
<li><b>Decimals: ignore the point, then put it back.</b> 0.3 × 0.7: 3 × 7 = 21, two decimal places, so 0.21.</li>
</ul>
<h3>Close-number tricks</h3>
<ul>
<li><b>Teens × teens.</b> 17 × 18 = (17 + 8) × 10 + 7 × 8 = 250 + 56 = 306.</li>
<li><b>Neighbours.</b> n × (n + 1) = (n + 1)² − (n + 1). 17 × 18 = 324 − 18 = 306.</li>
<li><b>Two apart.</b> Middle squared minus 1. 36 × 38 = 37² − 1 = 1368.</li>
<li><b>Any gap.</b> (a − b)(a + b) = a² − b². 35 × 41 = 38² − 3² = 1444 − 9 = 1435.</li>
<li><b>Near 100.</b> 97 × 96: 97 − 4 = 93, 3 × 4 = 12 → 9312.</li>
<li><b>Ending in 5, squared.</b> 35²: 3 × 4 = 12, then 25 → 1225.</li>
<li><b>Divide by multiplying backwards.</b> 252 ÷ 7: "7 × ? = 252" → 36.</li>
<li><b>Skip rule.</b> Stuck for 8 seconds? Skip.</li>
</ul>
<h3>Memorise</h3>
<pre>Squares
11² = 121  12² = 144  13² = 169  14² = 196  15² = 225
16² = 256  17² = 289  18² = 324  19² = 361  20² = 400
21² = 441  22² = 484  23² = 529  24² = 576  25² = 625
26² = 676  27² = 729  28² = 784  29² = 841  30² = 900
35² = 1225  45² = 2025  55² = 3025  65² = 4225  75² = 5625

Cubes        2³ = 8  3³ = 27  4³ = 64  5³ = 125  6³ = 216
             7³ = 343  8³ = 512  9³ = 729
Powers of 2  2⁵ = 32  2⁶ = 64  2⁷ = 128  2⁸ = 256  2⁹ = 512  2¹⁰ = 1024
Factorials   4! = 24  5! = 120  6! = 720  7! = 5040  8! = 40320

Two dice     total  2  3  4  5  6  7  8  9  10 11 12
             ways   1  2  3  4  5  6  5  4  3  2  1   (out of 36)

1/8 = 12.5%  3/8 = 37.5%  1/6 = 16.7%  1/12 = 8.3%  1/16 = 6.25%
√2 ≈ 1.414   √3 ≈ 1.732   √5 ≈ 2.236   √10 ≈ 3.162
Primes < 50  2 3 5 7 11 13 17 19 23 29 31 37 41 43 47</pre>
<p>Forgot a square? Next square = this one + n + (n + 1).</p>
<h3>Learn these by heart</h3>
<pre>1/2 = 0.5    1/3 = 0.333   1/4 = 0.25    1/5 = 0.2
1/6 = 0.167  1/7 = 0.143   1/8 = 0.125   1/9 = 0.111
1/11 = 0.0909   1/12 = 0.0833   1/16 = 0.0625
3/8 = 0.375  5/8 = 0.625   7/8 = 0.875   5/6 = 0.833</pre>
<p>Then 2/7 = 2 × 0.143 = 0.286 and 4/9 = 0.444. Ninths repeat their top digit.</p>` },

    { id: 'fractions', name: 'Fractions & Odds', tag: 'The language of probability',
      lesson: `
<p>Probabilities are fractions. Be quick with them.</p>
<ul>
<li><b>Adding:</b> use a common bottom. 1/4 + 1/6 = 3/12 + 2/12 = 5/12.</li>
<li><b>Multiplying:</b> tops times tops, bottoms times bottoms, then cancel. 2/3 × 3/8 = 6/24 = 1/4.</li>
<li><b>"Of" means times.</b> 3/4 of 2/3 of 120 = 3/4 × 2/3 × 120 = 60.</li>
<li><b>Comparing:</b> to compare 5/8 and 7/11, cross-multiply: 5 × 11 = 55 and 7 × 8 = 56, so 7/11 is bigger.</li>
</ul>
<h3>Odds</h3>
<p>Odds compare <i>losing</i> to <i>winning</i> chances, not chances to the total.</p>
<ul>
<li><b>Odds of 3 to 1 against:</b> 3 ways to lose, 1 way to win. So P(win) = 1/(3+1) = 1/4.</li>
<li><b>Odds of 3 to 1 on</b> (or in favour): P(win) = 3/4.</li>
<li><b>Decimal odds of 4.0</b> (what betting sites show): the fair probability is 1/4 = 25%. For decimal odds d, P = 1/d.</li>
</ul>` },

    { id: 'prob1', name: 'First Probability', tag: 'Count what you want, divide by everything',
      lesson: `
<p>When every outcome is equally likely:</p>
<pre>P(event) = (number of outcomes you want) / (total number of outcomes)</pre>
<ul>
<li><b>One die:</b> 6 outcomes. P(at least 5) = 2/6 = 1/3.</li>
<li><b>Two dice:</b> 36 outcomes (6 × 6). Treat them as a red die and a blue die, so (1,2) and (2,1) are different.</li>
<li><b>Ways to get each sum with two dice:</b> sum 7 has 6 ways, and each step away from 7 loses one. So P(sum = s) = (6 − |s − 7|)/36. Sum 9: (6 − 2)/36 = 4/36 = 1/9.</li>
<li><b>A deck of cards:</b> 52 cards, 4 suits of 13, 12 face cards (J, Q, K).</li>
</ul>
<h3>The complement trick (the most important trick in this game)</h3>
<p>"At least one" questions are easier backwards:</p>
<pre>P(at least one six in 4 rolls) = 1 − P(no sixes) = 1 − (5/6)⁴ = 1 − 625/1296 = 671/1296 ≈ 0.518</pre>
<p>Whenever you see "at least one", work out "none" and subtract it from 1.</p>` },

    { id: 'counting', name: 'Counting', tag: 'How many ways?',
      lesson: `
<ul>
<li><b>Order matters (arrangements):</b> first, second and third places from 8 runners: 8 × 7 × 6 = 336. This is written 8P3.</li>
<li><b>Order doesn't matter (choosing a group):</b> a committee of 3 from 8 is 336 divided by the 3! = 6 orders of the same group, so 56. This is written C(8,3) or "8 choose 3" = 8!/(3!·5!).</li>
<li><b>n! (factorial)</b> = n × (n−1) × … × 1. Remember 4! = 24, 5! = 120, 6! = 720 and 7! = 5040.</li>
<li><b>Repeated letters:</b> the arrangements of LEVEL are 5!/(2!·2!) = 30, because swapping the two L's (or the two E's) gives the same word.</li>
<li><b>Round tables:</b> n people can sit in (n−1)! ways, because rotating everyone gives the same seating.</li>
<li><b>"At least one" again:</b> committees with at least one woman = all committees − committees with only men.</li>
<li><b>Grid paths:</b> walking 3 right and 2 up is choosing which 2 of the 5 moves are "up": C(5,2) = 10.</li>
</ul>
<p>Learn C(n,2) = n(n−1)/2. It counts handshakes, pairs and head-to-head games.</p>` },

    { id: 'andor', name: 'And, Or, Not', tag: 'Combining events',
      lesson: `
<ul>
<li><b>AND, when events are independent: multiply.</b> P(heads and a six) = 1/2 × 1/6 = 1/12.</li>
<li><b>OR: add, then take away the overlap.</b> P(A or B) = P(A) + P(B) − P(A and B). For a heart or an ace: 13/52 + 4/52 − 1/52 = 16/52.</li>
<li><b>NOT:</b> P(not A) = 1 − P(A).</li>
<li><b>Without replacement:</b> the second draw depends on the first. Both red from 4 red and 6 blue: 4/10 × 3/9 = 2/15.</li>
<li><b>"Exactly one" in two draws:</b> red then blue, plus blue then red. That's 2 × (4/10 × 6/9) = 8/15.</li>
</ul>
<p>Check: P(both red) + P(exactly one) + P(both blue) must add to 1. Here 2/15 + 8/15 + 5/15 = 1. If yours don't, you've made a mistake.</p>` },

    { id: 'cond', name: 'Conditional & Bayes', tag: 'Update when you learn something',
      lesson: `
<p>P(A given B), written P(A | B), means you <i>know</i> B happened, so you throw away every outcome where it didn't.</p>
<pre>P(A | B) = P(A and B) / P(B)</pre>
<p><b>Example:</b> two dice, and at least one is a 6. Then 11 outcomes are left (36 − 25). Only (6,6) is a double six, so the answer is 1/11, not 1/6.</p>
<h3>Bayes with natural frequencies (the easiest way)</h3>
<p>1 in 100 people has a disease. The test catches 90% of sick people but also flags 10% of healthy people. You test positive. What's the chance you're sick?</p>
<pre>Imagine 1000 people:  10 sick → 9 test positive
                      990 healthy → 99 test positive
P(sick | positive) = 9 / (9 + 99) = 9/108 = 1/12 ≈ 8%</pre>
<p>Most people guess 90%. Trading firms test this because getting it wrong means misreading information, like a big trade or a news flash.</p>
<p><b>The method:</b> imagine a crowd. Split it by the first fact, then by the second. Then count the people who match what you know.</p>` },

    { id: 'ev', name: 'Expected Value', tag: 'The number traders actually use',
      lesson: `
<p>Expected value (EV) is the average result if you repeated something many times. It's what a fair price means.</p>
<pre>EV = Σ (value × probability)</pre>
<ul>
<li><b>One die:</b> (1+2+3+4+5+6)/6 = 3.5.</li>
<li><b>A bet</b> that wins £10 with chance 0.3 and loses £4 otherwise: 0.3 × 10 − 0.7 × 4 = 3 − 2.8 = £0.20. Take it.</li>
<li><b>Linearity:</b> the EV of a sum is the sum of the EVs, even when things are linked. So the EV of 10 dice is 35, and the expected number of sixes in 12 rolls is 12 × 1/6 = 2.</li>
<li><b>Waiting time:</b> if something happens with chance p each try, you wait 1/p tries on average. Rolling until a six takes 6 rolls on average.</li>
</ul>
<h3>Games with a choice</h3>
<p>You roll a die and can either keep the result or pay £1 to roll again. A reroll is worth 3.5 − 1 = 2.5, so keep anything above 2.5 (3, 4, 5 or 6) and reroll a 1 or 2:</p>
<pre>EV = (2.5 + 2.5 + 3 + 4 + 5 + 6)/6 = 23/6 ≈ 3.83</pre>
<p>Always compare what you have now with what the alternative is worth.</p>` },

    { id: 'seq', name: 'Sequences & Patterns', tag: 'Spot the rule fast',
      lesson: `
<p>Numerical reasoning sections love "what comes next?" Check these in order:</p>
<ol>
<li><b>Differences.</b> 3, 7, 11, 15 → +4 each time → 19.</li>
<li><b>Ratios.</b> 2, 6, 18, 54 → ×3 → 162.</li>
<li><b>Differences of the differences.</b> 2, 5, 10, 17, 26: the gaps are 3, 5, 7, 9, which grow by 2 → next gap 11 → 37.</li>
<li><b>Known shapes:</b> squares (1, 4, 9, 16), cubes (1, 8, 27, 64), triangular numbers (1, 3, 6, 10), primes (2, 3, 5, 7, 11).</li>
<li><b>Two sequences woven together:</b> 1, 10, 2, 20, 3, 30 → next is 4.</li>
<li><b>Each term from the two before it:</b> 2, 3, 5, 8, 13 → 21 (add the last two).</li>
<li><b>Alternating operations:</b> 3, 6, 8, 16, 18 → ×2, +2 → 36.</li>
</ol>
<p>Write the gaps under the numbers. Most of these are solved on paper in 20 seconds.</p>` },

    { id: 'dist', name: 'Distributions & Variance', tag: 'How spread out is it?',
      lesson: `
<h3>Binomial: n tries, each succeeding with chance p</h3>
<pre>P(exactly k successes) = C(n,k) × pᵏ × (1−p)ⁿ⁻ᵏ
mean = np        variance = np(1−p)</pre>
<p>Exactly 2 sixes in 4 rolls: C(4,2) × (1/6)² × (5/6)² = 6 × 25/1296 = 150/1296 ≈ 0.116.</p>
<h3>Variance and standard deviation</h3>
<ul>
<li>Variance = the average of (value − mean)². Standard deviation (sd) = √variance.</li>
<li>One die: variance 35/12 ≈ 2.92.</li>
<li>Var(aX + b) = a² Var(X). Adding a constant doesn't change the spread, but scaling does, squared.</li>
<li>For <b>independent</b> things, variances add, so the variance of the sum of n dice is n × 35/12.</li>
<li>So the sd grows like √n: the number of heads in 100 flips has sd √(100 × ½ × ½) = 5.</li>
</ul>
<h3>Normal distribution: the 68–95–99.7 rule</h3>
<p>68% of results lie within 1 sd of the mean, 95% within 2 sd and 99.7% within 3 sd. So P(more than 1 sd above the mean) ≈ 16%, and P(more than 2 sd above) ≈ 2.5%.</p>` },

    { id: 'mm', name: 'Trading & Betting', tag: 'Turn probability into prices',
      lesson: `
<ul>
<li><b>Fair value</b> = the expected value. A contract paying the sum of two dice is worth 7.</li>
<li><b>A market</b> is a <b>bid</b> (the price you'll buy at) and an <b>ask</b> or offer (the price you'll sell at). For example, 6.5 bid, 7.5 offered ("6.5 at 7.5").</li>
<li><b>Edge:</b> if your fair value is 7 and someone buys from you at 7.5, you expect to make 0.5 per contract.</li>
<li><b>Trading against a market:</b> if your fair value is above their ask, buy (lift the offer). If it's below their bid, sell (hit the bid). If it's in between, do nothing.</li>
<li><b>P&L:</b> long n at price p, settling at S, gives n(S − p). Short gives n(p − S).</li>
</ul>
<h3>Odds and sizing</h3>
<ul>
<li>Decimal odds d imply a probability of 1/d. If two bookmakers' implied probabilities for the two outcomes add to <b>less than 1</b>, you can bet on both and lock in a profit (arbitrage).</li>
<li><b>Kelly criterion:</b> bet a fraction f = p − (1−p)/b of your money, where b is the net payout per £1 staked. At even money (b = 1) with p = 0.6, f = 0.2.</li>
</ul>
<p>Interviewers will ask you to "make a market" in something uncertain. Give a fair value, quote a bid and ask around it, and adjust when someone trades with you. Their trade is information.</p>` },

    { id: 'logic', name: 'Logic & Brainteasers', tag: 'Don\'t trust your first instinct',
      lesson: `
<ul>
<li><b>Intuition traps.</b> A bat and ball cost £1.10, and the bat costs £1 more than the ball. The ball costs 5p, not 10p. Write it as an equation: b + (b + 1) = 1.10.</li>
<li><b>Clock angles.</b> The hour hand moves 30° per hour plus 0.5° per minute, and the minute hand moves 6° per minute. The angle is |30h − 5.5m|; if that's over 180, take 360 minus it.</li>
<li><b>Working together.</b> If A takes a hours and B takes b, their rates add: 1/a + 1/b. Together they take ab/(a+b) hours.</li>
<li><b>Average speed on a round trip</b> isn't the simple average. It's 2ab/(a+b).</li>
<li><b>Trailing zeros of n!</b> = n/5 + n/25 + n/125 + … (rounding each down), because each zero needs a 5 to pair with a 2.</li>
<li><b>Lockers:</b> locker k is toggled once for each of its factors. Only perfect squares have an odd number of factors, so only they end up open.</li>
</ul>
<p>When something feels too easy in a test built to trip you up, check it.</p>` },

    { id: 'adv', name: 'Advanced Probability', tag: 'Interview-level ideas',
      lesson: `
<ul>
<li><b>Races.</b> You and I take turns rolling, and the first to roll a 6 wins; you go first. You win on your first roll (1/6), or if we both miss and the game restarts: P = 1/6 + (25/36)P, so P = 6/11. In general P(first player wins) = 1/(2 − p).</li>
<li><b>"A before B".</b> Ignore every roll where neither happens. P(A first) = P(A)/(P(A) + P(B)). P(sum 7 before sum 8 with two dice) = 6/(6 + 5) = 6/11.</li>
<li><b>Maximum of several dice.</b> P(max ≤ k) = (k/6)ⁿ, so P(max = k) = (k/6)ⁿ − ((k−1)/6)ⁿ.</li>
<li><b>Gambler's ruin.</b> In a fair game where you start with k and stop at 0 or N, P(reaching N) = k/N, and the expected number of rounds is k(N − k).</li>
<li><b>Waiting for patterns.</b> The expected flips to see HH is 6, to see HT is 4, and to see HHH is 14. The expected rolls to see every face of a die is 6(1 + 1/2 + … + 1/6) = 14.7.</li>
</ul>
<p><b>The big idea:</b> "condition on the first step". Write what happens after one move and solve the equation, as with 6/11 above.</p>` },
    { id: 'markov', name: 'Markov Chains & Recursion', tag: 'States, equations, long-run behaviour',
      lesson: `
<ul>
<li><b>Method:</b> name the states, write "E = 1 + (chance × E of where you go next)" for each, and solve.</li>
<li><b>n heads in a row:</b> 2ⁿ⁺¹ − 2 flips on average (2, 6, 14, 30).</li>
<li><b>Two in a row with chance p:</b> (1 + p)/p². Two sixes in a row: 42 rolls.</li>
<li><b>Biased gambler's ruin:</b> with r = (1 − p)/p, P(reach N from k) = (1 − rᵏ)/(1 − rᴺ).</li>
<li><b>Two-state long run:</b> flow out of a state = flow in. With a = P(stay sunny) and b = P(rain → sun), the sunny fraction is b/(1 − a + b).</li>
<li><b>Walk with a wall:</b> from 0, reflected at 0, expected time to reach N is N².</li>
</ul>` },

    { id: 'cont', name: 'Continuous Probability', tag: 'Lengths and areas',
      lesson: `
<ul>
<li><b>Uniform on [0, L]:</b> probability = length / L. Mean (a + b)/2, variance (b − a)²/12.</li>
<li><b>Two uniforms on [0,1]:</b> draw the unit square; probability = area.</li>
<li>P(X + Y < t) = t²/2 for t ≤ 1, and 1 − (2 − t)²/2 for 1 ≤ t ≤ 2.</li>
<li><b>Meeting problem:</b> each waits a fraction w of the window: P(meet) = 1 − (1 − w)².</li>
<li><b>n uniforms:</b> E(min) = 1/(n + 1), E(max) = n/(n + 1).</li>
<li><b>Broken stick:</b> P(the three pieces make a triangle) = 1/4.</li>
</ul>` },

    { id: 'classic', name: 'Interview Classics', tag: 'The questions traders actually get',
      lesson: `
<ul>
<li><b>Stopping games:</b> work backwards. Keep a roll if it beats the value of continuing. Up to 1, 2, 3, 4 rolls: 3.5, 4.25, 4.67, 4.94.</li>
<li><b>Roll again on the top face:</b> E = mean + (1/n) E, so E = mean × n/(n − 1). A die: 4.2.</li>
<li><b>First special card:</b> N cards with k special, expected position (N + 1)/(k + 1). First ace: 10.6.</li>
<li><b>Conditional expectation:</b> average only over the outcomes you're told happened.</li>
<li><b>Risk of two positions:</b> Var(X ± Y) = Var X + Var Y ± 2ρ σx σy.</li>
<li><b>Out loud:</b> restate, small case, name the method, estimate, then exact, then sanity check.</li>
</ul>` },
  ];

  // ---------------------------------------------------------------- 1 mental
  skill('mental', 'm_add', 'Add & subtract', () => {
    const a = ri(120, 989), b = ri(105, 899);
    if (Math.random() < 0.5) {
      const [x, y] = a >= b ? [a, b] : [b, a], h = Math.floor(y / 100) * 100;
      return { text: `${x} − ${y}`, ans: x - y, kind: 'int', steps: [`Take off the hundreds: ${x} − ${h} = ${x - h}`, `Then the rest: ${x - h} − ${y - h} = ${x - y}`] };
    }
    const h = Math.floor(b / 100) * 100;
    return { text: `${a} + ${b}`, ans: a + b, kind: 'int', steps: [`Hundreds first: ${a} + ${h} = ${a + h}`, `Then the rest: ${a + h} + ${b - h} = ${a + b}`] };
  });
  skill('mental', 'm_mul', 'Multiply', () => {
    let a, b;
    if (Math.random() < 0.5) { a = ri(12, 99); b = ri(3, 9); } else { a = ri(12, 49); b = ri(11, 29); }
    const big = b > 9 ? b : a, small = b > 9 ? a : b;
    const t = big - big % 10, u = big % 10;
    return { text: `${a} × ${b}`, ans: a * b, kind: 'int', wrong: [a * b + 10, a * b - 10],
      steps: [`Split ${big} into ${t} + ${u}`, `${small} × ${t} = ${small * t}` + (u ? ` and ${small} × ${u} = ${small * u}` : ''), `Total: ${a * b}`] };
  });
  skill('mental', 'm_div', 'Divide', () => {
    const b = ri(3, 12), c = ri(12, 99), t = c - c % 10;
    return { text: `${b * c} ÷ ${b}`, ans: c, kind: 'int',
      steps: [`Ask: ${b} × what = ${b * c}?`, `${b} × ${t} = ${b * t}, leaving ${b * c - b * t}` + (c % 10 ? ` = ${b} × ${c % 10}` : ''), `So the answer is ${c}`] };
  });
  skill('mental', 'm_pct', 'Percentages', () => {
    const p = pick([5, 10, 12.5, 15, 20, 25, 30, 35, 40, 45, 60, 75]);
    const N = ri(1, 25) * 40, ans = N * p / 100;
    const steps = p === 12.5 ? [`12.5% = 1/8`, `${N} ÷ 8 = ${ans}`]
      : p === 25 || p === 75 ? [`${p}% = ${p / 25}/4`, `${N} ÷ 4 = ${N / 4}` + (p === 75 ? `, × 3 = ${ans}` : '')]
      : [`10% of ${N} = ${N / 10}`, `${p}% = ${p / 10} × 10% = ${ans}`];
    return { text: `${p}% of ${N}`, ans, kind: 'num', tol: 1e-6, steps };
  });
  skill('mental', 'm_dec', 'Decimals', () => {
    if (Math.random() < 0.5) {
      const a = ri(2, 9), b = ri(2, 9);
      return { text: `0.${a} × 0.${b}`, ans: a * b / 100, kind: 'num', tol: 1e-6, wrong: [a * b / 10, a * b / 1000],
        steps: [`Ignore the points: ${a} × ${b} = ${a * b}`, `Two decimal places in total, so ${dec(a * b / 100, 4)}`] };
    }
    const x = ri(11, 49), y = ri(2, 9);
    return { text: `${dec(x / 10)} × ${y}`, ans: x * y / 10, kind: 'num', tol: 1e-6, wrong: [x * y, x * y / 100],
      steps: [`Ignore the point: ${x} × ${y} = ${x * y}`, `One decimal place, so ${dec(x * y / 10)}`] };
  });
  const FR = [[1, 8], [3, 8], [5, 8], [7, 8], [1, 6], [5, 6], [1, 3], [2, 3], [1, 9], [2, 9], [4, 9], [5, 9], [1, 7], [2, 7], [3, 7], [1, 12], [5, 12], [7, 12], [1, 16], [3, 16], [1, 11], [3, 11], [1, 15], [2, 15], [3, 40]];
  skill('mental', 'm_frac2dec', 'Fraction → decimal', () => {
    const [n, d] = pick(FR);
    const hint = { 8: '1/8 = 0.125', 6: '1/6 = 0.1667', 3: '1/3 = 0.333', 9: 'ninths repeat: n/9 = 0.nnn', 7: '1/7 = 0.142857', 12: '1/12 = 0.0833', 16: '1/16 = 0.0625', 11: 'n/11 = n × 0.0909', 15: '1/15 = 0.0667', 40: '1/40 = 0.025' }[d];
    return { text: `${n}/${d} as a decimal (3 dp)`, ans: n / d, kind: 'num', tol: 0.0006, steps: [`Anchor: ${hint}`, `${n} × that = ${dec(n / d, 4)}`] };
  });
  skill('mental', 'm_sq', 'Squares', () => {
    const n = pick([ri(11, 25), ri(41, 59), ri(91, 99), ri(26, 39)]);
    const base = n >= 41 && n <= 59 ? 50 : Math.round(n / 10) * 10, d = n - base;
    if (d === 0) return { text: `${n}²`, ans: n * n, kind: 'int', steps: [`${n} × ${n} = ${n * n}`] };
    const s = d < 0 ? '−' : '+';
    return { text: `${n}²`, ans: n * n, kind: 'int',
      steps: [`${n} = ${base} ${s} ${Math.abs(d)}`, `(${base} ${s} ${Math.abs(d)})² = ${base * base} ${s} ${2 * base * Math.abs(d)} + ${d * d}`, `= ${n * n}`] };
  });

  // Instant-recall facts from the "things to memorise" page.
  const FACTS = [];
  for (let n = 11; n <= 30; n++) FACTS.push([`${n}²`, n * n, `${n}² = ${n * n}`]);
  for (const n of [35, 45, 55, 65, 75, 85, 95]) FACTS.push([`${n}²`, n * n, `${Math.floor(n / 10)} × ${Math.floor(n / 10) + 1} = ${Math.floor(n / 10) * (Math.floor(n / 10) + 1)}, then 25`]);
  for (let n = 2; n <= 9; n++) FACTS.push([`${n}³`, n ** 3, `${n}³ = ${n ** 3}`]);
  for (let n = 5; n <= 10; n++) FACTS.push([`2^${n}`, 2 ** n, `2^${n} = ${2 ** n}`]);
  [[4, 24], [5, 120], [6, 720], [7, 5040], [8, 40320]].forEach(([n, v]) => FACTS.push([`${n}!`, v, `${n}! = ${v}`]));
  [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].forEach(t => FACTS.push([`Two dice: how many of the 36 outcomes total ${t}?`, 6 - Math.abs(t - 7), 'Ways go 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1 for totals 2 to 12']));
  skill('mental', 'm_recall', 'Memory drill', () => {
    const [q, a, why] = pick(FACTS);
    return { text: q, ans: a, kind: 'int', steps: [why] };
  });

  // ---------------------------------------------------------------- 2 fractions
  const DENS = [2, 3, 4, 5, 6, 8, 10, 12];
  const randFrac = () => { const d = pick(DENS); return F(ri(1, d - 1), d); };
  skill('fractions', 'f_add', 'Add fractions', () => {
    const a = randFrac(), b = randFrac(), L = lcm(a.d, b.d), s = a.add(b);
    return { text: `${a} + ${b}`, ans: s, kind: 'frac', wrong: [F(a.n + b.n, a.d + b.d)],
      steps: [`Common bottom: ${L}`, `${a.n * L / a.d}/${L} + ${b.n * L / b.d}/${L} = ${a.n * L / a.d + b.n * L / b.d}/${L}`, `Simplify: ${s}`] };
  });
  skill('fractions', 'f_mul', 'Multiply fractions', () => {
    const a = randFrac(), b = randFrac(), p = a.mul(b);
    return { text: `${a} × ${b}`, ans: p, kind: 'frac', steps: [`Tops: ${a.n} × ${b.n} = ${a.n * b.n}. Bottoms: ${a.d} × ${b.d} = ${a.d * b.d}`, `Simplify: ${p}`] };
  });
  skill('fractions', 'f_of', '"Of" chains', () => {
    const a = randFrac(), b = randFrac(), N = a.d * b.d * ri(1, 5), ans = a.mul(b).mul(N);
    return { text: `${a} of ${b} of ${N}`, ans, kind: 'frac', steps: [`${b} of ${N} = ${b.mul(N)}`, `${a} of that = ${ans}`] };
  });
  skill('fractions', 'f_odds', 'Odds → probability', () => {
    const r = Math.random();
    if (r < 0.35) { const a = ri(2, 9), b = ri(1, 3); if (gcd(a, b) > 1) return SK.f_odds.gen();
      return { text: `The odds are ${a} to ${b} against. What is the probability of winning?`, ans: F(b, a + b), kind: 'prob', wrong: [F(b, a), F(a, a + b)], steps: [`${a} parts lose, ${b} part${b > 1 ? 's' : ''} win: ${a + b} parts in total`, `P(win) = ${b}/${a + b}`] }; }
    if (r < 0.6) { const a = ri(2, 5), b = 1;
      return { text: `The odds are ${a} to ${b} on (in favour). What is the probability of winning?`, ans: F(a, a + b), kind: 'prob', wrong: [F(b, a + b)], steps: [`${a} parts win, 1 part loses`, `P(win) = ${a}/${a + 1}`] }; }
    const d = pick([F(5, 4), F(3, 2), F(2), F(5, 2), F(3), F(4), F(5), F(8), F(10)]);
    return { text: `A betting site offers decimal odds of ${dec(d.v, 2)}. What probability does that imply?`, ans: F(1).div(d), kind: 'prob', steps: [`Implied probability = 1 / decimal odds`, `1 / ${dec(d.v, 2)} = ${F(1).div(d)}`] };
  });
  skill('fractions', 'f_cmp', 'Compare fractions', () => {
    let a, b;
    do { a = F(ri(2, 9), ri(5, 13)); b = F(ri(2, 9), ri(5, 13)); } while (a.v >= 1 || b.v >= 1 || a.n * b.d === b.n * a.d || Math.abs(a.v - b.v) > 0.08);
    const big = a.v > b.v ? 0 : 1;
    return { text: `Which is larger?`, kind: 'choice', options: [String(a), String(b)], ans: big,
      steps: [`Cross-multiply: ${a.n} × ${b.d} = ${a.n * b.d} and ${b.n} × ${a.d} = ${b.n * a.d}`, `So ${big ? b : a} is larger`] };
  });

  // ---------------------------------------------------------------- 3 first probability
  skill('prob1', 'p_die', 'One die', () => {
    const s = pick([6, 6, 8, 10, 12, 20]);
    const k = ri(2, s - 1);
    const ev = pick([
      { d: `at least ${k}`, f: x => x >= k }, { d: `at most ${k}`, f: x => x <= k }, { d: 'even', f: x => x % 2 === 0 },
      { d: 'a multiple of 3', f: x => x % 3 === 0 }, { d: 'a prime number', f: isPrime }]);
    const good = range(1, s).filter(ev.f), ans = F(good.length, s);
    return { text: `You roll a fair ${s}-sided die (numbered 1 to ${s}). What is the probability the result is ${ev.d}?`, ans, kind: 'prob',
      steps: [`Outcomes you want: ${good.length <= 10 ? good.join(', ') : good.length + ' of them'} (${good.length})`, `Total: ${s}`, `P = ${good.length}/${s} = ${ans}`], sim: () => +ev.f(die(s)) };
  });
  const twoDiceEvents = () => {
    const s = ri(2, 12), t = ri(7, 11);
    return pick([
      { d: `the sum is ${s}`, f: (a, b) => a + b === s }, { d: `the sum is at least ${t}`, f: (a, b) => a + b >= t },
      { d: 'they show a double', f: (a, b) => a === b }, { d: 'at least one die is a 6', f: (a, b) => a === 6 || b === 6 },
      { d: 'the product is even', f: (a, b) => (a * b) % 2 === 0 }, { d: 'the two dice differ by exactly 2', f: (a, b) => Math.abs(a - b) === 2 }]);
  };
  skill('prob1', 'p_2dice', 'Two dice', () => {
    const ev = twoDiceEvents(), good = DICE.filter(([a, b]) => ev.f(a, b)), ans = F(good.length, 36);
    return { text: `You roll two fair dice. What is the probability ${ev.d}?`, ans, kind: 'prob', wrong: [F(good.length, 21)],
      steps: [`36 equally likely outcomes (die 1, die 2)`, `Favourable: ${good.length <= 8 ? good.map(p => `(${p})`).join(' ') : good.length + ' outcomes'}`, `P = ${good.length}/36 = ${ans}`],
      sim: () => +ev.f(die(), die()) };
  });
  const CARD_EVENTS = [
    { d: 'a heart', f: c => c.s === 0 }, { d: 'a face card (J, Q or K)', f: c => c.r >= 10 }, { d: 'an ace', f: c => c.r === 0 },
    { d: 'a red king', f: c => c.r === 12 && c.s < 2 }, { d: 'an ace or a heart', f: c => c.r === 0 || c.s === 0 },
    { d: 'a face card or a heart', f: c => c.r >= 10 || c.s === 0 }, { d: 'a red card or a king', f: c => c.s < 2 || c.r === 12 },
    { d: 'not a spade', f: c => c.s !== 3 }];
  const card = i => ({ r: i % 13, s: Math.floor(i / 13) });
  skill('prob1', 'p_cards', 'Cards', () => {
    const ev = pick(CARD_EVENTS), n = range(0, 51).filter(i => ev.f(card(i))).length, ans = F(n, 52);
    return { text: `You draw one card from a shuffled 52-card deck. What is the probability it is ${ev.d}?`, ans, kind: 'prob',
      steps: [`Count the cards that fit${ev.d.includes(' or ') ? ', without counting any card twice' : ''}: ${n}`, `P = ${n}/52 = ${ans}`], sim: () => +ev.f(card(ri(0, 51))) };
  });
  skill('prob1', 'p_coins', 'Coin flips', () => {
    const n = ri(2, 6);
    if (Math.random() < 0.3) {
      const ans = F(1).sub(F(1, 2 ** n));
      return { text: `You flip a fair coin ${n} times. What is the probability of at least one head?`, ans, kind: 'prob', wrong: [F(n, 2 ** n), F(1, 2)],
        steps: [`Complement: P(no heads) = (1/2)^${n} = 1/${2 ** n}`, `P = 1 − 1/${2 ** n} = ${ans}`], sim: () => +range(1, n).some(() => Math.random() < 0.5) };
    }
    // Only sequences short enough to list by hand: C(n,k) is taught in the next unit (see c_coins).
    const m = ri(2, 3), k = ri(0, m);
    const seqs = range(0, 2 ** m - 1).map(i => range(0, m - 1).map(j => (i >> j) & 1 ? 'H' : 'T').join('')).filter(q => q.split('H').length - 1 === k);
    const ans = F(seqs.length, 2 ** m);
    return { text: `You flip a fair coin ${m} times. What is the probability of exactly ${k} head${k === 1 ? '' : 's'}?`, ans, kind: 'prob', wrong: [F(1, 2 ** m), F(1, m + 1)],
      steps: [`There are 2^${m} = ${2 ** m} equally likely sequences`, `List the ones that fit: ${seqs.join(', ')} (${seqs.length})`, `P = ${seqs.length}/${2 ** m} = ${ans}`],
      sim: () => +(range(1, m).filter(() => Math.random() < 0.5).length === k) };
  });
  skill('prob1', 'p_atleast', '"At least one"', () => {
    const n = ri(2, 4), k = pick([1, 1, 2]), q = F(6 - k, 6), ans = F(1).sub(q.pow(n));
    const what = k === 1 ? 'a 6' : 'a 5 or a 6';
    return { text: `You roll a fair die ${n} times. What is the probability you get ${what} at least once?`, ans, kind: 'prob', wrong: [F(n * k, 6), q.pow(n)],
      steps: [`Complement: P(never) = (${q})^${n} = ${q.pow(n)}`, `P(at least once) = 1 − ${q.pow(n)} = ${ans}`], sim: () => +range(1, n).some(() => die() > 6 - k) };
  });

  // ---------------------------------------------------------------- 4 counting
  skill('counting', 'c_perm', 'Arrangements (order matters)', () => {
    const n = ri(5, 12), k = ri(2, 4);
    return { text: `${n} runners in a race. How many different ways can the top ${k} places (1st, 2nd${k > 2 ? ', 3rd' : ''}${k > 3 ? ', 4th' : ''}) be filled?`, ans: P(n, k), kind: 'int', wrong: [C(n, k), n ** k],
      steps: [`${range(0, k - 1).map(i => n - i).join(' × ')}`, `= ${P(n, k)}`] };
  });
  skill('counting', 'c_comb', 'Choosing a group', () => {
    const n = ri(5, 12), k = ri(2, Math.min(5, n - 2));
    return { text: `How many ways can you choose a committee of ${k} from ${n} people?`, ans: C(n, k), kind: 'int', wrong: [P(n, k)],
      steps: [`Swapping two people changes nothing, so order doesn't matter: C(${n},${k})`, `${k} numbers down from ${n}: ${range(0, k - 1).map(i => n - i).join(' × ')} = ${P(n, k)}`, `Divide by ${k}! = ${fact(k)}: ${C(n, k)}`] };
  });
  const WORDS = ['LEVEL', 'BANANA', 'APPLE', 'TOFFEE', 'LETTER', 'BOOK', 'PEPPER', 'STATS', 'DADDY', 'ALPHA', 'COFFEE', 'MISSISSIPPI', 'TRADER', 'OPTION', 'MARKET', 'ARRAY'];
  skill('counting', 'c_coins', 'Coin flips: exactly k heads', () => {
    const n = ri(4, 6), k = ri(1, n - 1), ans = F(C(n, k), 2 ** n);
    return { text: `You flip a fair coin ${n} times. What is the probability of exactly ${k} head${k === 1 ? '' : 's'}?`, ans, kind: 'prob', wrong: [F(1, 2 ** n), F(1, n + 1)],
      steps: [`There are 2^${n} = ${2 ** n} equally likely sequences`, `Ways to place ${k} heads among ${n} flips: C(${n},${k}) = ${C(n, k)}`, `P = ${C(n, k)}/${2 ** n} = ${ans}`],
      sim: () => +(range(1, n).filter(() => Math.random() < 0.5).length === k) };
  });
  skill('counting', 'c_word', 'Letters with repeats', () => {
    const w = pick(WORDS), cnt = {};
    for (const ch of w) cnt[ch] = (cnt[ch] || 0) + 1;
    const reps = Object.entries(cnt).filter(([, c]) => c > 1), den = reps.reduce((m, [, c]) => m * fact(c), 1), ans = fact(w.length) / den;
    return { text: `How many different arrangements are there of the letters in ${w}?`, ans, kind: 'int', wrong: [fact(w.length)],
      steps: [`${w.length} letters: ${w.length}! = ${fact(w.length)}`, reps.length ? `Divide out repeats: ${reps.map(([ch, c]) => `${ch}×${c} → ${c}!`).join(', ')}` : 'No repeated letters', `${fact(w.length)} / ${den} = ${ans}`] };
  });
  skill('counting', 'c_atleast', 'At least one…', () => {
    const m = ri(4, 7), w = ri(3, 6), k = ri(3, 4), ans = C(m + w, k) - C(m, k);
    return { text: `A team of ${k} is picked from ${m} men and ${w} women. How many possible teams include at least one woman?`, ans, kind: 'int', wrong: [C(m + w, k), w * C(m + w - 1, k - 1)],
      steps: [`All teams: C(${m + w},${k}) = ${C(m + w, k)}`, `Teams with only men: C(${m},${k}) = ${C(m, k)}`, `${C(m + w, k)} − ${C(m, k)} = ${ans}`] };
  });
  skill('counting', 'c_grid', 'Grid paths', () => {
    const a = ri(2, 6), b = ri(2, 5);
    return { text: `On a grid you can only move right or up. How many shortest paths go from (0,0) to (${a},${b})?`, ans: C(a + b, a), kind: 'int', wrong: [a * b, 2 ** (a + b)],
      steps: [`Every path is ${a + b} moves: ${a} right and ${b} up`, `Choose which ${b} are "up": C(${a + b},${b}) = ${C(a + b, a)}`] };
  });
  skill('counting', 'c_pairs', 'Pairs & round tables', () => {
    const n = ri(5, 25);
    if (Math.random() < 0.5) return { text: `${n} people each shake hands once with everyone else. How many handshakes?`, ans: C(n, 2), kind: 'int', wrong: [n * (n - 1)],
      steps: [`Each handshake is a pair: C(${n},2) = ${n}×${n - 1}/2`, `= ${C(n, 2)}`] };
    const k = ri(4, 7);
    return { text: `In how many ways can ${k} people sit around a round table (rotations count as the same)?`, ans: fact(k - 1), kind: 'int', wrong: [fact(k)],
      steps: [`Fix one person's seat to remove rotations`, `Arrange the other ${k - 1}: ${k - 1}! = ${fact(k - 1)}`] };
  });

  // ---------------------------------------------------------------- 5 and / or
  skill('andor', 'a_indep', 'Independent events', () => {
    const p = F(ri(2, 8), 10), q = F(ri(2, 8), 10), np = F(1).sub(p), nq = F(1).sub(q);
    const v = pick([
      { d: 'both make money', a: p.mul(q), s: [`P(both) = ${dec(p.v)} × ${dec(q.v)}`], f: (x, y) => x && y },
      { d: 'neither makes money', a: np.mul(nq), s: [`P(neither) = ${dec(np.v)} × ${dec(nq.v)}`], f: (x, y) => !x && !y },
      { d: 'at least one makes money', a: F(1).sub(np.mul(nq)), s: [`P(neither) = ${dec(np.v)} × ${dec(nq.v)} = ${dec(np.mul(nq).v)}`, `P(at least one) = 1 − that`], f: (x, y) => x || y },
      { d: 'exactly one makes money', a: p.mul(nq).add(np.mul(q)), s: [`A only: ${dec(p.v)} × ${dec(nq.v)} = ${dec(p.mul(nq).v)}`, `B only: ${dec(np.v)} × ${dec(q.v)} = ${dec(np.mul(q).v)}`, 'Add them'], f: (x, y) => x !== y }]);
    return { text: `Two independent trades: A makes money with probability ${dec(p.v)}, B with probability ${dec(q.v)}. What is the probability ${v.d}?`, ans: v.a, kind: 'prob', tol: 0.005,
      wrong: [p.add(q).v <= 1 ? p.add(q) : p.mul(q)], steps: [...v.s, `= ${dec(v.a.v, 4)}`], sim: () => +v.f(Math.random() < p.v, Math.random() < q.v) };
  });
  skill('andor', 'a_urn2', 'Drawing without replacement', () => {
    const r = ri(2, 7), b = ri(2, 7), n = r + b, tot = n * (n - 1);
    const v = pick([
      { d: 'both are red', a: F(r * (r - 1), tot), s: [`${r}/${n} × ${r - 1}/${n - 1}`], f: (x, y) => x && y },
      { d: 'one is red and one is blue', a: F(2 * r * b, tot), s: [`Red then blue: ${r}/${n} × ${b}/${n - 1}`, `Blue then red: the same`, `Double it`], f: (x, y) => x !== y },
      { d: 'at least one is red', a: F(1).sub(F(b * (b - 1), tot)), s: [`P(both blue) = ${b}/${n} × ${b - 1}/${n - 1} = ${F(b * (b - 1), tot)}`, `1 − that`], f: (x, y) => x || y }]);
    return { text: `A bag holds ${r} red and ${b} blue balls. You draw two without putting the first back. What is the probability ${v.d}?`, ans: v.a, kind: 'prob',
      wrong: [v.d.startsWith('both') ? F(r * r, n * n) : F(r * b, tot)], steps: [...v.s, `= ${v.a}`],
      sim: () => { const bag = shuffle([...Array(r).fill(1), ...Array(b).fill(0)]); return +v.f(!!bag[0], !!bag[1]); } };
  });
  skill('andor', 'a_incl', 'Either / or (overlap)', () => {
    const N = pick([50, 60, 100, 120]); let a, b;
    do { a = ri(2, 7); b = ri(2, 7); } while (a === b);
    const L = lcm(a, b), ca = Math.floor(N / a), cb = Math.floor(N / b), cl = Math.floor(N / L), ans = F(ca + cb - cl, N);
    return { text: `A number is picked at random from 1 to ${N}. What is the probability it is divisible by ${a} or by ${b}?`, ans, kind: 'prob', wrong: [F(ca + cb, N)],
      steps: [`Divisible by ${a}: ${ca}. By ${b}: ${cb}`, `By both (by ${L}): ${cl}, counted twice, so subtract once`, `(${ca} + ${cb} − ${cl})/${N} = ${ans}`], sim: () => { const x = ri(1, N); return +(x % a === 0 || x % b === 0); } };
  });
  skill('andor', 'a_cards2', 'Two cards', () => {
    const v = pick([
      { d: 'both aces', a: F(4 * 3, 52 * 51), s: ['4/52 × 3/51'], f: (x, y) => x.r === 0 && y.r === 0 },
      { d: 'both hearts', a: F(13 * 12, 52 * 51), s: ['13/52 × 12/51'], f: (x, y) => x.s === 0 && y.s === 0 },
      { d: 'the same suit', a: F(12, 51), s: ['The first card can be anything', 'The second must match its suit: 12/51'], f: (x, y) => x.s === y.s },
      { d: 'a pair (same rank)', a: F(3, 51), s: ['The first card can be anything', 'The second must match its rank: 3/51'], f: (x, y) => x.r === y.r },
      { d: 'different colours', a: F(26, 51), s: ['The first card can be anything', '26 of the remaining 51 are the other colour'], f: (x, y) => (x.s < 2) !== (y.s < 2) }]);
    return { text: `You draw two cards from a shuffled deck. What is the probability they are ${v.d}?`, ans: v.a, kind: 'prob', steps: [...v.s, `= ${v.a}`],
      sim: () => { const i = ri(0, 51); let j; do j = ri(0, 51); while (j === i); return +v.f(card(i), card(j)); } };
  });

  // ---------------------------------------------------------------- 6 conditional
  skill('cond', 'b_children', 'Two children', () => {
    const older = Math.random() < 0.4;
    return older
      ? { text: `A family has two children. The older one is a boy. What is the probability both are boys?`, ans: F(1, 2), kind: 'prob', wrong: [F(1, 3), F(1, 4)],
          steps: ['Knowing the older is a boy says nothing about the younger', 'P = 1/2'], sim: () => { const a = Math.random() < .5, b = Math.random() < .5; return a ? +b : null; } }
      : { text: `A family has two children, and at least one is a boy. What is the probability both are boys?`, ans: F(1, 3), kind: 'prob', wrong: [F(1, 2), F(1, 4)],
          steps: ['Equally likely: BB, BG, GB, GG', '"At least one boy" rules out GG, leaving 3', 'Only BB is two boys: 1/3'], sim: () => { const a = Math.random() < .5, b = Math.random() < .5; return a || b ? +(a && b) : null; } };
  });
  skill('cond', 'b_urns', 'Which bag was it?', () => {
    const a1 = ri(1, 6), a2 = ri(1, 6), b1 = ri(1, 6), b2 = ri(1, 6);
    if (a1 * (b1 + b2) === b1 * (a1 + a2)) return SK.b_urns.gen();
    const pa = F(a1, a1 + a2), pb = F(b1, b1 + b2), ans = pa.div(pa.add(pb));
    return { text: `Bag A has ${a1} red and ${a2} blue balls. Bag B has ${b1} red and ${b2} blue. You pick a bag at random and draw a red ball. What is the probability it came from bag A?`, ans, kind: 'prob', wrong: [F(1, 2), pa],
      steps: [`P(red | A) = ${pa}, P(red | B) = ${pb}`, `Each bag is equally likely, so P(A | red) = ${pa} / (${pa} + ${pb})`, `= ${ans}`],
      sim: () => { const A = Math.random() < .5; const red = A ? ri(1, a1 + a2) <= a1 : ri(1, b1 + b2) <= b1; return red ? +A : null; } };
  });
  skill('cond', 'b_test', 'Medical-test Bayes', () => {
    const N = pick([20, 50, 100]), sens = pick([80, 90, 95, 99]), fpr = pick([5, 10, 20]);
    const M = N * 100, sick = 100, tp = sens, fp = fpr * (N - 1), ans = F(tp, tp + fp);
    return { text: `1 in ${N} people has a condition. A test spots ${sens}% of people who have it, but also wrongly flags ${fpr}% of people who don't. Someone tests positive. What is the probability they have it?`, ans, kind: 'prob', tol: 0.005, wrong: [F(sens, 100), F(100 - fpr, 100)],
      steps: [`Imagine ${M} people: ${sick} have it, ${M - sick} don't`, `True positives: ${sens}% of ${sick} = ${tp}`, `False positives: ${fpr}% of ${M - sick} = ${fp}`, `P = ${tp} / (${tp} + ${fp}) = ${ans} ≈ ${pct(ans)}`],
      sim: () => { const has = Math.random() < 1 / N; const pos = has ? Math.random() < sens / 100 : Math.random() < fpr / 100; return pos ? +has : null; } };
  });
  skill('cond', 'b_dice', 'Dice, given a clue', () => {
    const s = ri(4, 10);
    const v = pick([
      { g: 'at least one die is a 6', e: 'both are 6s', G: (a, b) => a === 6 || b === 6, E: (a, b) => a === 6 && b === 6 },
      { g: 'the sum is 8', e: 'at least one die is a 6', G: (a, b) => a + b === 8, E: (a, b) => a === 6 || b === 6 },
      { g: 'the first die is even', e: `the sum is ${s}`, G: a => a % 2 === 0, E: (a, b) => a + b === s },
      { g: 'the sum is at least 10', e: 'they show a double', G: (a, b) => a + b >= 10, E: (a, b) => a === b },
      { g: 'the dice show different numbers', e: 'the sum is 7', G: (a, b) => a !== b, E: (a, b) => a + b === 7 },
      { g: 'the sum is even', e: 'both dice are odd', G: (a, b) => (a + b) % 2 === 0, E: (a, b) => a % 2 === 1 && b % 2 === 1 }]);
    const given = DICE.filter(([a, b]) => v.G(a, b)), both = given.filter(([a, b]) => v.E(a, b)), ans = F(both.length, given.length);
    return { text: `You roll two dice. You're told ${v.g}. What is the probability ${v.e}?`, ans, kind: 'prob', wrong: [F(DICE.filter(([a, b]) => v.E(a, b)).length, 36)],
      steps: [`Outcomes where ${v.g}: ${given.length}`, `Of those, ${v.e}: ${both.length}${both.length <= 6 ? ' (' + both.map(p => `(${p})`).join(' ') + ')' : ''}`, `P = ${both.length}/${given.length} = ${ans}`],
      sim: () => { const a = die(), b = die(); return v.G(a, b) ? +v.E(a, b) : null; } };
  });
  skill('cond', 'b_coin', 'The trick coin', () => {
    const n = ri(3, 10), k = ri(1, 4), ans = F(2 ** k, 2 ** k + n - 1);
    return { text: `A bag has ${n} coins: ${n - 1} fair and 1 with heads on both sides. You pick one at random and flip it ${k} time${k > 1 ? 's' : ''}: all heads. What is the probability you picked the two-headed coin?`, ans, kind: 'prob', wrong: [F(1, n), F(1, 2)],
      steps: [`Two-headed: (1/${n}) × 1`, `Fair: (${n - 1}/${n}) × (1/2)^${k}`, `Multiply both by ${n} × ${2 ** k}: ${2 ** k} vs ${n - 1}`, `P = ${2 ** k}/(${2 ** k} + ${n - 1}) = ${ans}`],
      sim: () => { const trick = ri(1, n) === 1; const all = trick || range(1, k).every(() => Math.random() < .5); return all ? +trick : null; } };
  });

  // ---------------------------------------------------------------- 7 expected value
  skill('ev', 'e_die', 'Dice games', () => {
    const v = pick([
      { d: 'win £ equal to the number shown', f: x => x },
      { d: 'win £ equal to the square of the number shown', f: x => x * x },
      { d: 'win £10 if you roll a 6 and nothing otherwise', f: x => (x === 6 ? 10 : 0) },
      { d: 'win £ equal to the number if it is even, and pay £1 if it is odd', f: x => (x % 2 ? -1 : x) },
      { d: 'win £12 on a prime (2, 3 or 5) and pay £6 otherwise', f: x => (isPrime(x) ? 12 : -6) },
      { d: 'win £ equal to double the number, minus £5', f: x => 2 * x - 5 }]);
    const vals = range(1, 6).map(v.f), ans = F(vals.reduce((a, b) => a + b, 0), 6);
    return { text: `Roll one fair die and ${v.d}. What is the game worth on average (its fair price)?`, ans, kind: 'money',
      steps: [`Payouts for 1 to 6: ${vals.join(', ')}`, `Average: ${vals.reduce((a, b) => a + b, 0)}/6 = ${ans}${ans.d > 1 ? ' ≈ ' + dec(ans.v, 2) : ''}`], sim: () => v.f(die()) };
  });
  skill('ev', 'e_bet', 'Value of a bet', () => {
    const p = F(ri(1, 9), 10), W = ri(2, 20), L = ri(1, 15), ans = p.mul(W).sub(F(1).sub(p).mul(L));
    return { text: `A bet wins £${W} with probability ${dec(p.v)} and loses £${L} otherwise. What is its expected value?`, ans, kind: 'money', wrong: [p.mul(W), F(W - L, 2)],
      steps: [`${dec(p.v)} × ${W} = ${dec(p.v * W, 2)}`, `${dec(1 - p.v)} × ${L} = ${dec((1 - p.v) * L, 2)}`, `EV = ${dec(p.v * W, 2)} − ${dec((1 - p.v) * L, 2)} = ${dec(ans.v, 2)}`],
      sim: () => (Math.random() < p.v ? W : -L) };
  });
  skill('ev', 'e_reroll', 'Keep or reroll?', () => {
    const c = pick([F(0), F(1, 2), F(1), F(3, 2), F(2)]), cut = F(7, 2).sub(c);
    const vals = range(1, 6).map(x => (x >= cut.v ? F(x) : cut)), ans = vals.reduce((a, b) => a.add(b), F(0)).div(6);
    const cs = c.v ? `pay £${dec(c.v, 2)} to` : 'for free';
    return { text: `Roll a die and win £ equal to the number. Once, you may ${cs} reroll and take the new number instead. Playing perfectly, what is the game worth?`, ans, kind: 'num', wrong: [F(7, 2)],
      steps: [`A reroll is worth 3.5 − ${dec(c.v, 2)} = ${dec(cut.v, 2)}`, `Keep ${range(1, 6).filter(x => x >= cut.v).join(', ')}; reroll the rest`, `EV = (${vals.map(v => dec(v.v, 2)).join(' + ')})/6 = ${ans} ≈ ${dec(ans.v, 3)}`],
      sim: () => { const x = die(); return x >= cut.v ? x : die() - c.v; } };
  });
  skill('ev', 'e_wait', 'Waiting time', () => {
    const k = ri(1, 3), set = range(7 - k, 6), d = k === 1 ? 'a 6' : `a ${set.slice(0, -1).join(', ')} or 6`;
    if (Math.random() < 0.25) return { text: `On average, how many flips of a fair coin until the first head (counting that flip)?`, ans: 2, kind: 'num', steps: ['p = 1/2 each flip', 'Expected wait = 1/p = 2'], sim: () => { let n = 1; while (Math.random() >= .5) n++; return n; } };
    return { text: `On average, how many rolls of a fair die until you first get ${d} (counting that roll)?`, ans: F(6, k), kind: 'num', wrong: [F(6, k).sub(1)],
      steps: [`p = ${k}/6 per roll`, `Expected wait = 1/p = 6/${k} = ${F(6, k)}`], sim: () => { let n = 1; while (die() <= 6 - k) n++; return n; } };
  });
  skill('ev', 'e_max', 'Max & min of two dice', () => {
    const n = pick([4, 6, 6, 8]), mx = Math.random() < 0.6;
    const tot = range(1, n).reduce((s, k) => s + k * (mx ? 2 * k - 1 : 2 * (n - k) + 1), 0), ans = F(tot, n * n);
    return { text: `You roll two fair ${n}-sided dice. What is the expected value of the ${mx ? 'larger' : 'smaller'} number?`, ans, kind: 'num', wrong: [F(n + 1, 2)],
      steps: [mx ? `P(max = k) = (2k − 1)/${n * n}: the ways both are ≤ k minus the ways both are ≤ k−1` : `P(min = k) = (2(${n} − k) + 1)/${n * n}`, `Sum of k × ways = ${tot}`, `E = ${tot}/${n * n} = ${ans} ≈ ${dec(ans.v)}`],
      sim: () => (mx ? Math.max : Math.min)(die(n), die(n)) };
  });
  skill('ev', 'e_lin', 'Linearity of expectation', () => {
    const n = ri(3, 12);
    const v = pick([
      { d: `the expected total of ${n} fair dice`, a: F(7 * n, 2), s: [`Each die averages 3.5`, `${n} × 3.5 = ${dec(3.5 * n)}`], sim: () => range(1, n).reduce(s => s + die(), 0) },
      { d: `the expected number of 6s in ${n} rolls`, a: F(n, 6), s: [`Each roll is a 6 with probability 1/6`, `${n} × 1/6 = ${F(n, 6)}`], sim: () => range(1, n).filter(() => die() === 6).length },
      { d: `the expected number of letters that land in the right envelope when ${n} letters are put into ${n} addressed envelopes at random`, a: F(1), s: [`Each letter is right with probability 1/${n}`, `${n} × 1/${n} = 1, whatever n is`], sim: () => shuffle(range(0, n - 1)).filter((x, i) => x === i).length },
      { d: `the expected number of pairs of adjacent flips that are both heads in ${n} coin flips`, a: F(n - 1, 4), s: [`There are ${n - 1} adjacent pairs`, `Each is HH with probability 1/4`, `${n - 1}/4`], sim: () => { const f = range(1, n).map(() => Math.random() < .5); return f.slice(1).filter((x, i) => x && f[i]).length; } }]);
    return { text: `What is ${v.d}?`, ans: v.a, kind: 'num', steps: [...v.s], sim: v.sim };
  });

  // ---------------------------------------------------------------- 8 sequences
  const seqQ = (terms, next, rule) => ({ text: `What comes next?  ${terms.join(', ')}, …`, ans: next, kind: 'int', steps: [rule, `Next: ${next}`] });
  skill('seq', 's_easy', 'Simple patterns', () => {
    const a = ri(1, 20), d = ri(2, 12), r = pick([2, 3]), k = ri(-5, 5);
    const t = pick(['ar', 'ar', 'geo', 'sq', 'cube', 'tri']);
    if (t === 'ar') { const neg = Math.random() < .3 ? -1 : 1, s = neg < 0 ? a + 60 : a; return seqQ(range(0, 4).map(i => s + neg * d * i), s + neg * d * 5, `Add ${neg * d} each time`); }
    if (t === 'geo') { const s = ri(1, 5); return seqQ(range(0, 4).map(i => s * r ** i), s * r ** 5, `Multiply by ${r} each time`); }
    if (t === 'sq') { const s = ri(1, 6); return seqQ(range(s, s + 4).map(i => i * i + k), (s + 5) ** 2 + k, `Squares ${k ? (k > 0 ? 'plus ' + k : 'minus ' + -k) : ''}: n² ${k ? (k > 0 ? '+ ' + k : '− ' + -k) : ''}`); }
    if (t === 'cube') return seqQ(range(1, 5).map(i => i ** 3), 216, 'Cubes: 1, 8, 27, 64, 125');
    const s = ri(1, 5); return seqQ(range(s, s + 4).map(i => i * (i + 1) / 2), (s + 5) * (s + 6) / 2, 'Triangular numbers: the gaps grow by 1');
  });
  skill('seq', 's_hard', 'Harder patterns', () => {
    const t = pick(['second', 'weave', 'fib', 'alt', 'mulplus']);
    if (t === 'second') { const a = ri(1, 10), d = ri(1, 5), e = ri(1, 4); const ts = [a]; for (let i = 1; i <= 5; i++) ts.push(ts[i - 1] + d + e * (i - 1)); return seqQ(ts.slice(0, 5), ts[5], `Gaps: ${d}, ${d + e}, ${d + 2 * e}, … grow by ${e}`); }
    if (t === 'weave') { const a = ri(1, 9), d = ri(1, 4), b = ri(10, 40), e = ri(2, 10); const ts = []; for (let i = 0; i < 4; i++) ts.push(a + d * i, b + e * i); return seqQ(ts.slice(0, 7), ts[7], `Two sequences woven together: ${a}, ${a + d}, … and ${b}, ${b + e}, …`); }
    if (t === 'fib') { const ts = [ri(1, 6), ri(2, 9)]; for (let i = 2; i < 7; i++) ts.push(ts[i - 1] + ts[i - 2]); return seqQ(ts.slice(0, 6), ts[6], 'Each term = the two before it added'); }
    if (t === 'alt') { const m = pick([2, 3]), k = ri(1, 6), ts = [ri(1, 5)]; for (let i = 1; i < 7; i++) ts.push(i % 2 ? ts[i - 1] * m : ts[i - 1] + k); return seqQ(ts.slice(0, 6), ts[6], `Alternate ×${m} and +${k}`); }
    const m = 2, k = pick([1, -1, 2, 3]), ts = [ri(1, 5)]; for (let i = 1; i < 6; i++) ts.push(ts[i - 1] * m + k); return seqQ(ts.slice(0, 5), ts[5], `Each term = previous × ${m} ${k > 0 ? '+ ' + k : '− ' + -k}`);
  });

  // ---------------------------------------------------------------- 9 distributions
  const PS = [F(1, 2), F(1, 3), F(1, 4), F(1, 6)];
  const pname = p => ({ '1/2': 'a fair coin lands heads', '1/3': 'a die shows 5 or 6', '1/4': 'a card drawn (with replacement) is a heart', '1/6': 'a die shows a 6' }[String(p)]);
  skill('dist', 'd_binom', 'Binomial probability', () => {
    const n = ri(3, 6), p = pick(PS), k = ri(0, Math.min(n, 3)), q = F(1).sub(p), ans = p.pow(k).mul(q.pow(n - k)).mul(C(n, k));
    return { text: `Each trial succeeds when ${pname(p)} (p = ${p}). In ${n} independent trials, what is the probability of exactly ${k} success${k === 1 ? '' : 'es'}?`, ans, kind: 'prob', wrong: [p.pow(k).mul(q.pow(n - k))],
      steps: [`C(${n},${k}) × (${p})^${k} × (${q})^${n - k}`, `= ${C(n, k)} × ${p.pow(k)} × ${q.pow(n - k)}`, `= ${ans} ≈ ${dec(ans.v, 4)}`],
      sim: () => +(range(1, n).filter(() => Math.random() < p.v).length === k) };
  });
  skill('dist', 'd_meanvar', 'Mean & variance (binomial)', () => {
    const p = pick(PS), n = p.d * ri(2, 10), q = F(1).sub(p), mean = p.mul(n), vr = mean.mul(q);
    const isVar = Math.random() < 0.5;
    if (Math.random() < 0.25) { const m = pick([16, 36, 64, 100, 144, 400]); return { text: `You flip a fair coin ${m} times. What is the standard deviation of the number of heads?`, ans: Math.sqrt(m) / 2, kind: 'num', wrong: [m / 4, Math.sqrt(m)],
      steps: [`Variance = np(1−p) = ${m} × ½ × ½ = ${m / 4}`, `sd = √${m / 4} = ${Math.sqrt(m) / 2}`], sim: null }; }
    return { text: `X counts successes in ${n} trials with p = ${p}. What is the ${isVar ? 'variance' : 'mean'} of X?`, ans: isVar ? vr : mean, kind: 'num', wrong: isVar ? [mean] : [vr],
      steps: isVar ? [`Var = np(1 − p) = ${n} × ${p} × ${q}`, `= ${vr}`] : [`Mean = np = ${n} × ${p}`, `= ${mean}`],
      sim: () => { const x = range(1, n).filter(() => Math.random() < p.v).length; return isVar ? (x - mean.v) ** 2 : x; } };
  });
  skill('dist', 'd_var', 'Variance rules', () => {
    const v = F(35, 12), a = ri(2, 5), b = ri(1, 10), n = ri(2, 10);
    const t = pick([
      { d: 'the variance of one roll of a fair die', a: v, s: ['E[X²] = 91/6, E[X] = 7/2', 'Var = 91/6 − 49/4 = 35/12'], sim: () => (die() - 3.5) ** 2 },
      { d: `Var(${a}X + ${b}), where X is one roll of a fair die`, a: v.mul(a * a), s: [`Var(aX + b) = a² Var(X); adding ${b} changes nothing`, `${a * a} × 35/12 = ${v.mul(a * a)}`], sim: () => (a * die() - a * 3.5) ** 2 },
      { d: `the variance of the total of ${n} fair dice`, a: v.mul(n), s: [`Independent, so variances add`, `${n} × 35/12 = ${v.mul(n)}`], sim: () => (range(1, n).reduce(s => s + die(), 0) - 3.5 * n) ** 2 }]);
    return { text: `What is ${t.d}?`, ans: t.a, kind: 'num', wrong: [t.a.mul(2)], steps: [...t.s, `≈ ${dec(t.a.v)}`], sim: t.sim };
  });
  skill('dist', 'd_normal', 'Normal 68–95–99.7', () => {
    const mu = pick([0, 5, 10, 100]), sd = pick([1, 2, 5, 10]);
    const t = pick([
      { d: `between ${mu - sd} and ${mu + sd}`, a: 0.68 }, { d: `between ${mu - 2 * sd} and ${mu + 2 * sd}`, a: 0.95 },
      { d: `above ${mu + sd}`, a: 0.16 }, { d: `above ${mu + 2 * sd}`, a: 0.025 }, { d: `below ${mu - sd}`, a: 0.16 },
      { d: `below ${mu + 2 * sd}`, a: 0.975 }, { d: `between ${mu + sd} and ${mu + 2 * sd}`, a: 0.135 }, { d: `above ${mu}`, a: 0.5 }]);
    return { text: `Daily returns are roughly normal with mean ${mu} and sd ${sd}. Roughly what is the probability a day is ${t.d}?`, ans: t.a, kind: 'prob', tol: 0.011,
      steps: ['68% within 1 sd, 95% within 2 sd, symmetric about the mean', `So about ${dec(t.a * 100, 1)}%`] };
  });

  // ---------------------------------------------------------------- 10 trading & betting
  const contract = () => pick([
    () => { const n = ri(2, 5), k = pick([1, 2, 10]); return { d: `pays £${k} × the total of ${n} dice`, fv: F(7 * n * k, 2), s: [`Each die averages 3.5`, `${k} × ${n} × 3.5`], sim: () => k * range(1, n).reduce(s => s + die(), 0) }; },
    () => { const n = ri(2, 10), k = pick([1, 5, 10]); return { d: `pays £${k} for each head in ${n} coin flips`, fv: F(n * k, 2), s: [`Expected heads = ${n}/2`, `× £${k}`], sim: () => k * range(1, n).filter(() => Math.random() < .5).length }; },
    () => { const s = ri(5, 9), w = 6 - Math.abs(s - 7); return { d: `pays £36 if two dice sum to ${s}`, fv: F(w), s: [`P(sum = ${s}) = ${w}/36`, `36 × ${w}/36`], sim: () => (die() + die() === s ? 36 : 0) }; },
    () => ({ d: 'pays £ equal to the higher of two dice', fv: F(161, 36), s: ['E[max of two dice] = 161/36'], sim: () => Math.max(die(), die()) })])();
  skill('mm', 'k_fair', 'Fair value', () => {
    const c = contract();
    return { text: `A contract ${c.d}. What is its fair value?`, ans: c.fv, kind: 'money', steps: [...c.s, `= ${c.fv}${c.fv.d > 1 ? ' ≈ £' + dec(c.fv.v, 2) : ''}`], sim: c.sim };
  });
  skill('mm', 'k_edge', 'Edge per trade', () => {
    const fv = ri(20, 80), w = ri(1, 4), n = ri(1, 20), buy = Math.random() < .5;
    return buy
      ? { text: `Your fair value is ${fv}. You quote ${fv - w} bid, ${fv + w} offered. A customer buys ${n} from you. What is your expected profit?`, ans: n * w, kind: 'money', wrong: [-n * w, n * 2 * w],
          steps: [`You sold at ${fv + w}, worth ${fv}: +${w} each`, `× ${n} = ${n * w}`] }
      : { text: `Your fair value is ${fv}. You quote ${fv - w} bid, ${fv + w} offered. A customer sells you ${n}. What is your expected profit?`, ans: n * w, kind: 'money', wrong: [-n * w, n * 2 * w],
          steps: [`You bought at ${fv - w}, worth ${fv}: +${w} each`, `× ${n} = ${n * w}`] };
  });
  skill('mm', 'k_hit', 'Buy, sell or pass?', () => {
    const n = ri(2, 6), fv = 3.5 * n, t = pick([0, 1, 2]);
    const bid = t === 0 ? fv - ri(3, 6) : t === 1 ? fv + ri(1, 3) : fv - ri(1, 3);
    const ask = t === 0 ? fv - ri(1, 2) : t === 1 ? bid + ri(1, 2) : fv + ri(1, 3);
    return { text: `A contract pays the total of ${n} dice. A trader shows you ${dec(bid)} bid, ${dec(ask)} offered. What do you do?`, kind: 'choice',
      options: ['Buy at the offer', 'Sell at the bid', 'Do nothing'], ans: t,
      steps: [`Fair value: ${n} × 3.5 = ${dec(fv)}`, t === 0 ? `The offer ${dec(ask)} is below fair: buy` : t === 1 ? `The bid ${dec(bid)} is above fair: sell` : `Fair value is inside the market: no edge`] };
  });
  skill('mm', 'k_odds', 'Odds & arbitrage', () => {
    const O = [F(5, 4), F(3, 2), F(8, 5), F(7, 4), F(2), F(9, 4), F(5, 2), F(3), F(4)];
    if (Math.random() < 0.4) { const d = pick(O); return { text: `Decimal odds of ${dec(d.v, 2)}. What is the implied probability?`, ans: F(1).div(d), kind: 'prob', steps: [`1 / ${dec(d.v, 2)} = ${F(1).div(d)}`] }; }
    let x, y; do { x = pick(O); y = pick(O); } while (F(1).div(x).add(F(1).div(y)).v === 1);
    const s = F(1).div(x).add(F(1).div(y)), arb = s.v < 1;
    return { text: `A tennis match: one bookmaker offers ${dec(x.v, 2)} on Player A and another offers ${dec(y.v, 2)} on Player B. Can you lock in a risk-free profit by betting on both?`, kind: 'choice',
      options: ['Yes, there is an arbitrage', 'No'], ans: arb ? 0 : 1, steps: [`Implied: 1/${dec(x.v, 2)} + 1/${dec(y.v, 2)} = ${F(1).div(x)} + ${F(1).div(y)} = ${s} ≈ ${dec(s.v)}`, arb ? 'Below 1: arbitrage' : 'At least 1: no arbitrage'] };
  });
  skill('mm', 'k_kelly', 'Kelly bet sizing', () => {
    let p, b; do { p = F(ri(11, 16), 20); b = pick([1, 2, 3]); } while (p.v <= 1 / (1 + b));
    const f = p.sub(F(1).sub(p).div(b));
    return { text: `A bet pays ${b} to 1 (win £${b} per £1 staked) and wins with probability ${dec(p.v, 2)}. What fraction of your bankroll does the Kelly criterion say to bet?`, ans: f, kind: 'num', tol: 0.006, wrong: [p],
      steps: [`f = p − (1 − p)/b`, `= ${dec(p.v, 2)} − ${dec(1 - p.v, 2)}/${b}`, `= ${dec(f.v, 4)}`] };
  });
  skill('mm', 'k_pnl', 'Position P&L', () => {
    const n1 = ri(1, 9), p1 = ri(10, 40), n2 = ri(1, 9), p2 = ri(10, 40), S = ri(10, 40), ans = n1 * (S - p1) + n2 * (p2 - S);
    return { text: `You bought ${n1} contracts at ${p1} and sold ${n2} at ${p2}. The contract settles at ${S}. What is your total P&L?`, ans, kind: 'money', wrong: [-ans, n1 * (p1 - S) + n2 * (S - p2) + 1],
      steps: [`Long ${n1}: ${n1} × (${S} − ${p1}) = ${n1 * (S - p1)}`, `Short ${n2}: ${n2} × (${p2} − ${S}) = ${n2 * (p2 - S)}`, `Total ${ans}`] };
  });

  // ---------------------------------------------------------------- 11 logic
  skill('logic', 'l_clock', 'Clock angles', () => {
    const h = ri(1, 12), m = pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, ri(1, 59)]);
    let x = Math.abs(30 * (h % 12) - 5.5 * m) % 360; if (x > 180) x = 360 - x;
    return { text: `What is the smaller angle (in degrees) between the hands of a clock at ${h}:${String(m).padStart(2, '0')}?`, ans: x, kind: 'num', tol: 0.01, wrong: [Math.abs(30 * (h % 12) - 6 * m) % 360],
      steps: [`Hour hand: 30 × ${h % 12} + 0.5 × ${m} = ${30 * (h % 12) + 0.5 * m}°`, `Minute hand: 6 × ${m} = ${6 * m}°`, `Difference ${dec(Math.abs(30 * (h % 12) + 0.5 * m - 6 * m))}° → smaller angle ${dec(x)}°`] };
  });
  skill('logic', 'l_work', 'Working together', () => {
    let a, b; do { a = pick([2, 3, 4, 5, 6, 8, 10, 12]); b = pick([3, 4, 6, 8, 12, 15, 24]); } while (a === b);
    if (Math.random() < 0.3 && b > a) { const ans = F(a * b, b - a); return { text: `A tap fills a tank in ${a} hours and a leak empties it in ${b} hours. Starting empty, how many hours to fill it?`, ans, kind: 'num', wrong: [F(a * b, a + b)], steps: [`Net rate: 1/${a} − 1/${b} = ${F(1, a).sub(F(1, b))} per hour`, `Time = ${ans} ≈ ${dec(ans.v, 2)} hours`] }; }
    const ans = F(a * b, a + b);
    return { text: `Alice can do a job in ${a} hours and Bob in ${b} hours. Working together, how many hours does it take?`, ans, kind: 'num', wrong: [F(a + b, 2)],
      steps: [`Rates add: 1/${a} + 1/${b} = ${F(1, a).add(F(1, b))} per hour`, `Time = ${ans} ≈ ${dec(ans.v, 2)} hours`] };
  });
  skill('logic', 'l_speed', 'Average speed', () => {
    let a, b; do { a = pick([20, 30, 40, 60, 80, 90]); b = pick([30, 40, 60, 120, 20]); } while (a === b);
    const ans = F(2 * a * b, a + b);
    return { text: `You drive to work at ${a} km/h and back home along the same road at ${b} km/h. What is your average speed for the round trip?`, ans, kind: 'num', wrong: [F(a + b, 2)],
      steps: [`Not (${a} + ${b})/2: you spend longer at the slower speed`, `Average = 2 × ${a} × ${b} / (${a} + ${b}) = ${ans} ≈ ${dec(ans.v, 2)} km/h`] };
  });
  skill('logic', 'l_zeros', 'Trailing zeros', () => {
    const n = ri(20, 200); let s = 0, k = 5; const parts = [];
    while (k <= n) { parts.push(Math.floor(n / k)); s += Math.floor(n / k); k *= 5; }
    return { text: `How many zeros are at the end of ${n}! ?`, ans: s, kind: 'int', wrong: [Math.floor(n / 5), Math.floor(n / 10)],
      steps: [`Count the factors of 5: ${parts.map((p, i) => `${n}/${5 ** (i + 1)} → ${p}`).join(', ')}`, `Total ${s}`] };
  });
  skill('logic', 'l_lockers', 'Lockers', () => {
    const n = pick([10, 20, 50, 100, 150, 200, 500, 1000]), ans = Math.floor(Math.sqrt(n));
    return { text: `${n} lockers start closed. Person k toggles every k-th locker, for k = 1 to ${n}. How many lockers end up open?`, ans, kind: 'int', wrong: [n / 2],
      steps: ['A locker is toggled once for each of its factors', 'Only perfect squares have an odd number of factors', `Squares up to ${n}: ${ans}`] };
  });
  skill('logic', 'l_trick', 'Intuition traps', () => {
    const t = pick(['bat', 'lily', 'machines', 'snail']);
    if (t === 'bat') { const D = pick([100, 200, 50]), ball = pick([5, 10, 15, 20]), T = D + 2 * ball;
      return { text: `A bat and a ball cost ${T}p in total. The bat costs ${D}p more than the ball. How many pence does the ball cost?`, ans: ball, kind: 'int', wrong: [T - D], steps: [`ball + (ball + ${D}) = ${T}`, `2 × ball = ${T - D}, so ball = ${ball}p`] }; }
    if (t === 'lily') { const N = ri(20, 60); return { text: `A patch of lily pads doubles in size every day and covers the lake on day ${N}. On which day did it cover half the lake?`, ans: N - 1, kind: 'int', wrong: [N / 2 | 0], steps: ['It doubles each day, so it was half the day before', `Day ${N - 1}`] }; }
    if (t === 'machines') { const n = ri(3, 9), m = ri(3, 9), N = pick([50, 100, 200]); return { text: `${n} machines make ${n} widgets in ${m} minutes. How many minutes do ${N} machines take to make ${N} widgets?`, ans: m, kind: 'int', wrong: [N], steps: [`Each machine makes one widget in ${m} minutes`, `${N} machines working at once: still ${m} minutes`] }; }
    const up = ri(3, 5), down = ri(1, up - 1), H = up + (up - down) * ri(3, 8), ans = (H - up) / (up - down) + 1;
    return { text: `A snail climbs ${up} m up a ${H} m wall each day and slips ${down} m each night. On which day does it reach the top?`, ans, kind: 'int', wrong: [H / (up - down)],
      steps: [`It gains ${up - down} m per full day, but on the last day it doesn't slip`, `It needs to reach ${H - up} m by the start of a day: ${(H - up) / (up - down)} days`, `It escapes on day ${ans}`] };
  });

  // ---------------------------------------------------------------- 12 advanced
  skill('adv', 'x_race', 'Who wins the race?', () => {
    const k = ri(1, 3), p = F(k, 6), ans = F(1).div(F(2).sub(p));
    const d = k === 1 ? 'a 6' : `${range(7 - k, 6).join(' or ')}`;
    return { text: `Two players take turns rolling a die; the first to roll ${d} wins. What is the probability the player who goes first wins?`, ans, kind: 'prob', wrong: [F(1, 2), p],
      steps: [`p = ${p} per roll. P = p + (1 − p)² P`, `P = p / (1 − (1 − p)²) = 1/(2 − p)`, `= ${ans}`],
      sim: () => { for (let t = 0; ; t++) if (die() > 6 - k) return t % 2 === 0 ? 1 : 0; } };
  });
  skill('adv', 'x_before', 'Which comes first?', () => {
    const s = pick([2, 3, 4, 5, 6, 8, 9, 10, 11, 12]), w = 6 - Math.abs(s - 7), ans = F(6, 6 + w);
    return { text: `You keep rolling two dice. What is the probability you see a total of 7 before a total of ${s}?`, ans, kind: 'prob', wrong: [F(6, 36)],
      steps: [`Ignore rolls that are neither. Ways: 7 → 6, ${s} → ${w}`, `P = 6/(6 + ${w}) = ${ans}`], sim: () => { for (;;) { const t = die() + die(); if (t === 7) return 1; if (t === s) return 0; } } };
  });
  skill('adv', 'x_max', 'Maximum of several dice', () => {
    const le = Math.random() < 0.4, n = ri(2, 4), k = le ? ri(2, 5) : ri(2, 6);
    const ans = le ? F(k ** n, 6 ** n) : F(k ** n - (k - 1) ** n, 6 ** n);
    return { text: `You roll ${n} dice. What is the probability that the highest number is ${le ? 'at most' : 'exactly'} ${k}?`, ans, kind: 'prob', wrong: [F(1, 6), F(k, 6)],
      steps: le ? [`Every die must be ≤ ${k}: (${k}/6)^${n}`, `= ${ans}`] : [`P(max ≤ ${k}) − P(max ≤ ${k - 1})`, `(${k}/6)^${n} − (${k - 1}/6)^${n} = ${ans}`],
      sim: () => { const m = Math.max(...range(1, n).map(() => die())); return +(le ? m <= k : m === k); } };
  });
  skill('adv', 'x_ruin', "Gambler's ruin", () => {
    const N = ri(5, 12), k = ri(1, N - 1), dur = Math.random() < 0.4;
    const walk = () => { let x = k, t = 0; while (x > 0 && x < N) { x += Math.random() < .5 ? 1 : -1; t++; } return dur ? t : +(x === N); };
    return dur
      ? { text: `You start with £${k} and bet £1 at a time on fair coin flips, stopping at £0 or £${N}. What is the expected number of flips?`, ans: k * (N - k), kind: 'num', wrong: [N], steps: [`E = k(N − k) = ${k} × ${N - k}`, `= ${k * (N - k)}`], sim: walk }
      : { text: `You start with £${k} and bet £1 at a time on fair coin flips, stopping at £0 or £${N}. What is the probability you reach £${N}?`, ans: F(k, N), kind: 'prob', wrong: [F(1, 2)], steps: ['A fair game: your expected money stays at k', `So P × ${N} = ${k}, and P = ${F(k, N)}`], sim: walk };
  });
  skill('adv', 'x_wait', 'Waiting for patterns', () => {
    const t = pick(['HH', 'HT', 'HHH', 'coupon', 'coupon']);
    if (t === 'coupon') { const n = ri(2, 6), H = range(1, n).reduce((s, i) => s.add(F(1, i)), F(0)), ans = H.mul(n);
      return { text: `On average, how many rolls of a fair ${n}-sided die until you have seen every face at least once?`, ans, kind: 'num', wrong: [F(n * n)],
        steps: [`After seeing i faces, a new one comes with probability (${n} − i)/${n}, so you wait ${n}/(${n} − i)`, `Total: ${n}(1 + 1/2 + … + 1/${n}) = ${ans} ≈ ${dec(ans.v, 2)}`],
        sim: () => { const seen = new Set(); let r = 0; while (seen.size < n) { seen.add(die(n)); r++; } return r; } }; }
    const ans = { HH: 6, HT: 4, HHH: 14 }[t];
    return { text: `On average, how many fair coin flips until you first see ${t} in a row?`, ans, kind: 'int', wrong: [t === 'HT' ? 6 : 4, 2 ** t.length],
      steps: t === 'HT' ? ['Wait for an H (2 flips), then wait for a T (2 more): 4'] : t === 'HH' ? ['Let E be the expected wait. Condition on the first flips:', 'E = ½(E + 1) + ¼(E + 2) + ¼ × 2', 'Solve: E = 6'] : ['The same method as for HH, one more step', 'E(HHH) = 2 + 4 + 8 = 14'],
      sim: () => { let s = '', n = 0; while (!s.endsWith(t)) { s += Math.random() < .5 ? 'H' : 'T'; n++; } return n; } };
  });

  // ---------------------------------------------------------------- 13 markov
  skill('markov', 'mk_run', 'Runs of heads', () => {
    const n = ri(2, 5), ans = 2 ** (n + 1) - 2;
    return { text: `On average, how many fair coin flips until you first get ${n} heads in a row?`, ans, kind: 'int', wrong: [2 ** n, 2 * n],
      steps: ['States: how many heads in a row you currently have', `E(n) = 2 × E(n − 1) + 2, starting from E(1) = 2`, `So 2, 6, 14, 30…: 2^${n + 1} − 2 = ${ans}`],
      sim: () => { let r = 0, t = 0; while (r < n) { t++; r = Math.random() < .5 ? r + 1 : 0; } return t; } };
  });
  skill('markov', 'mk_bruin', 'Biased ruin', () => {
    const p = pick([F(2, 3), F(3, 4), F(1, 3), F(2, 5), F(3, 5)]), N = ri(3, 6), k = ri(1, N - 1);
    const r = F(1).sub(p).div(p), ans = F(1).sub(r.pow(k)).div(F(1).sub(r.pow(N)));
    return { text: `You win each £1 bet with probability ${p}. You start with £${k} and stop at £0 or £${N}. What is the probability you reach £${N}?`, ans, kind: 'prob', wrong: [F(k, N), p],
      steps: [`r = (1 − p)/p = ${r}`, `P = (1 − r^${k}) / (1 − r^${N})`, `= ${F(1).sub(r.pow(k))} / ${F(1).sub(r.pow(N))} = ${ans}`],
      sim: () => { let x = k; while (x > 0 && x < N) x += Math.random() < p.v ? 1 : -1; return +(x === N); } };
  });
  skill('markov', 'mk_weather', 'Long-run share', () => {
    const a = ri(5, 9), b = ri(1, Math.min(5, a - 1)), A = F(a, 10), B = F(b, 10), ans = B.div(F(1).sub(A).add(B));
    return { text: `If today is sunny, tomorrow is sunny with probability ${dec(A.v)}. If today is rainy, tomorrow is sunny with probability ${dec(B.v)}. In the long run, what fraction of days are sunny?`, ans, kind: 'prob', wrong: [A, F(1, 2)],
      steps: ['In the long run, flow out of sunny = flow into sunny', `s × ${dec(1 - A.v)} = (1 − s) × ${dec(B.v)}`, `s = ${dec(B.v)} / (${dec(1 - A.v)} + ${dec(B.v)}) = ${ans}`],
      sim: () => { let sun = Math.random() < .5; for (let t = 0; t < 80; t++) sun = Math.random() < (sun ? A.v : B.v); return +sun; } };
  });
  skill('markov', 'mk_frog', 'Walk with a wall', () => {
    const N = ri(3, 8);
    return { text: `A frog starts on step 0 of a ladder. Each second it moves up or down one step with equal probability, except on step 0, where it always moves up. What is the expected number of seconds to reach step ${N}?`, ans: N * N, kind: 'int', wrong: [2 * N, N * (N + 1) / 2],
      steps: ['From step k it takes 2k + 1 seconds on average to reach k + 1', `1 + 3 + 5 + … + ${2 * N - 1} = ${N}²`, `= ${N * N}`],
      sim: () => { let x = 0, t = 0; while (x < N) { x += x === 0 || Math.random() < .5 ? 1 : -1; t++; } return t; } };
  });
  skill('markov', 'mk_double', 'Two in a row', () => {
    const n = pick([4, 6, 8]), same = Math.random() < 0.4, ans = same ? 1 + n : n + n * n;
    return same
      ? { text: `You roll a fair ${n}-sided die repeatedly. On average, how many rolls until two consecutive rolls show the same face?`, ans, kind: 'int', wrong: [n, n * n],
          steps: ['The first roll sets a face', `Each later roll matches the one before with probability 1/${n}, so you wait ${n} more`, `1 + ${n} = ${ans}`],
          sim: () => { let p = die(n), t = 1; for (;;) { const c = die(n); t++; if (c === p) return t; p = c; } } }
      : { text: `You roll a fair ${n}-sided die repeatedly. On average, how many rolls until you get two ${n}s in a row?`, ans, kind: 'int', wrong: [n * n, 2 * n],
          steps: [`p = 1/${n}. E = (1 + p)/p²`, `= ${n} + ${n}² = ${ans}`],
          sim: () => { let p = 0, t = 0; for (;;) { const c = die(n); t++; if (c === n && p === n) return t; p = c; } } };
  });

  // ---------------------------------------------------------------- 14 continuous
  const uni = () => Math.random();
  skill('cont', 'u_range', 'Uniform ranges', () => {
    const L = pick([10, 20, 60, 100]), a = ri(0, L - 2), b = ri(a + 1, a ? L : L - 1), ans = F(b - a, L);
    return { text: `X is a uniformly random number between 0 and ${L}. What is P(${a} < X < ${b})?`, ans, kind: 'prob', wrong: [F(b, L)],
      steps: [`Probability = length / ${L}`, `(${b} − ${a}) / ${L} = ${ans}`], sim: () => { const x = L * uni(); return +(x > a && x < b); } };
  });
  skill('cont', 'u_meanvar', 'Uniform mean & variance', () => {
    const a = ri(0, 6), b = a + pick([2, 3, 4, 6, 12]), v = Math.random() < 0.6;
    const ans = v ? F((b - a) ** 2, 12) : F(a + b, 2);
    return { text: `X is uniform on [${a}, ${b}]. What is ${v ? 'its variance' : 'its mean'}?`, ans, kind: 'num', wrong: v ? [F(b - a, 12), F((b - a) ** 2, 4)] : [F(b - a, 2)],
      steps: v ? [`Variance = (b − a)²/12`, `${b - a}²/12 = ${ans}`] : ['Mean = (a + b)/2', `= ${ans}`],
      sim: () => { const x = a + (b - a) * uni(); return v ? (x - (a + b) / 2) ** 2 : x; } };
  });
  skill('cont', 'u_sum', 'Sum of two uniforms', () => {
    const k = pick([2, 3, 4, 5, 6, 8, 12, 14, 15, 16, 18]), t = F(k, 10);
    const ans = k <= 10 ? t.mul(t).div(2) : F(1).sub(F(2).sub(t).pow(2).div(2));
    return { text: `X and Y are independent uniform numbers on [0, 1]. What is P(X + Y < ${dec(t.v)})?`, ans, kind: 'prob', wrong: [t.div(2), t.mul(t)],
      steps: k <= 10 ? ['Draw the unit square: the region below the line X + Y = t is a triangle', `Area = t²/2 = ${dec(t.v)}²/2 = ${ans}`]
        : ['The region above the line is a corner triangle with legs 2 − t', `P = 1 − (2 − t)²/2 = 1 − ${dec(2 - t.v)}²/2 = ${ans}`],
      sim: () => +(uni() + uni() < t.v) };
  });
  skill('cont', 'u_meet', 'Meeting problem', () => {
    const w = pick([10, 12, 15, 20, 30]), f = F(w, 60), ans = F(1).sub(F(1).sub(f).pow(2));
    return { text: `Two friends each arrive at a uniformly random time between 12:00 and 13:00, and each waits ${w} minutes for the other. What is the probability they meet?`, ans, kind: 'prob', wrong: [f, f.mul(2)],
      steps: [`They meet if their times differ by less than ${f} of an hour`, `The two "miss" corners of the square together have area (1 − ${f})² = ${F(1).sub(f).pow(2)}`, `P(meet) = ${ans}`],
      sim: () => +(Math.abs(uni() - uni()) < f.v) };
  });
  skill('cont', 'u_maxmin', 'Max & min of uniforms', () => {
    const n = ri(2, 6), L = pick([1, 1, 10, 100]), mx = Math.random() < 0.5, ans = mx ? F(n * L, n + 1) : F(L, n + 1);
    return { text: `You draw ${n} independent uniform numbers between 0 and ${L}. What is the expected ${mx ? 'largest' : 'smallest'}?`, ans, kind: 'num', wrong: [F(L, 2), mx ? F((n - 1) * L, n) : F(L, n)],
      steps: [`${n} points split [0, ${L}] into ${n + 1} gaps, equal on average`, mx ? `E(max) = ${n}/${n + 1} × ${L} = ${ans}` : `E(min) = ${L}/${n + 1} = ${ans}`],
      sim: () => { const xs = range(1, n).map(() => L * uni()); return (mx ? Math.max : Math.min)(...xs); } };
  });

  // ---------------------------------------------------------------- 15 interview classics
  const STOP = [F(0), F(7, 2)]; for (let k = 2; k <= 5; k++) { const v = STOP[k - 1]; STOP.push(range(1, 6).reduce((s, r) => s.add(r > v.v ? F(r) : v), F(0)).div(6)); }
  skill('classic', 'i_stop', 'Stopping game', () => {
    const n = ri(2, 4), ans = STOP[n];
    return { text: `You may roll a fair die up to ${n} times. After each roll you can stop and be paid that roll in £, or roll again (the last roll must be kept). What is the game worth with the best strategy?`, ans, kind: 'num', wrong: [F(7, 2), F(6)],
      steps: range(2, n).map(k => `With ${k} rolls left, keep anything above ${dec(STOP[k - 1].v, 2)}: worth ${STOP[k]} ≈ ${dec(STOP[k].v, 3)}`).concat([`Answer: ${ans} ≈ ${dec(ans.v, 3)}`]),
      sim: () => { for (let k = n; ; k--) { const r = die(); if (k === 1 || r > STOP[k - 1].v) return r; } } };
  });
  skill('classic', 'i_again', 'Roll again on the top face', () => {
    const n = pick([4, 6, 8, 10, 12]), ans = F(n * (n + 1), 2 * (n - 1));
    return { text: `You roll a fair ${n}-sided die and are paid the face in £. Whenever you roll a ${n}, you roll again and add. What is the game worth?`, ans, kind: 'num', wrong: [F(n + 1, 2), F(n + 1, 2).add(F(n, n))],
      steps: [`E = ${F(n + 1, 2)} + (1/${n}) E`, `E × ${F(n - 1, n)} = ${F(n + 1, 2)}`, `E = ${ans} ≈ ${dec(ans.v, 3)}`],
      sim: () => { let s = 0; for (;;) { const r = die(n); s += r; if (r !== n) return s; } } };
  });
  skill('classic', 'i_first', 'First special card', () => {
    const t = pick(['ace', 'heart', 'gen', 'gen']);
    const [N, k, what] = t === 'ace' ? [52, 4, 'ace in a shuffled 52-card deck'] : t === 'heart' ? [52, 13, 'heart in a shuffled 52-card deck'] : (() => { const N = ri(6, 20), k = ri(1, 4); return [N, k, `red card in a shuffled pile of ${N} cards containing ${k} red`]; })();
    const ans = F(N + 1, k + 1);
    return { text: `You turn cards over one at a time. What is the expected position of the first ${what}?`, ans, kind: 'num', wrong: [F(N, k), F(N, k + 1)],
      steps: [`The ${k} special cards split the other ${N - k} into ${k + 1} gaps, equal on average`, `Expected cards before the first: ${N - k}/${k + 1}`, `Position = (N + 1)/(k + 1) = ${ans} ≈ ${dec(ans.v, 2)}`],
      sim: () => { const d = shuffle(range(1, N)); return d.findIndex(x => x <= k) + 1; } };
  });
  skill('classic', 'i_cond', 'Conditional expectation', () => {
    if (Math.random() < 0.5) { const k = ri(2, 5), ans = F(k + 6, 2);
      return { text: `You roll a fair die and are told the result is at least ${k}. What is its expected value?`, ans, kind: 'num', wrong: [F(7, 2)],
        steps: [`Equally likely: ${range(k, 6).join(', ')}`, `Average = ${ans}`], sim: () => { const r = die(); return r >= k ? r : null; } }; }
    const t = ri(8, 11), ts = range(t, 12), w = ts.map(s => 6 - Math.abs(s - 7)), W = w.reduce((a, b) => a + b, 0), ans = F(ts.reduce((a, s, i) => a + s * w[i], 0), W);
    return { text: `You roll two dice and are told the total is at least ${t}. What is the expected total?`, ans, kind: 'num', wrong: [F(t + 12, 2)],
      steps: [`Ways: ${ts.map((s, i) => `${s} → ${w[i]}`).join(', ')}`, `Weighted average = ${ts.reduce((a, s, i) => a + s * w[i], 0)}/${W} = ${ans} ≈ ${dec(ans.v, 2)}`],
      sim: () => { const s = die() + die(); return s >= t ? s : null; } };
  });
  skill('classic', 'i_cov', 'Risk of two positions', () => {
    const a = ri(1, 5), b = ri(1, 5), rho = pick([F(-1, 2), F(-1, 4), F(0), F(1, 4), F(1, 2), F(3, 4)]), minus = Math.random() < 0.3;
    const cov = rho.mul(a * b), ans = F(a * a + b * b).add(minus ? cov.mul(-2) : cov.mul(2));
    return { text: `X has standard deviation ${a}, Y has standard deviation ${b}, and their correlation is ${dec(rho.v)}. What is Var(X ${minus ? '−' : '+'} Y)?`, ans, kind: 'num', wrong: [F(a * a + b * b), F((a + b) ** 2)],
      steps: [`Cov = ρ σx σy = ${dec(rho.v)} × ${a} × ${b} = ${dec(cov.v)}`, `Var = ${a * a} + ${b * b} ${minus ? '−' : '+'} 2 × ${dec(cov.v)}`, `= ${dec(ans.v)}`] };
  });


  // OA-style sections for the mock test (10 sections, like the SIG format).
  const SECTIONS = [
    ['Mental maths', ['m_mul', 'm_div', 'm_pct', 'm_dec', 'm_frac2dec', 'm_sq']],
    ['Fractions & odds', ['f_add', 'f_mul', 'f_of', 'f_odds', 'f_cmp']],
    ['Basic probability', ['p_die', 'p_2dice', 'p_cards', 'p_coins', 'p_atleast']],
    ['Counting', ['c_perm', 'c_comb', 'c_coins', 'c_word', 'c_atleast', 'c_grid', 'c_pairs']],
    ['Combining events', ['a_indep', 'a_urn2', 'a_incl', 'a_cards2']],
    ['Conditional probability', ['b_children', 'b_urns', 'b_test', 'b_dice', 'b_coin']],
    ['Expected value', ['e_die', 'e_bet', 'e_reroll', 'e_wait', 'e_max', 'e_lin']],
    ['Number sequences', ['s_easy', 's_hard']],
    ['Trading & distributions', ['k_fair', 'k_edge', 'k_hit', 'k_odds', 'k_pnl', 'd_binom', 'd_meanvar']],
    ['Logic', ['l_clock', 'l_work', 'l_speed', 'l_zeros', 'l_trick', 'x_race', 'x_before']],
  ];
  const SPEED = ['m_add', 'm_mul', 'm_mul', 'm_div', 'm_pct', 'm_dec', 'm_sq', 'm_frac2dec'];

  function make(id) {
    const q = SK[id].gen();
    q.skill = id;
    return q;
  }
  g.CUR = { UNITS, SK, SECTIONS, SPEED, make, skillsOf: u => Object.values(SK).filter(s => s.unit === u).map(s => s.id) };
})(typeof window !== 'undefined' ? window : globalThis);
