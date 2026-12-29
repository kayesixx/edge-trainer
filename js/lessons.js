'use strict';
// Step-by-step lessons, written for someone starting from nothing.
// Each unit is a list of pages: { t: title, h: html, q?: check question }.
// A check is { text, ans, kind, why, options? , sim? } and is marked with U.check like any question.
// sim() (optional) plays the situation once; the tests average it to confirm the answer.
(function (g) {
  const { F, die } = g.U;
  const Q = (text, ans, kind, why, extra) => Object.assign({ text, ans, kind, why }, extra || {});
  const MC = (text, options, ans, why) => ({ text, options, ans, kind: 'choice', why });
  const coin = () => Math.random() < 0.5;
  const uni = () => Math.random();

  const L = {};

  // ================================================================ 1 Mental maths
  L.mental = [
    { t: 'Start here', h: `
<p>This course assumes you know <b>nothing</b> beyond school arithmetic. Each page teaches one idea, shows a worked example, then asks you one question. You can't skip the question. Getting it wrong is fine: the explanation appears either way.</p>
<p>Quant trading tests (SIG, Optiver, Jane Street, IMC) check three things: <b>fast arithmetic</b>, <b>probability</b> and <b>clear thinking under time pressure</b>. Arithmetic comes first because everything else is built on it.</p>
<p><b>The big idea for adding in your head:</b> split numbers into tens and units, add the tens, then add the units.</p>
<pre>46 + 38  →  40 + 30 = 70,  6 + 8 = 14,  70 + 14 = 84</pre>
<p>Or go left to right: 46 + 30 = 76, then 76 + 8 = 84. Pick whichever feels quicker. Use pen and paper whenever you like.</p>`,
      q: Q('57 + 36', 93, 'int', '57 + 30 = 87, then 87 + 6 = 93.') },
    { t: 'Multiplying: split and add', h: `
<p>To multiply by a two-digit number, split it into tens and units and multiply each part separately.</p>
<pre>23 × 4  = 20 × 4 + 3 × 4  = 80 + 12  = 92
37 × 24 = 37 × 20 + 37 × 4 = 740 + 148 = 888</pre>
<p>Why it works: 24 is just 20 + 4, so 37 × 24 is 37 lots of 20 plus 37 lots of 4.</p>
<p><b>Tip:</b> split the number that's easier to split. For 43 × 12, do 43 × 10 + 43 × 2.</p>`,
      q: Q('43 × 12', 516, 'int', '43 × 10 = 430, 43 × 2 = 86, 430 + 86 = 516.') },
    { t: 'Round and fix', h: `
<p>Numbers just below a round number are easier if you round up, then take off the extra.</p>
<pre>49 × 6  = 50 × 6 − 1 × 6  = 300 − 6   = 294
99 × 7  = 100 × 7 − 7     = 700 − 7   = 693
198 + 367 = 200 + 367 − 2 = 567 − 2   = 565</pre>
<p>This is the single most useful trick in speed tests. Look for 9s and 8s at the end of numbers.</p>`,
      q: Q('99 × 8', 792, 'int', '100 × 8 = 800, minus 8 = 792.') },
    { t: 'Shortcuts for 5, 25 and 11', h: `
<ul>
<li><b>× 5</b> = × 10, then halve. 68 × 5 = 680 ÷ 2 = 340.</li>
<li><b>× 25</b> = × 100, then divide by 4. 64 × 25 = 6400 ÷ 4 = 1600.</li>
<li><b>÷ 5</b> = × 2, then ÷ 10. 135 ÷ 5 = 270 ÷ 10 = 27.</li>
<li><b>× 11</b> for two-digit numbers: add the digits and put the result in the middle. 53 × 11: 5, (5+3), 3 = 583. If the middle is 10 or more, carry: 78 × 11 = 7, 15, 8 → 858.</li>
</ul>`,
      q: Q('48 × 25', 1200, 'int', '48 × 100 = 4800, then ÷ 4 = 1200.') },
    { t: 'Squares', h: `
<p>A square is a number times itself: 7² = 49. Learn 1² to 20² by heart (11² = 121, 12² = 144, 13² = 169, 14² = 196, 15² = 225, 16² = 256, 17² = 289, 18² = 324, 19² = 361, 20² = 400).</p>
<p>For bigger numbers, go from a nearby round number:</p>
<pre>(a + b)² = a² + 2ab + b²       (a − b)² = a² − 2ab + b²
52² = 2500 + 2×50×2 + 4 = 2500 + 200 + 4 = 2704
47² = 2500 − 2×50×3 + 9 = 2500 − 300 + 9 = 2209</pre>
<p><b>Ending in 5:</b> take the tens digit n, do n × (n+1), then stick 25 on the end. 35²: 3 × 4 = 12 → 1225. 85²: 8 × 9 = 72 → 7225.</p>`,
      q: Q('48²', 2304, 'int', '(50 − 2)² = 2500 − 200 + 4 = 2304.') },
    { t: 'Close pairs', h: `
<p>When two numbers sit either side of a round number, use the difference of two squares:</p>
<pre>(a − b)(a + b) = a² − b²
19 × 21 = 20² − 1² = 400 − 1 = 399
47 × 53 = 50² − 3² = 2500 − 9 = 2491</pre>
<p>If they aren't symmetric, round and fix still works: 17 × 18 = 17 × 20 − 17 × 2 = 340 − 34 = 306.</p>`,
      q: Q('38 × 42', 1596, 'int', '40² − 2² = 1600 − 4 = 1596.') },
    { t: 'Fractions as decimals', h: `
<p>Tests mix fractions and decimals, so you need to switch between them instantly. Learn this table:</p>
<pre>1/2 = 0.5    1/3 = 0.333   1/4 = 0.25    1/5 = 0.2
1/6 = 0.167  1/7 = 0.143   1/8 = 0.125   1/9 = 0.111
1/11 = 0.0909   1/12 = 0.0833   1/16 = 0.0625</pre>
<p>Then build others by multiplying: 3/8 = 3 × 0.125 = 0.375. 2/7 = 2 × 0.143 = 0.286. 5/6 = 1 − 1/6 = 0.833.</p>`,
      q: Q('Write 5/8 as a decimal.', 0.625, 'num', '5 × 0.125 = 0.625.') },
    { t: 'Percentages', h: `
<p>"Per cent" means "out of 100". 15% = 15/100 = 0.15.</p>
<ul>
<li><b>Build from 10% and 1%.</b> 10% of 240 = 24, so 5% = 12 and 15% = 36. 1% of 240 = 2.4, so 3% = 7.2.</li>
<li><b>Swap trick:</b> x% of y = y% of x. 8% of 50 = 50% of 8 = 4.</li>
<li><b>Percentage change</b> = change ÷ start. 80 → 100 is +20/80 = +25%. 100 → 80 is −20%. Not the same!</li>
</ul>`,
      q: Q('12% of 250', 30, 'num', '10% = 25, 2% = 5, so 12% = 30. Or: 250% of 12 = 2.5 × 12 = 30.') },
    { t: 'Decimals', h: `
<p>Multiply as if there were no decimal points, then count the decimal places in the question and put that many back.</p>
<pre>0.3 × 0.7:   3 × 7 = 21, two decimal places → 0.21
0.04 × 0.5:  4 × 5 = 20, three places → 0.020 = 0.02</pre>
<p><b>Dividing by a decimal:</b> multiply top and bottom by 10 until the bottom is whole. 6 ÷ 0.2 = 60 ÷ 2 = 30.</p>
<p><b>Sanity check:</b> multiplying by something less than 1 makes a number smaller. If 0.3 × 0.7 comes out bigger than 0.3, you've slipped.</p>`,
      q: Q('0.06 × 0.4', 0.024, 'num', '6 × 4 = 24, three decimal places → 0.024.') },
    { t: 'Your daily habit', h: `
<p>Tricks only help if they're automatic. That takes reps, not reading.</p>
<ul>
<li>Do one <b>80 in 8</b> sprint every day. Your first scores might be 15 to 25; that's normal. Aim for 40, then 60.</li>
<li>Accuracy before speed: a wrong answer costs a point.</li>
<li>When you miss one, say the trick to yourself: "49 × 6, round to 50."</li>
</ul>
<p>Now try the practice set, then the boss test (8/10 in 10 minutes) to unlock Fractions & Odds.</p>`,
      q: Q('One last one: 17 × 18', 306, 'int', '17 × 20 = 340, minus 17 × 2 = 34, gives 306.') },
    { t: 'Bonus: close-number tricks', h: `
<p>Four fast routes for two numbers that are close together. Use whichever you spot first.</p>
<p><b>1. Teens × teens (11 to 19).</b> Add the first number to the second's units digit, × 10, then add the units digits multiplied.</p>
<pre>17 × 18 = (17 + 8) × 10 + 7 × 8 = 250 + 56 = 306
14 × 13 = (14 + 3) × 10 + 4 × 3 = 170 + 12 = 182</pre>
<p><b>2. Neighbours (n and n + 1).</b> Square the bigger one and take it off, or square the smaller and add it.</p>
<pre>17 × 18 = 18² − 18 = 324 − 18 = 306
24 × 25 = 24² + 24 = 576 + 24 = 600</pre>
<p><b>3. Two apart.</b> Square the middle number, minus 1.</p>
<pre>17 × 19 = 18² − 1 = 323
36 × 38 = 37² − 1 = 1369 − 1 = 1368</pre>
<p><b>4. Any gap: (a − b)(a + b) = a² − b².</b> Find the middle and how far each number is from it.</p>
<pre>35 × 41: middle 38, gap 3 → 38² − 9 = 1444 − 9 = 1435
47 × 53: middle 50, gap 3 → 2500 − 9 = 2491</pre>
<p><b>Squares to know</b> (these unlock tricks 2 to 4):</p>
<pre>21² = 441   22² = 484   23² = 529   24² = 576   25² = 625
26² = 676   27² = 729   28² = 784   29² = 841   30² = 900
35² = 1225  45² = 2025  55² = 3025  65² = 4225  75² = 5625</pre>
<p>For an awkward square, round: 37² = 40² − 2 × 40 × 3 + 9 = 1600 − 240 + 9 = 1369.</p>`,
      q: Q('34 × 36', 1224, 'int', 'Two apart: middle 35, so 35² − 1 = 1225 − 1 = 1224.') },
    { t: 'Bonus: near 100, dividing, skipping', h: `
<p><b>Both near 100.</b> Write how far each is below 100. Cross-subtract for the first part, multiply the gaps for the last two digits.</p>
<pre>97 × 96: gaps 3 and 4
  first part: 97 − 4 = 93     last two digits: 3 × 4 = 12   → 9312
98 × 89: gaps 2 and 11
  first part: 98 − 11 = 87    last two digits: 2 × 11 = 22  → 8722</pre>
<p>If the gaps multiply to 100 or more, carry the hundreds: 88 × 87 → 88 − 13 = 75, 12 × 13 = 156 → 7500 + 156 = 7656.</p>
<p><b>Dividing: multiply backwards.</b> For 252 ÷ 7, ask "7 times what is 252?" 7 × 30 = 210, leaving 42 = 7 × 6, so 36.</p>
<p><b>Dividing by 5, 25, 125:</b> × 2 ÷ 10, × 4 ÷ 100, × 8 ÷ 1000. 340 ÷ 25 = 1360 ÷ 100 = 13.6.</p>
<p><b>Skip rule.</b> In 80 in 8 you have 6 seconds a question. If one isn't moving after about 8 seconds, skip it: one stuck question costs you two easy ones.</p>`,
      q: Q('96 × 93', 8928, 'int', 'Gaps 4 and 7. 96 − 7 = 89, 4 × 7 = 28 → 8928.') },
    { t: 'Bonus: things to memorise', h: `
<p>Facts you should know instantly, not work out. The <b>Memory drill</b> in this unit's practice quizzes you on all of them. Cover the answers and test yourself in a random order for 2 minutes a day.</p>
<p><b>Squares 11 to 30</b></p>
<pre>11² = 121  12² = 144  13² = 169  14² = 196  15² = 225
16² = 256  17² = 289  18² = 324  19² = 361  20² = 400
21² = 441  22² = 484  23² = 529  24² = 576  25² = 625
26² = 676  27² = 729  28² = 784  29² = 841  30² = 900</pre>
<p>Hooks: 11, 12, 13 end in 1, 4, 9 with the middle going 2, 4, 6. 14² is just under 200. 16² = 256 = 2⁸. 19² = 361, one more than a circle. Forgot one? The next square is this one plus n + (n + 1): 16² + 16 + 17 = 289 = 17².</p>
<p><b>Ending in 5</b>: 35² = 1225, 45² = 2025, 55² = 3025, 65² = 4225, 75² = 5625, 85² = 7225, 95² = 9025.</p>
<p><b>Cubes</b></p>
<pre>2³ = 8   3³ = 27   4³ = 64   5³ = 125   6³ = 216
7³ = 343 8³ = 512  9³ = 729  10³ = 1000</pre>
<p><b>Powers of 2</b> (coin flips and halving)</p>
<pre>2⁵ = 32   2⁶ = 64   2⁷ = 128   2⁸ = 256   2⁹ = 512   2¹⁰ = 1024</pre>
<p><b>Factorials</b> (arrangements)</p>
<pre>3! = 6   4! = 24   5! = 120   6! = 720   7! = 5040   8! = 40320</pre>
<p><b>Two dice: ways to make each total</b> (out of 36)</p>
<pre>total  2  3  4  5  6  7  8  9  10 11 12
ways   1  2  3  4  5  6  5  4  3  2  1</pre>
<p><b>Fractions as percentages</b></p>
<pre>1/8 = 12.5%   3/8 = 37.5%   5/8 = 62.5%   7/8 = 87.5%
1/6 = 16.7%   1/3 = 33.3%   2/3 = 66.7%   5/6 = 83.3%
1/12 = 8.3%   1/16 = 6.25%  1/20 = 5%     1/40 = 2.5%</pre>
<p><b>Square roots</b>: √2 ≈ 1.414, √3 ≈ 1.732, √5 ≈ 2.236, √10 ≈ 3.162.</p>
<p><b>Primes under 50</b>: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47.</p>`,
      q: Q('18² + 13²', 493, 'int', '324 + 169 = 493.') },
  ];

  // ================================================================ 2 Fractions & odds
  L.fractions = [
    { t: 'What a fraction is', h: `
<p>3/4 means "split something into 4 equal parts and take 3". The bottom (denominator) is how many parts; the top (numerator) is how many you take.</p>
<p><b>Simplifying:</b> divide top and bottom by the same number. 18/24: both divide by 6 → 3/4. The value doesn't change, it's just tidier.</p>
<p>Probabilities are almost always fractions, so you'll do this constantly. You can type answers as fractions (3/4) or decimals (0.75).</p>`,
      q: Q('Simplify 45/60.', F(3, 4), 'frac', 'Both divide by 15: 45/60 = 3/4.') },
    { t: 'Adding fractions', h: `
<p>You can only add fractions when the bottoms match. So make them match first.</p>
<pre>1/4 + 1/6:  a common bottom is 12
          = 3/12 + 2/12 = 5/12</pre>
<p>To find a common bottom: multiply the two bottoms (always works), or find the smallest number both go into (tidier). For 1/4 and 1/6, 4 × 6 = 24 works, and 12 is smaller.</p>
<p><b>Shortcut:</b> a/b + c/d = (ad + bc)/bd. 1/3 + 1/5 = (5 + 3)/15 = 8/15.</p>`,
      q: Q('1/3 + 1/4', F(7, 12), 'frac', 'Common bottom 12: 4/12 + 3/12 = 7/12.') },
    { t: 'Subtracting', h: `
<p>Same idea: match the bottoms, then subtract the tops.</p>
<pre>3/4 − 1/6 = 9/12 − 2/12 = 7/12</pre>
<p>A very common one in probability is "1 minus something": 1 − 5/36 = 36/36 − 5/36 = 31/36.</p>`,
      q: Q('2/3 − 1/5', F(7, 15), 'frac', '10/15 − 3/15 = 7/15.') },
    { t: 'Multiplying, and "of"', h: `
<p>Multiplying is easier than adding: tops times tops, bottoms times bottoms.</p>
<pre>2/3 × 3/8 = 6/24 = 1/4</pre>
<p><b>Cancel first</b> to keep numbers small: in 2/3 × 3/8 the 3s cancel, and 2/8 = 1/4.</p>
<p><b>"Of" means times.</b> Half of a third is 1/2 × 1/3 = 1/6. In probability, "and then" usually means multiply: a half chance, and then a third chance, is 1/6.</p>`,
      q: Q('2/5 of 3/4', F(3, 10), 'frac', '2/5 × 3/4 = 6/20 = 3/10.') },
    { t: 'Dividing', h: `
<p>To divide by a fraction, flip it and multiply.</p>
<pre>3/4 ÷ 1/8 = 3/4 × 8/1 = 24/4 = 6</pre>
<p>Check it makes sense: how many eighths fit into three quarters? Three quarters is six eighths. Yes, 6.</p>`,
      q: Q('2/3 ÷ 1/6', 4, 'num', '2/3 × 6 = 12/3 = 4.') },
    { t: 'Which is bigger?', h: `
<p>To compare a/b and c/d, cross-multiply: compare a × d with c × b.</p>
<pre>5/8 vs 7/11:   5 × 11 = 55,   7 × 8 = 56   → 7/11 is bigger</pre>
<p>Or turn both into decimals if you know them: 5/8 = 0.625 and 7/11 ≈ 0.636.</p>`,
      q: MC('Which is bigger: 4/7 or 5/9?', ['4/7', '5/9', 'They are equal'], 0, '4 × 9 = 36 and 5 × 7 = 35, so 4/7 is bigger.') },
    { t: 'Probability is a fraction of 1', h: `
<p>A probability is a number from 0 (impossible) to 1 (certain). You'll see it written three ways that mean the same thing:</p>
<pre>1/4  =  0.25  =  25%</pre>
<p>The chances of all the possible outcomes add up to 1. If it rains with probability 0.3, it doesn't rain with probability 0.7.</p>`,
      q: Q('Write 3/20 as a percentage.', 0.15, 'prob', '3/20 = 15/100 = 15%.') },
    { t: 'Odds', h: `
<p>Odds compare the chance of losing with the chance of winning, not with the total. This trips people up.</p>
<ul>
<li><b>"3 to 1 against"</b>: 3 ways to lose for every 1 way to win, so 4 equally likely outcomes in total. P(win) = 1/4.</li>
<li><b>"3 to 1 on"</b> (in favour): 3 ways to win, 1 to lose. P(win) = 3/4.</li>
</ul>
<pre>odds of a to b against  →  P(win) = b / (a + b)</pre>`,
      q: Q('A horse is 4 to 1 against. What is its chance of winning?', F(1, 5), 'prob', '4 ways to lose + 1 way to win = 5. P = 1/5.') },
    { t: 'Decimal odds', h: `
<p>Betting sites show decimal odds: the total you get back for each £1 staked, including your stake. Odds of 4.0 mean a £1 bet returns £4 (profit £3).</p>
<pre>fair probability = 1 / decimal odds        4.0 → 1/4 = 25%</pre>
<p>Bookmakers shade their odds so the implied probabilities add to <b>more</b> than 1. That excess is their margin. A coin flip quoted at 1.90 each side: 1/1.9 + 1/1.9 ≈ 1.053, a 5.3% margin.</p>`,
      q: Q('What probability do decimal odds of 2.5 imply?', F(2, 5), 'prob', '1 / 2.5 = 0.4.') },
  ];

  // ================================================================ 3 First probability
  L.prob1 = [
    { t: 'Outcomes', h: `
<p>An <b>experiment</b> is anything with an uncertain result: flipping a coin, rolling a die, drawing a card. Each possible result is an <b>outcome</b>. The list of all outcomes is the <b>sample space</b>.</p>
<pre>coin: H, T                  (2 outcomes)
die:  1, 2, 3, 4, 5, 6      (6 outcomes)</pre>
<p>An <b>event</b> is a group of outcomes you care about. "Rolling an even number" is the event {2, 4, 6}.</p>`,
      q: Q('How many outcomes are in the event "roll an even number" on one die?', 3, 'int', '{2, 4, 6}: three outcomes.') },
    { t: 'The counting rule', h: `
<p>When every outcome is equally likely (a fair coin, a fair die, a shuffled deck):</p>
<pre>P(event) = number of outcomes you want / total number of outcomes</pre>
<p>P(even on a die) = 3/6 = 1/2. P(at least 5) = |{5, 6}| / 6 = 2/6 = 1/3.</p>
<p>This one formula answers a surprising number of test questions. The skill is counting carefully.</p>`,
      q: Q('P(rolling a multiple of 3 on one die)', F(1, 3), 'prob', 'Multiples of 3: {3, 6}. 2/6 = 1/3.', { sim: () => +(die() % 3 === 0) }) },
    { t: 'Two coins: the classic mistake', h: `
<p>Flip two coins. How many outcomes? Many people say 3: two heads, two tails, one of each. That's wrong, because those three aren't equally likely.</p>
<p>Imagine one coin is a penny and the other a pound. Then the outcomes are:</p>
<pre>HH   HT   TH   TT       (4 equally likely outcomes)</pre>
<p>"One of each" covers HT and TH, so P = 2/4 = 1/2. Always pretend identical things are different colours.</p>`,
      q: Q('Flip 3 coins. P(exactly 2 heads)?', F(3, 8), 'prob', '8 outcomes. Two heads: HHT, HTH, THH. 3/8.', { sim: () => +((coin() + coin() + coin()) === 2) }) },
    { t: 'Two dice', h: `
<p>A red die and a blue die give 6 × 6 = <b>36</b> equally likely outcomes. Picture a 6 by 6 grid.</p>
<p>Ways to make each total:</p>
<pre>total:  2  3  4  5  6  7  8  9  10 11 12
ways:   1  2  3  4  5  6  5  4  3  2  1</pre>
<p>7 is the most likely (6 ways). Each step away from 7 loses one way, so ways = 6 − |total − 7|. P(total = 9) = 4/36 = 1/9.</p>
<p><b>Memorise this table.</b> Two-dice questions are everywhere.</p>`,
      q: Q('Two dice: P(total = 10)', F(1, 12), 'prob', '10 = 4+6, 5+5, 6+4: 3 ways. 3/36 = 1/12.', { sim: () => +(die() + die() === 10) }) },
    { t: 'More two-dice events', h: `
<ul>
<li><b>Doubles:</b> (1,1) … (6,6): 6 ways. P = 1/6.</li>
<li><b>Total at least 10:</b> 3 + 2 + 1 = 6 ways. P = 1/6.</li>
<li><b>Both odd:</b> 3 choices for red, 3 for blue: 9 ways. P = 1/4.</li>
<li><b>Difference of 1:</b> (1,2), (2,3), … (5,6) and the reverses: 10 ways. P = 10/36 = 5/18.</li>
</ul>
<p>When counting in the grid, count one row at a time if you're unsure.</p>`,
      q: Q('Two dice: P(the product is even)', F(3, 4), 'prob', 'Odd only if both are odd (9/36). So even is 27/36 = 3/4.', { sim: () => +((die() * die()) % 2 === 0) }) },
    { t: 'A deck of cards', h: `
<p>A standard deck has <b>52</b> cards: 4 suits (♠ ♣ black, ♥ ♦ red) of 13 ranks each: A, 2–10, J, Q, K.</p>
<ul>
<li>26 red, 26 black. 4 of each rank. 12 face cards (J, Q, K), 3 per suit.</li>
<li>P(ace) = 4/52 = 1/13. P(heart) = 13/52 = 1/4. P(face card) = 12/52 = 3/13.</li>
</ul>`,
      q: Q('P(drawing a red face card)', F(3, 26), 'prob', '2 red suits × 3 face cards = 6. 6/52 = 3/26.') },
    { t: 'The complement trick', h: `
<p>The <b>complement</b> of an event is "it doesn't happen". P(not A) = 1 − P(A).</p>
<p>This becomes a superpower for <b>"at least one"</b> questions, which are messy forwards and easy backwards:</p>
<pre>P(at least one head in 3 flips) = 1 − P(no heads)
                                = 1 − (1/2)³ = 1 − 1/8 = 7/8</pre>
<p>"No heads" means all tails: one outcome out of 8.</p>`,
      q: Q('P(at least one head in 4 flips)', F(15, 16), 'prob', '1 − (1/2)⁴ = 1 − 1/16 = 15/16.', { sim: () => +(coin() || coin() || coin() || coin()) }) },
    { t: '"At least one" with dice', h: `
<p>P(no six in one roll) = 5/6. Rolls don't affect each other, so for n rolls, P(no six at all) = (5/6)ⁿ.</p>
<pre>P(at least one six in 4 rolls) = 1 − (5/6)⁴ = 1 − 625/1296 ≈ 0.518</pre>
<p>Slightly better than evens. A 17th-century gambler, the Chevalier de Méré, made money betting on exactly this.</p>
<p>Whenever you see "at least one", your first thought should be: <b>1 minus none</b>.</p>`,
      q: Q('P(at least one six in 2 rolls)', F(11, 36), 'prob', '1 − (5/6)² = 1 − 25/36 = 11/36.', { sim: () => +(die() === 6 || die() === 6) }) },
    { t: 'Dice have no memory', h: `
<p>A fair coin lands heads five times in a row. What's the chance of heads next?</p>
<p>Still <b>1/2</b>. The coin doesn't know what it did before. Believing a result is "due" is the <b>gambler's fallacy</b>.</p>
<p>But careful: "five heads in a row, before you start" is (1/2)⁵ = 1/32. The difference is whether the earlier flips have <i>already happened</i>.</p>`,
      q: Q('Before flipping, what is P(4 heads in a row)?', F(1, 16), 'prob', '(1/2)⁴ = 1/16.') },
  ];

  // ================================================================ 4 Counting
  L.counting = [
    { t: 'The multiplication principle', h: `
<p>If you make one choice with a options, then another with b options, there are <b>a × b</b> combinations.</p>
<pre>3 shirts and 4 pairs of trousers: 3 × 4 = 12 outfits
4-digit PIN: 10 × 10 × 10 × 10 = 10,000</pre>
<p>This is the root of all counting. When unsure, picture filling slots one at a time and multiply the number of options for each slot.</p>`,
      q: Q('A code is 2 letters (A–Z) then 3 digits. How many codes?', 676000, 'int', '26 × 26 × 10 × 10 × 10 = 676 × 1000 = 676,000.') },
    { t: 'Arranging everything: n!', h: `
<p>How many ways to line up 5 books? The first slot has 5 options, the next 4, then 3, 2, 1.</p>
<pre>5 × 4 × 3 × 2 × 1 = 120   written 5! ("5 factorial")</pre>
<p>Learn: 3! = 6, 4! = 24, 5! = 120, 6! = 720, 7! = 5040. By convention 0! = 1.</p>`,
      q: Q('How many ways can 6 people stand in a queue?', 720, 'int', '6! = 720.') },
    { t: 'Arranging some: order matters', h: `
<p>Gold, silver and bronze from 10 runners: 10 options for gold, 9 for silver, 8 for bronze.</p>
<pre>10 × 9 × 8 = 720     written 10P3</pre>
<p>The small number tells you <b>how many numbers to write</b>, going down from the big one. 7P2 = 7 × 6.</p>
<p>Stop multiplying after as many slots as you're filling. Use this when <b>order matters</b>: rankings, passwords, seats.</p>`,
      q: Q('How many ways to pick a captain and a vice-captain from 12 players?', 132, 'int', '12 × 11 = 132. The two roles are different, so order matters.') },
    { t: 'Choosing a group: order doesn\'t matter', h: `
<p>A committee of 3 from 10 people. If order mattered, it'd be 720. But {Ann, Bob, Cat} is the same committee in any of its 3! = 6 orders. So divide:</p>
<pre>C(10,3) = 10P3 ÷ 3! = 720 ÷ 6 = 120       "10 choose 3"</pre>
<p><b>Two steps, every time.</b> C(7,3):</p>
<pre>1. Start at 7, write 3 numbers going down:  7 × 6 × 5 = 210
2. Divide by 3!:                            210 ÷ 6   = 35</pre>
<p>Watch step 2: it's 3! = 6, not 3. With a pair, 2! happens to be 2.</p>
<p><b>Which one?</b> Would swapping two of them change anything? No (teams, pairs, hands of cards): divide. Yes (1st and 2nd place): don't.</p>
<p>You'll also see it written with full factorials: total! ÷ (picked! × not picked!). For C(6,2) that's 6! ÷ (2! × 4!) = 15. It's the same sum: the 4! cancels, leaving 6 × 5 ÷ 2!. The two bottom numbers always add up to the top one (2 + 4 = 6).</p>`,
      q: Q('C(6,2): how many pairs can you pick from 6 people?', 15, 'int', 'Two numbers down from 6: 6 × 5 = 30. Divide by 2! = 2, because Sam and Jo is the same pair as Jo and Sam. 15.') },
    { t: 'Computing "choose" fast', h: `
<ul>
<li>Same two steps, done in your head. Pairs: C(6,2) = 6 × 5 ÷ 2 = 15. Threes: C(6,3) = 6 × 5 × 4 ÷ 6 = 20.</li>
<li>If the small number is big, flip it: C(10,8) = C(10,2). Choosing 8 from 10 to keep is the same as choosing 2 to drop: 45.</li>
</ul>
<p>Pascal's triangle has these numbers: each is the sum of the two above.</p>
<pre>        1
       1 1
      1 2 1
     1 3 3 1
    1 4 6 4 1
  1 5 10 10 5 1</pre>`,
      q: Q('C(10,3)', 120, 'int', '10 × 9 × 8 / 6 = 720 / 6 = 120.') },
    { t: 'Letters that repeat', h: `
<p>How many different arrangements of LEVEL? Five letters give 5! = 120 orders, but swapping the two L's changes nothing, and neither does swapping the two E's.</p>
<pre>5! / (2! × 2!) = 120 / 4 = 30</pre>
<p>Divide by the factorial of each repeat count.</p>`,
      q: Q('How many arrangements of the letters of BANANA?', 60, 'int', '6 letters: A ×3, N ×2. 6!/(3! × 2!) = 720/12 = 60.') },
    { t: '"At least one" again', h: `
<p>Committees of 3 from 5 men and 4 women, with at least one woman. Counting cases (1, 2 or 3 women) works but is slow. Instead:</p>
<pre>all committees − committees with no women
= C(9,3) − C(5,3) = 84 − 10 = 74</pre>
<p>Same complement trick as in probability. "At least one" → total minus none.</p>`,
      q: Q('Committees of 3 from 6 men and 3 women with at least one woman?', 64, 'int', 'C(9,3) − C(6,3) = 84 − 20 = 64.') },
    { t: 'Counting gives probability', h: `
<p>Put counting into the probability rule. Draw 2 cards; P(both aces)?</p>
<pre>ways to choose 2 aces:  C(4,2)  = 6
ways to choose any 2:   C(52,2) = 52 × 51 ÷ 2! = 1326
P = 6/1326 = 1/221</pre>
<p><b>Top:</b> pick from the ones you want (4 aces). <b>Bottom:</b> pick the same number from everything (52 cards). Count both the same way, both without order here.</p>`,
      q: Q('A bag has 5 red and 5 blue balls. You take 3. P(all red)?', F(1, 12), 'prob', 'Top, 3 from the 5 reds: 5 × 4 × 3 ÷ 3! = 10. Bottom, 3 from all 10 balls: 10 × 9 × 8 ÷ 3! = 120. 10/120 = 1/12.') },
    { t: 'Grid paths', h: `
<p>Walking from one corner of a grid to the other, 4 steps right and 3 up, how many routes? Every route is 7 moves; you just choose <i>which</i> 3 are "up".</p>
<pre>C(7,3) = 35</pre>
<p><b>Bonus, sharing identical things (stars and bars):</b> 5 identical sweets among 3 children is choosing where to put 2 dividers among 7 slots: C(7,2) = 21.</p>`,
      q: Q('Routes on a grid: 3 right and 3 up?', 20, 'int', 'C(6,3) = 20.') },
  ];

  // ================================================================ 5 And / or / not
  L.andor = [
    { t: 'Independent events: multiply', h: `
<p>Two events are <b>independent</b> if one happening doesn't change the chance of the other. A coin and a die are independent.</p>
<pre>P(A and B) = P(A) × P(B)       (only when independent)
P(heads and a six) = 1/2 × 1/6 = 1/12</pre>
<p>Check with counting: coin × die gives 12 outcomes, and only (H, 6) works. 1/12. ✓</p>`,
      q: Q('P(heads, and the die shows 5 or more)', F(1, 6), 'prob', '1/2 × 2/6 = 1/6.', { sim: () => +(coin() && die() >= 5) }) },
    { t: 'Without replacement: not independent', h: `
<p>Draw two cards without putting the first back. The second draw depends on the first.</p>
<pre>P(both hearts) = 13/52 × 12/51 = 1/4 × 4/17 = 1/17</pre>
<p>After one heart is gone, there are 12 hearts left in 51 cards. Multiply anyway, but update the numbers at each step.</p>`,
      q: Q('A bag has 4 red and 6 blue. Take two without replacement. P(both red)?', F(2, 15), 'prob', '4/10 × 3/9 = 12/90 = 2/15.') },
    { t: 'Tree diagrams', h: `
<p>Draw the first draw as branches, then the second from each branch. <b>Multiply along</b> a path, <b>add across</b> paths that give what you want.</p>
<pre>Bag: 3 red, 2 blue. Take 2.
R then B: 3/5 × 2/4 = 6/20
B then R: 2/5 × 3/4 = 6/20
P(one of each) = 12/20 = 3/5</pre>
<p>Forgetting the second order (B then R) is the most common mistake in these questions.</p>`,
      q: Q('Bag: 4 red, 6 blue. Take 2. P(exactly one red)?', F(8, 15), 'prob', '2 × (4/10 × 6/9) = 2 × 24/90 = 48/90 = 8/15.') },
    { t: 'OR when they can\'t both happen: add', h: `
<p>Events that can't happen together are <b>mutually exclusive</b>. A die can't show 1 and 6 at once. For these, just add:</p>
<pre>P(1 or 6) = 1/6 + 1/6 = 1/3</pre>`,
      q: Q('Two dice: P(total is 2 or 12)', F(1, 18), 'prob', '1/36 + 1/36 = 2/36 = 1/18.') },
    { t: 'OR in general: subtract the overlap', h: `
<p>A king or a club? 4 kings + 13 clubs counts the king of clubs twice. Take it off once:</p>
<pre>P(A or B) = P(A) + P(B) − P(A and B)
          = 4/52 + 13/52 − 1/52 = 16/52 = 4/13</pre>
<p>A Venn diagram makes this obvious: two overlapping circles, and the overlap shouldn't be counted twice.</p>`,
      q: Q('P(a card is red or an ace)', F(7, 13), 'prob', '26/52 + 4/52 − 2/52 = 28/52 = 7/13.') },
    { t: 'Neither', h: `
<p>P(neither A nor B) = 1 − P(A or B). If A and B are independent, it's also P(not A) × P(not B).</p>
<pre>P(A) = 0.3, P(B) = 0.5, independent
P(neither) = 0.7 × 0.5 = 0.35</pre>`,
      q: Q('Independent events with P(A) = 0.2 and P(B) = 0.4. P(neither)?', 0.48, 'prob', '0.8 × 0.6 = 0.48.') },
    { t: 'At least one, different chances', h: `
<p>Three people take a shot, hitting with chances 1/2, 1/3 and 1/4. P(at least one hit)?</p>
<pre>P(all miss) = 1/2 × 2/3 × 3/4 = 1/4
P(at least one hit) = 1 − 1/4 = 3/4</pre>
<p>Complement again: 1 − product of the misses.</p>`,
      q: Q('Two independent alarms each work with chance 0.9. P(at least one works)?', 0.99, 'prob', '1 − 0.1 × 0.1 = 0.99.') },
    { t: 'Check that things add to 1', h: `
<p>Split everything that can happen into pieces that don't overlap. Their probabilities must add to exactly 1.</p>
<pre>Bag: 4 red, 6 blue, take 2.
both red 2/15 + one each 8/15 + both blue 5/15 = 15/15 ✓</pre>
<p>Use this in the exam: if your answers don't add to 1, you've slipped somewhere. It takes ten seconds.</p>`,
      q: Q('Independent A (0.3) and B (0.5). P(exactly one happens)?', 0.5, 'prob', 'A not B: 0.3 × 0.5 = 0.15. B not A: 0.7 × 0.5 = 0.35. Total 0.5.') },
  ];

  // ================================================================ 6 Conditional & Bayes
  L.cond = [
    { t: 'What "given" means', h: `
<p>P(A | B) is read "the probability of A given B". You've learnt that B happened, so <b>throw away every outcome where it didn't</b>, and count again inside what's left.</p>
<p>Roll a die and someone tells you it's even. What's P(six)? The world has shrunk to {2, 4, 6}, so P = 1/3.</p>`,
      q: Q('A die shows more than 2. P(it is a 6)?', F(1, 4), 'prob', 'Left: {3, 4, 5, 6}. One of four.') },
    { t: 'The formula', h: `
<pre>P(A | B) = P(A and B) / P(B)</pre>
<p>It's the same as counting: (outcomes in both) / (outcomes in B).</p>
<p>Two dice total 8. P(both even)? Totals of 8: (2,6) (3,5) (4,4) (5,3) (6,2). Both even: (2,6) (4,4) (6,2). So 3/5.</p>`,
      q: Q('Two dice total 7. P(one of them is a 6)?', F(1, 3), 'prob', 'Six ways to make 7; (1,6) and (6,1) include a 6. 2/6 = 1/3.') },
    { t: 'The famous children puzzle', h: `
<p>A family has two children and at least one is a boy. P(both boys)?</p>
<p>Outcomes: BB, BG, GB, GG. "At least one boy" removes GG, leaving 3. Only BB works: <b>1/3</b>, not 1/2.</p>
<p>But "the older one is a boy" leaves BB and BG: then it's 1/2. Exactly what you're told matters.</p>`,
      q: Q('Flip 3 coins. At least one is heads. P(all three are heads)?', F(1, 7), 'prob', '8 outcomes minus TTT leaves 7. Only HHH works.') },
    { t: 'AND without independence', h: `
<p>Rearranging the formula gives the general AND rule:</p>
<pre>P(A and B) = P(A) × P(B | A)</pre>
<p>That's what you were doing with cards without replacement: P(first heart) × P(second heart | first was a heart).</p>
<p>Events are independent exactly when P(B | A) = P(B): knowing A tells you nothing about B.</p>`,
      q: Q('P(A) = 0.4 and P(B | A) = 0.5. P(A and B)?', 0.2, 'prob', '0.4 × 0.5 = 0.2.') },
    { t: 'Adding up over cases', h: `
<p>When the answer depends on something hidden, split into cases, weight each by its chance, and add. This is the <b>law of total probability</b>.</p>
<pre>Bag 1: 3 red, 1 blue.   Bag 2: 1 red, 3 blue.
Pick a bag at random, then a ball.
P(red) = 1/2 × 3/4 + 1/2 × 1/4 = 3/8 + 1/8 = 1/2</pre>`,
      q: Q('Bag 1: 2 red, 2 blue. Bag 2: all 4 red. Pick a bag at random, then a ball. P(red)?', F(3, 4), 'prob', '1/2 × 1/2 + 1/2 × 1 = 1/4 + 1/2 = 3/4.') },
    { t: 'Bayes: run it backwards', h: `
<p>Now flip the question: the ball was red. Which bag was it from? Use the same table, but keep only the red results:</p>
<pre>Bag 1 and red: 3/8       Bag 2 and red: 1/8
P(bag 1 | red) = (3/8) / (3/8 + 1/8) = 3/4</pre>
<p>That's <b>Bayes' rule</b>: the share of the "red" probability that came from bag 1.</p>`,
      q: Q('Bag 1: 2 red, 2 blue. Bag 2: all 4 red. Random bag, you draw red. P(it was bag 2)?', F(2, 3), 'prob', 'Bag 1 and red: 1/4. Bag 2 and red: 1/2. (1/2)/(3/4) = 2/3.') },
    { t: 'Bayes with a crowd of people', h: `
<p>The easiest way to do Bayes: imagine 1000 people.</p>
<p>1 in 50 people has a disease. The test always catches it, but also flags 5% of healthy people.</p>
<pre>1000 people: 20 sick   → 20 test positive
             980 healthy → 49 test positive
P(sick | positive) = 20 / (20 + 49) = 20/69 ≈ 29%</pre>
<p>Most people guess about 95%. The 49 false alarms swamp the 20 real cases because the disease is rare.</p>`,
      q: Q('1 in 100 has it. The test catches 90% of sick people and flags 10% of healthy ones. P(sick | positive)?', F(1, 12), 'prob', '1000 people: 10 sick → 9 positive. 990 healthy → 99 positive. 9/108 = 1/12.') },
    { t: 'The trick coin', h: `
<p>A bag has 3 coins; one has heads on both sides. You pull one at random and flip it: heads. P(it's the trick coin)?</p>
<pre>trick and heads: 1/3 × 1   = 1/3
fair and heads:  2/3 × 1/2 = 1/3
P(trick | heads) = (1/3) / (2/3) = 1/2</pre>
<p>Each extra head pushes the answer higher. That's updating on evidence, which is exactly what traders do with every trade they see.</p>`,
      q: Q('Same bag of 3 coins. You flip the chosen coin twice: two heads. P(trick coin)?', F(2, 3), 'prob', 'Trick: 1/3 × 1 = 1/3. Fair: 2/3 × 1/4 = 1/6. (1/3)/(1/2) = 2/3.',
        { sim: () => { const t = Math.random() < 1 / 3; const h = t || (coin() && coin()); return h ? +t : null; } }) },
    { t: 'Monty Hall', h: `
<p>Three doors: one car, two goats. You pick door 1. The host, who knows where the car is, opens a goat door (say door 3) and offers a switch to door 2.</p>
<p>Your first pick is right 1/3 of the time and that never changes. When it's wrong (2/3), the host's choice forces the car behind the other closed door. So switching wins <b>2/3</b> of the time.</p>
<p>The lesson: <b>how</b> information was revealed matters. The host's choice wasn't random.</p>`,
      q: Q('In Monty Hall, what is P(win) if you always switch?', F(2, 3), 'prob', 'You win by switching whenever your first pick was wrong: 2/3.',
        { sim: () => { const car = Math.floor(Math.random() * 3); return +(car !== 0); } }) },
  ];

  // ================================================================ 7 Expected value
  L.ev = [
    { t: 'The long-run average', h: `
<p>The <b>expected value</b> (EV) of a game is what you'd average per go if you played it thousands of times. It's the single most important idea in trading: a fair price for something uncertain is its expected value.</p>
<pre>EV = Σ (value × probability)       (Σ means "add up over every outcome")</pre>
<p>A game pays £6 if you roll a six and nothing otherwise: EV = 6 × 1/6 + 0 × 5/6 = £1.</p>`,
      q: Q('A game pays £12 if two coins both land heads, else nothing. EV?', 3, 'money', '12 × 1/4 = 3.') },
    { t: 'With losses', h: `
<p>Losses are negative values.</p>
<pre>Win £10 with chance 0.3, lose £4 with chance 0.7
EV = 0.3 × 10 + 0.7 × (−4) = 3 − 2.8 = +£0.20</pre>
<p>Positive EV: in the long run you make money. Negative: you lose. Zero: a fair game.</p>`,
      q: Q('Win £20 with chance 0.1, otherwise lose £3. EV?', -0.7, 'money', '0.1 × 20 − 0.9 × 3 = 2 − 2.7 = −£0.70.') },
    { t: 'One die', h: `
<p>A die roll's EV is (1+2+3+4+5+6)/6 = 21/6 = <b>3.5</b>. You can never roll 3.5, and that's fine: it's an average.</p>
<p>A game paying the <i>square</i> of the roll is worth (1+4+9+16+25+36)/6 = 91/6 ≈ 15.17, not 3.5² = 12.25. In general, the EV of a function isn't the function of the EV.</p>`,
      q: Q('A game pays £2 × (die roll). What is it worth?', 7, 'money', '2 × 3.5 = 7.') },
    { t: 'Linearity: just add', h: `
<p>The EV of a sum is the sum of the EVs. Always. Even when the things are connected.</p>
<pre>EV(total of 10 dice) = 10 × 3.5 = 35
EV(sixes in 12 rolls) = 12 × 1/6 = 2</pre>
<p>This is the most powerful shortcut in the subject. Don't work out the whole distribution if you only need the average.</p>`,
      q: Q('EV of the total of 3 dice plus the number of heads in 2 coin flips?', 11.5, 'num', '3 × 3.5 + 2 × 0.5 = 10.5 + 1 = 11.5.') },
    { t: 'Counting with indicators', h: `
<p>To find the expected <i>number</i> of something, give each possible case a 1 if it happens and 0 if not, then add up their chances.</p>
<p><b>Hat problem:</b> 5 people throw their hats in a pile and each takes one at random. Expected number who get their own hat? Each person has a 1/5 chance, so 5 × 1/5 = <b>1</b>. For any number of people, the answer is 1.</p>
<p>Linearity doesn't care that the hats are linked.</p>`,
      q: Q('Roll 4 dice. Expected number of different faces that never appear?', F(625, 1296).mul(6), 'num',
        'Each face is missing with chance (5/6)⁴ = 625/1296. Six faces: 6 × 625/1296 ≈ 2.89.',
        { sim: () => { const s = new Set([die(), die(), die(), die()]); return 6 - s.size; } }) },
    { t: 'Waiting times', h: `
<p>If something happens with chance p each try, the average number of tries until it happens is <b>1/p</b>.</p>
<pre>Rolling until a six: 1/(1/6) = 6 rolls on average
Flipping until heads: 2 flips</pre>
<p>Why: by the same "long run" logic, out of many tries a fraction p succeed, so successes are 1/p tries apart.</p>`,
      q: Q('Roll two dice repeatedly. Expected rolls until you get a double?', 6, 'num', 'P(double) = 1/6, so 6 rolls.', { sim: () => { let n = 0; for (;;) { n++; if (die() === die()) return n; } } }) },
    { t: 'Games with a choice', h: `
<p>You roll a die. You may keep the result, or roll once more and keep the second roll. What's the best strategy, and what's it worth?</p>
<p>A second roll is worth 3.5 on average. So keep anything better than 3.5 (4, 5, 6), and reroll 1, 2, 3.</p>
<pre>EV = 1/2 × (average of 4,5,6) + 1/2 × 3.5 = 1/2 × 5 + 1/2 × 3.5 = 4.25</pre>
<p><b>Always compare what you have now with what the alternative is worth.</b> This idea scales up to the stopping games in the Interview Classics unit.</p>`,
      q: Q('Same game, but rerolling costs £1. What is the game worth with the best strategy?', F(23, 6), 'num', 'A reroll is worth 2.5. Keep 3–6, reroll 1–2: (2.5 + 2.5 + 3 + 4 + 5 + 6)/6 = 23/6 ≈ 3.83.',
        { sim: () => { const r = die(); return r >= 3 ? r : die() - 1; } }) },
    { t: 'Should I play?', h: `
<p>Pay a price, get a payoff. Play only if EV(payoff) > price.</p>
<pre>Pay £2, win £10 if you roll a six:
EV(payoff) = 10/6 ≈ 1.67 < 2  → don't play (EV −0.33)</pre>
<p>In trading terms: the payoff is worth 1.67, so 1.67 is the fair price, and anyone charging 2 has an edge over you.</p>`,
      q: Q('You pay £3 to roll two dice and win £1 × the higher of the two. EV of playing (payoff minus £3)?', F(161, 36).sub(3), 'money', 'E(max) = 161/36 ≈ 4.47, so EV ≈ 4.47 − 3 = £1.47.',
        { sim: () => Math.max(die(), die()) - 3 }) },
    { t: 'Collecting everything', h: `
<p>How many flips until you've seen both heads and tails? The first flip gives you one side. Then you wait for the other side, which takes 2 flips on average. Total: 1 + 2 = <b>3</b>.</p>
<p>For every face of a die: 6/6 + 6/5 + 6/4 + 6/3 + 6/2 + 6/1 = 14.7 rolls. Each new face is harder to find than the last. This is the <b>coupon collector</b> problem.</p>`,
      q: Q('Expected rolls of a 3-sided die until you have seen all 3 faces?', 5.5, 'num', '3/3 + 3/2 + 3/1 = 1 + 1.5 + 3 = 5.5.',
        { sim: () => { const s = new Set(); let n = 0; while (s.size < 3) { s.add(die(3)); n++; } return n; } }) },
  ];

  // ================================================================ 8 Sequences
  L.seq = [
    { t: 'Check the gaps', h: `
<p>"What comes next?" questions are free points if you're systematic. <b>Step 1: write the differences</b> under the numbers.</p>
<pre>3   7   11   15   ?
  +4  +4   +4      → 19</pre>`,
      q: Q('5, 9, 13, 17, ?', 21, 'int', '+4 each time.') },
    { t: 'Check the ratios', h: `
<p>If the gaps grow fast, try dividing each term by the one before.</p>
<pre>2   6   18   54   ?
  ×3  ×3   ×3      → 162</pre>`,
      q: Q('3, 12, 48, ?', 192, 'int', '×4 each time.') },
    { t: 'Gaps of the gaps', h: `
<p>If the gaps aren't constant, take the gaps of the gaps.</p>
<pre>2   5   10   17   26   ?
  3   5    7    9    11   → 37
    2    2    2   (constant)</pre>`,
      q: Q('1, 2, 5, 10, 17, ?', 26, 'int', 'Gaps 1, 3, 5, 7 → next gap 9 → 26.') },
    { t: 'Famous shapes', h: `
<p>Know these on sight:</p>
<pre>squares     1  4  9  16  25  36
cubes       1  8  27  64  125
triangular  1  3  6  10  15  21
primes      2  3  5  7  11  13  17  19  23
powers of 2 1  2  4  8  16  32  64</pre>
<p>Watch for shifted versions: 2, 5, 10, 17 is squares plus 1.</p>`,
      q: Q('1, 8, 27, 64, ?', 125, 'int', 'Cubes: 5³ = 125.') },
    { t: 'Two sequences woven together', h: `
<p>If nothing fits, look at every other term.</p>
<pre>1  10  2  20  3  30  ?
odd places:  1, 2, 3 → 4</pre>`,
      q: Q('2, 20, 4, 18, 6, 16, ?', 8, 'int', 'Odd places: 2, 4, 6 → 8. Even places: 20, 18, 16.') },
    { t: 'Built from the terms before', h: `
<p>Each term can be the sum of the two before it (Fibonacci style):</p>
<pre>2  3  5  8  13  ?    → 8 + 13 = 21</pre>`,
      q: Q('1, 3, 4, 7, 11, ?', 18, 'int', '7 + 11 = 18.') },
    { t: 'Alternating operations', h: `
<pre>3   6   8   16   18   ?
  ×2  +2  ×2   +2      → 36</pre>
<p>When gaps go up and down in a pattern, check for two operations taking turns.</p>`,
      q: Q('2, 4, 7, 14, 17, ?', 34, 'int', '×2, +3, ×2, +3, ×2 → 34.') },
    { t: 'In the exam', h: `
<p>Order to try: <b>differences → ratios → second differences → known shapes → alternate terms → sums of previous terms → alternating operations</b>.</p>
<p>If none fits in about 45 seconds, guess and move on. Sequence questions are worth the same as probability ones, and you can come back.</p>`,
      q: Q('1, 1, 2, 6, 24, ?', 120, 'int', 'Multiply by 1, 2, 3, 4, then 5: factorials. 24 × 5 = 120.') },
  ];

  // ================================================================ 9 Distributions
  L.dist = [
    { t: 'Random variables', h: `
<p>A <b>random variable</b> is a number decided by chance: the number of heads, the total of two dice, tomorrow's price. Its <b>distribution</b> lists each possible value with its probability.</p>
<pre>X = heads in 2 flips
value:  0     1     2
prob:   1/4   1/2   1/4</pre>
<p>The probabilities always add to 1.</p>`,
      q: Q('X = heads in 3 flips. P(X = 1)?', F(3, 8), 'prob', 'HTT, THT, TTH: 3/8.') },
    { t: 'The binomial distribution', h: `
<p>Repeat something n times, each succeeding with chance p, independently. The number of successes is <b>binomial</b>.</p>
<pre>P(exactly k) = C(n,k) × pᵏ × (1−p)ⁿ⁻ᵏ</pre>
<p>Why: any <i>particular</i> order with k successes has probability pᵏ(1−p)ⁿ⁻ᵏ, and there are C(n,k) orders.</p>
<pre>Exactly 2 sixes in 4 rolls: C(4,2) × (1/6)² × (5/6)² = 6 × 25/1296 ≈ 0.116</pre>`,
      q: Q('P(exactly 2 heads in 4 flips)', F(3, 8), 'prob', 'C(4,2) × (1/2)⁴ = 6/16 = 3/8.', { sim: () => +((coin() + coin() + coin() + coin()) === 2) }) },
    { t: 'Mean of a binomial', h: `
<p>By linearity, the expected number of successes is just <b>np</b>: each try adds p on average.</p>
<pre>100 flips → 50 heads expected. 30 rolls → 5 sixes expected.</pre>`,
      q: Q('A trader wins 60% of trades. Expected wins in 40 trades?', 24, 'num', '40 × 0.6 = 24.') },
    { t: 'Variance: how spread out', h: `
<p>Two games can both have EV 0 but feel very different: ±£1 or ±£1000. <b>Variance</b> measures the spread.</p>
<pre>Var(X) = average of (X − mean)²
       = E(X²) − (E X)²</pre>
<p>For a single yes/no try with chance p: Var = p(1 − p). A fair coin (1 for heads): 0.5 × 0.5 = 0.25.</p>
<p><b>Standard deviation (sd)</b> = √variance. It's in the same units as X, so it's easier to picture.</p>`,
      q: Q('Variance of a single try that succeeds (1) with chance 0.2, else 0?', 0.16, 'num', '0.2 × 0.8 = 0.16.') },
    { t: 'Rules for variance', h: `
<ul>
<li><b>Adding a constant</b> shifts everything; the spread doesn't change. Var(X + 5) = Var(X).</li>
<li><b>Scaling</b> by a multiplies the spread by a, so the variance by a². Var(3X) = 9 Var(X).</li>
<li><b>Independent things:</b> variances add. Var(X + Y) = Var(X) + Var(Y).</li>
</ul>
<p>So a binomial has variance np(1−p): n independent tries, each p(1−p).</p>`,
      q: Q('Var(X) = 4. What is Var(3X + 5)?', 36, 'num', '3² × 4 = 36. The +5 changes nothing.') },
    { t: 'The square-root rule', h: `
<p>Because variances add, the sd of a sum of n independent copies grows like <b>√n</b>, not n.</p>
<pre>heads in 100 flips: Var = 100 × 1/4 = 25, sd = 5
heads in 400 flips: Var = 100,        sd = 10</pre>
<p>Four times as many flips, only twice the spread. This is why diversification and repeated small edges work.</p>`,
      q: Q('sd of the number of heads in 900 flips?', 15, 'num', 'Var = 900 × 1/4 = 225. √225 = 15.') },
    { t: 'The normal distribution', h: `
<p>Add up lots of small independent things and you get a bell curve: the <b>normal distribution</b>. Remember three numbers:</p>
<pre>within 1 sd of the mean: 68%
within 2 sd:            95%
within 3 sd:            99.7%</pre>
<p>So P(more than 1 sd above) ≈ (100 − 68)/2 = 16%, and P(more than 2 sd above) ≈ 2.5%.</p>`,
      q: Q('Heights have mean 175 cm and sd 7 cm. Roughly what fraction are under 161 cm?', 0.025, 'prob', '161 is 2 sd below. (100% − 95%)/2 = 2.5%.', { tol: 0.006 }) },
    { t: 'Waiting for the first success', h: `
<p>P(first six on exactly the 3rd roll) = miss, miss, hit = (5/6)² × 1/6 = 25/216.</p>
<p>In general P(first success on try k) = (1−p)ᵏ⁻¹ p. This is the <b>geometric distribution</b>, and its mean is the 1/p you met in Expected Value.</p>`,
      q: Q('P(the first head comes on the 4th flip)', F(1, 16), 'prob', '(1/2)³ × 1/2 = 1/16.') },
    { t: 'When things move together', h: `
<p>If X and Y aren't independent, there's an extra term:</p>
<pre>Var(X + Y) = Var X + Var Y + 2 Cov(X,Y)
Cov(X,Y) = correlation × sd(X) × sd(Y)</pre>
<p>Correlation runs from −1 to +1. Positive: they move together, so risk adds up. Negative: they offset (a hedge).</p>`,
      q: Q('Var X = 4, Var Y = 9, correlation 0.5. Var(X + Y)?', 19, 'num', 'Cov = 0.5 × 2 × 3 = 3. 4 + 9 + 2 × 3 = 19.') },
  ];

  // ================================================================ 10 Trading & betting
  L.mm = [
    { t: 'What a market maker does', h: `
<p>A market maker always offers to both buy and sell. They quote two prices:</p>
<pre>bid  = the price they'll BUY at       (lower)
ask  = the price they'll SELL at      (higher, also called "offer")
"98 at 102" means bid 98, ask 102. The spread is 4.</pre>
<p>They make money by buying slightly low and selling slightly high, thousands of times. Optiver, IMC, SIG and Jane Street all do this.</p>`,
      q: MC('A market is "98 at 102". You want to buy right now. What do you pay?', ['98', '100', '102'], 2, 'You buy at their ask (offer): 102. "Lifting the offer".') },
    { t: 'Fair value', h: `
<p>To quote a market on something uncertain, start with its <b>fair value</b>: the expected value.</p>
<pre>A contract pays the total of two dice → fair value 7
A contract pays £10 per head in 3 flips → fair value 15</pre>`,
      q: Q('A contract pays £1 × (higher of two dice). Fair value?', F(161, 36), 'money', 'E(max of two dice) = 161/36 ≈ £4.47.', { sim: () => Math.max(die(), die()) }) },
    { t: 'Quoting a market', h: `
<p>Put your bid below fair and your ask above it. The width reflects how unsure you are and how much risk you'll take.</p>
<pre>fair 7 → "6.5 at 7.5"     tight: confident
fair 7 → "5 at 9"         wide: unsure</pre>
<p>Too wide and nobody trades with you (or the interviewer says you're scared). Too tight and you get picked off by people who know more.</p>`,
      q: MC('Your fair value is 50. Which quote makes sense?', ['48 at 52', '51 at 55', '45 at 49'], 0, 'Fair value should sit inside your market. 48 at 52 is centred on 50.') },
    { t: 'Trading against someone\'s market', h: `
<p>You have a fair value; someone shows you a market.</p>
<ul>
<li>Your fair value is <b>above their ask</b> → buy (lift the offer).</li>
<li>Your fair value is <b>below their bid</b> → sell (hit the bid).</li>
<li>In between → do nothing.</li>
</ul>
<p>Your edge per contract is the gap between your fair value and the price you trade at.</p>`,
      q: MC('Your fair value is 50. The market is 52 at 54. What do you do?', ['Buy at 54', 'Sell at 52', 'Nothing'], 1, '50 is below their bid of 52, so sell to them at 52. Edge: 2 per contract.') },
    { t: 'Profit and loss', h: `
<pre>long (bought) n at price p, settles at S:  P&L = n × (S − p)
short (sold) n at price p, settles at S:   P&L = n × (p − S)</pre>
<p>Buy 10 at 6.5, it settles at 8: +15. Sell 5 at 7, it settles at 9: −10.</p>`,
      q: Q('You sold 4 contracts at 7.5. They settle at 5. P&L?', 10, 'money', 'Short: 4 × (7.5 − 5) = +10.') },
    { t: 'Their trade is information', h: `
<p>If someone buys from you, maybe they know something. A good market maker <b>updates</b>: after being bought from, move both prices up; after being sold to, move them down.</p>
<p>This is <b>adverse selection</b>: the trades you get are more likely to be the bad ones. It's Bayes in action. In interviews, if you quote and the interviewer keeps buying, raise your market.</p>`,
      q: MC('You quote 6.5 at 7.5 and someone buys a lot at 7.5. Your next quote should be…', ['Higher, like 7 at 8', 'The same', 'Lower, like 6 at 7'], 0, 'Their buying suggests the value is higher than you thought. Move up.') },
    { t: 'Managing your position', h: `
<p>If you've bought a lot, you're <b>long</b> and exposed if the price falls. To get back to flat, make it more attractive for people to buy from you: <b>lower</b> your quotes slightly. That's called skewing.</p>
<p>Long → skew down. Short → skew up.</p>`,
      q: MC('You are short 50 contracts and want to reduce risk. You should…', ['Skew your quotes up', 'Skew your quotes down', 'Widen only your bid'], 0, 'Higher quotes make people more willing to sell to you, which buys back your short.') },
    { t: 'Arbitrage', h: `
<p>Two bookmakers on a tennis match: one offers 2.2 on player A, another 2.1 on player B.</p>
<pre>implied: 1/2.2 + 1/2.1 = 0.455 + 0.476 = 0.931 < 1</pre>
<p>Below 1 means you can bet on both and profit whatever happens. Stake in proportion to the implied probabilities: £45.5 on A and £47.6 on B returns about £100 either way, for £93.1 staked.</p>`,
      q: Q('Odds of 2.5 on A and 1.8 on B. What do the implied probabilities add to?', F(2, 5).add(F(5, 9)), 'num', '0.4 + 0.556 = 0.956. Under 1, so there is an arbitrage.') },
    { t: 'How much to bet: Kelly', h: `
<p>A positive-EV bet can still ruin you if you bet too much. The <b>Kelly criterion</b> gives the fraction of your money that grows it fastest:</p>
<pre>f = p − (1 − p)/b       b = net profit per £1 staked
even money (b = 1), p = 0.6: f = 0.6 − 0.4 = 0.2 → bet 20%</pre>
<p>Pros often bet half-Kelly to reduce the swings.</p>`,
      q: Q('Even-money bet (b = 1) that wins 55% of the time. Kelly fraction?', 0.1, 'num', '0.55 − 0.45 = 0.10.') },
    { t: 'The interview "make me a market"', h: `
<p>An interviewer says "make me a market on the sum of three dice". A good answer, out loud:</p>
<ol>
<li><b>Fair value:</b> "Each die is 3.5, so 10.5."</li>
<li><b>Quote:</b> "I'll make it 10 at 11."</li>
<li><b>React:</b> they buy at 11. "OK, that suggests it's higher. I'll go 10.5 at 11.5." Then ask: "Can I see a die?"</li>
</ol>
<p>They are testing that you think in EV, quote sensibly, update on information and stay calm. Saying your reasoning out loud matters as much as the numbers.</p>`,
      q: Q('Fair value for the sum of three dice?', 10.5, 'num', '3 × 3.5 = 10.5.') },
  ];

  // ================================================================ 11 Logic & brainteasers
  L.logic = [
    { t: 'Don\'t trust the first answer', h: `
<p>A bat and ball cost £1.10. The bat costs £1 more than the ball. The instant answer is 10p. Check it: then the bat is £1.10 and the total £1.20. Wrong.</p>
<pre>ball = b, bat = b + 1.00,  2b + 1.00 = 1.10  → b = 0.05</pre>
<p>Tests are full of questions designed so the fast answer is wrong. If it feels too easy, write the equation.</p>`,
      q: Q('Lily pads double daily and cover a lake on day 48. On what day was it half covered?', 47, 'int', 'Doubling: half the day before full. Day 47.') },
    { t: 'Rates', h: `
<p>5 machines make 5 widgets in 5 minutes. How long for 100 machines to make 100 widgets? Each machine makes one widget in 5 minutes, and they work at the same time: <b>5 minutes</b>.</p>
<p>Think "per one": what does one machine do in one minute?</p>`,
      q: Q('3 hens lay 3 eggs in 3 days. How many eggs do 6 hens lay in 6 days?', 12, 'int', 'One hen lays 1 egg per 3 days. In 6 days, 2 eggs each. 6 hens × 2 = 12.') },
    { t: 'Working together', h: `
<p>A fills a tank in 3 hours, B in 6. Together? Add the <b>rates</b>, not the times.</p>
<pre>A: 1/3 tank per hour, B: 1/6 per hour
together: 1/3 + 1/6 = 1/2 per hour → 2 hours</pre>
<p>Shortcut: ab/(a + b) = 18/9 = 2.</p>`,
      q: Q('A takes 4 hours, B takes 12. Together, how many hours?', 3, 'num', '1/4 + 1/12 = 4/12 = 1/3 per hour → 3 hours.') },
    { t: 'Average speed', h: `
<p>Drive somewhere at 30 mph and back at 60 mph. Average speed? Not 45. You spend longer at the slow speed.</p>
<pre>60 miles each way: 2 h there + 1 h back = 3 h for 120 miles → 40 mph
shortcut: 2ab/(a + b) = 2 × 30 × 60 / 90 = 40</pre>`,
      q: Q('40 mph there, 60 mph back. Average speed?', 48, 'num', '2 × 40 × 60 / 100 = 48.') },
    { t: 'Clock angles', h: `
<p>The minute hand moves 6° per minute. The hour hand moves 30° per hour plus 0.5° per minute.</p>
<pre>angle = |30h − 5.5m|   (if over 180, use 360 minus it)
3:30 → |90 − 165| = 75°</pre>`,
      q: Q('Angle between the hands at 2:20?', 50, 'num', '|60 − 110| = 50°.') },
    { t: 'Trailing zeros', h: `
<p>How many zeros at the end of 100!? Each zero is a 10 = 2 × 5. There are plenty of 2s, so count the 5s:</p>
<pre>100/5 = 20 multiples of 5, plus 100/25 = 4 that have a second 5 → 24</pre>`,
      q: Q('How many zeros at the end of 50!?', 12, 'int', '50/5 = 10, 50/25 = 2. Total 12.') },
    { t: 'Pigeonhole', h: `
<p>If you put more pigeons than holes, some hole gets two. Sounds obvious, solves lots of puzzles.</p>
<p>A drawer has black and white socks. How many must you take, in the dark, to be sure of a pair? Two colours = two holes, so <b>3</b> socks.</p>`,
      q: Q('Socks in 4 colours. How many to guarantee a matching pair?', 5, 'int', '4 colours = 4 holes. The 5th sock must match one.') },
    { t: 'Lockers and factors', h: `
<p>100 closed lockers. Person k toggles every k-th locker, for k = 1 to 100. Which end up open?</p>
<p>Locker n is toggled once for each factor of n. Factors come in pairs (2 × 6 = 12), except for perfect squares (6 × 6 = 36), which have an odd number. Odd toggles = open. So the open ones are the squares: 1, 4, 9, … 100. That's <b>10</b>.</p>`,
      q: Q('With 200 lockers, how many end up open?', 14, 'int', 'Squares up to 200: 1² to 14² (196). 14.') },
  ];

  // ================================================================ 12 Advanced probability
  L.adv = [
    { t: 'Condition on the first step', h: `
<p>The key interview technique. Write what happens after one move, and you get an equation.</p>
<p>Expected flips until heads, E. Flip once (that's 1). Half the time it's heads and you stop; half the time you're back where you started:</p>
<pre>E = 1 + 1/2 × 0 + 1/2 × E   →   E/2 = 1   →   E = 2</pre>`,
      q: Q('Use the same method: expected rolls until a six?', 6, 'num', 'E = 1 + 5/6 E → E/6 = 1 → E = 6.') },
    { t: 'Races', h: `
<p>We take turns rolling; first to roll a six wins; you go first. P(you win) = P?</p>
<p>You win now (1/6), or we both miss (25/36) and it's as if the game restarts:</p>
<pre>P = 1/6 + 25/36 × P  →  11/36 P = 1/6  →  P = 6/11
in general: P(first player wins) = 1/(2 − p)</pre>`,
      q: Q('Take turns flipping a coin; first head wins; you go first. P(you win)?', F(2, 3), 'prob', '1/(2 − 1/2) = 2/3.', { sim: () => { for (let t = 0; ; t++) if (coin()) return +(t % 2 === 0); } }) },
    { t: 'Which comes first?', h: `
<p>Roll two dice repeatedly. P(a total of 7 before a total of 8)? Rolls that are neither don't matter; ignore them. Only the first roll that is a 7 or an 8 counts.</p>
<pre>ways: 7 → 6, 8 → 5.   P(7 first) = 6/(6 + 5) = 6/11</pre>`,
      q: Q('P(a total of 6 before a total of 7)', F(5, 11), 'prob', '5/(5 + 6) = 5/11.', { sim: () => { for (;;) { const t = die() + die(); if (t === 6) return 1; if (t === 7) return 0; } } }) },
    { t: 'The maximum of several dice', h: `
<p>"The highest is at most 4" means every die is at most 4:</p>
<pre>P(max ≤ k) = (k/6)ⁿ
P(max = k) = (k/6)ⁿ − ((k−1)/6)ⁿ</pre>
<p>Two dice, P(max = 6) = 1 − 25/36 = 11/36.</p>`,
      q: Q('Three dice. P(the highest is at most 3)?', F(1, 8), 'prob', '(3/6)³ = 1/8.') },
    { t: 'Expected maximum', h: `
<p>A trick: for a whole number from 1 to 6, E(X) = P(X ≥ 1) + P(X ≥ 2) + … + P(X ≥ 6).</p>
<pre>max of two dice: P(max ≥ k) = 1 − ((k−1)/6)²
E = 1 + 35/36 + 32/36 + 27/36 + 20/36 + 11/36 = 161/36 ≈ 4.47</pre>`,
      q: Q('Expected minimum of two dice?', F(91, 36), 'num', 'E(min) = 7 − E(max) = 7 − 161/36 = 91/36 ≈ 2.53.', { sim: () => Math.min(die(), die()) }) },
    { t: 'Gambler\'s ruin', h: `
<p>You have £k and bet £1 on fair coin flips until you have £0 or £N. A fair game keeps your expected money constant, so:</p>
<pre>P(reach N) × N + P(bust) × 0 = k   →   P(reach N) = k/N
expected number of flips = k(N − k)</pre>`,
      q: Q('Start with £3, stop at £0 or £10. P(reaching £10)?', F(3, 10), 'prob', '3/10.') },
    { t: 'Waiting for patterns', h: `
<p>Expected flips until HT: wait for an H (2 flips), then wait for a T (2 more): <b>4</b>.</p>
<p>Until HH it's <b>6</b>, because after H then T you start from scratch, while in HT a failed T is still useful. Condition on the first step to prove it:</p>
<pre>E = 1/2 (E + 1) + 1/4 (E + 2) + 1/4 × 2  →  E = 6</pre>`,
      q: Q('Expected flips until you first see HT?', 4, 'num', '2 + 2 = 4.', { sim: () => { let p = '', n = 0; for (;;) { const c = coin() ? 'H' : 'T'; n++; if (p === 'H' && c === 'T') return n; p = c; } } }) },
    { t: 'Symmetry', h: `
<p>A flips 51 coins, B flips 50. P(A has more heads)?</p>
<p>A has one more coin than B, so exactly one of these is true: A has more heads than B, or A has more tails than B. (Both at once would need A to have at least 2 more coins than B; neither would mean A has no more coins than B.) Heads and tails are symmetric, so each has chance <b>1/2</b>.</p>
<p>When a problem looks horrible, look for a symmetry that makes two cases equally likely.</p>`,
      q: Q('A rolls a die, B rolls a die. P(A rolls strictly higher)?', F(5, 12), 'prob', 'Tie 1/6. The rest splits equally: (1 − 1/6)/2 = 5/12.', { sim: () => { const a = die(), b = die(); return +(a > b); } }) },
  ];

  // ================================================================ 13 Markov chains & recursion
  L.markov = [
    { t: 'States', h: `
<p>Many interview problems are a process moving between <b>states</b>, where the next move depends only on where you are now. That's a <b>Markov chain</b>.</p>
<p>Waiting for two heads in a row has three states: "no progress", "one H", "done". Each flip moves you between them.</p>
<pre>start:  H → one H,   T → start
one H:  H → done,    T → start</pre>`,
      q: Q('In "waiting for HH", if you are in state "one H" and flip T, how many heads of progress do you have?', 0, 'int', 'A tail resets you to the start: 0.') },
    { t: 'One equation per state', h: `
<p>Let E₀ be the expected flips from the start, E₁ from "one H".</p>
<pre>E₀ = 1 + 1/2 E₁ + 1/2 E₀
E₁ = 1 + 1/2 × 0 + 1/2 E₀
→ E₁ = 1 + E₀/2,  E₀ = 2 + E₁  →  E₀ = 6</pre>
<p>That's the whole method: name the states, write "1 step + where you go next", solve.</p>`,
      q: Q('Expected flips until 3 heads in a row?', 14, 'int', 'The pattern is 2, 6, 14, 30: 2ⁿ⁺¹ − 2. For n = 3, 16 − 2 = 14.',
        { sim: () => { let r = 0, n = 0; while (r < 3) { n++; r = coin() ? r + 1 : 0; } return n; } }) },
    { t: 'Unfair games', h: `
<p>Gambler's ruin with a biased coin: you win each £1 bet with chance p. Let r = (1 − p)/p.</p>
<pre>P(reach N from k) = (1 − rᵏ) / (1 − rᴺ)</pre>
<p>Win 2/3 of the time: r = 1/2. From £1, aiming for £3: (1 − 1/2)/(1 − 1/8) = (1/2)/(7/8) = 4/7.</p>
<p>A small edge per bet becomes a big edge overall. That's why casinos win.</p>`,
      q: Q('You win each bet with chance 2/3. Start with £2, stop at £0 or £4. P(reach £4)?', F(4, 5), 'prob', 'r = 1/2. (1 − 1/4)/(1 − 1/16) = (3/4)/(15/16) = 4/5.',
        { sim: () => { let x = 2; while (x > 0 && x < 4) x += Math.random() < 2 / 3 ? 1 : -1; return +(x === 4); } }) },
    { t: 'Long-run behaviour', h: `
<p>Weather: if it's sunny, tomorrow is sunny with chance 0.8; if rainy, tomorrow is sunny with chance 0.4. In the long run, what fraction of days are sunny?</p>
<p>In the long run, the flow into "sunny" equals the flow out. If s is the sunny fraction:</p>
<pre>s × 0.2 (sunny → rainy) = (1 − s) × 0.4 (rainy → sunny)
0.2s = 0.4 − 0.4s  →  s = 2/3</pre>`,
      q: Q('Sunny stays sunny with chance 0.5; rainy turns sunny with chance 0.25. Long-run sunny fraction?', F(1, 3), 'prob', 's × 0.5 = (1 − s) × 0.25 → 0.75s = 0.25 → s = 1/3.') },
    { t: 'A walk with a wall', h: `
<p>A frog sits on step 0. Each second it moves up or down one step with equal chance, except at step 0, where it always goes up. Expected time to reach step N?</p>
<p>The answer is <b>N²</b>. (It takes 2k + 1 seconds on average to get from step k to k + 1, and 1 + 3 + 5 + … adds to N².)</p>
<p>Random walks spread like √time, the same square-root rule as in variance.</p>`,
      q: Q('Expected time for the frog to reach step 5?', 25, 'num', '5² = 25.',
        { sim: () => { let x = 0, t = 0; while (x < 5) { x += x === 0 || coin() ? 1 : -1; t++; } return t; } }) },
    { t: 'Two in a row', h: `
<p>Expected die rolls until two sixes in a row? With p = 1/6:</p>
<pre>E = (1 + p) / p² = (7/6) × 36 = 42</pre>
<p>Compare "two of the same face in a row": the first roll sets the face, then you wait 6 for a match. 1 + 6 = 7.</p>`,
      q: Q('Expected flips of a fair coin until two heads in a row (use the formula)?', 6, 'num', '(1 + 1/2)/(1/4) = 6. Same as before.') },
  ];

  // ================================================================ 14 Continuous probability
  L.cont = [
    { t: 'Picking a random point', h: `
<p>Pick a number uniformly at random between 0 and 1. Every exact value has probability 0, so we talk about <b>ranges</b>: the chance of landing in a range is its length.</p>
<pre>X uniform on [0,1]:   P(X < 0.3) = 0.3,   P(0.2 < X < 0.5) = 0.3</pre>
<p>On [0, L], divide by L: uniform on [0, 10], P(X < 4) = 0.4.</p>`,
      q: Q('X is uniform on [0, 20]. P(5 < X < 12)?', F(7, 20), 'prob', 'Length 7 out of 20.', { sim: () => { const x = 20 * uni(); return +(x > 5 && x < 12); } }) },
    { t: 'Mean and variance', h: `
<pre>uniform on [a, b]:   mean = (a + b)/2     variance = (b − a)²/12</pre>
<p>The 12 is worth memorising. Uniform on [0, 1] has variance 1/12, sd ≈ 0.29.</p>`,
      q: Q('Variance of a uniform number on [0, 6]?', 3, 'num', '6²/12 = 36/12 = 3.') },
    { t: 'Two random numbers: draw the square', h: `
<p>With two independent uniforms X and Y on [0,1], picture the unit square. Probabilities are <b>areas</b>.</p>
<pre>P(X + Y < 1)   = the triangle below the diagonal = 1/2
P(X + Y < 0.5) = a smaller triangle = 0.5²/2 = 1/8
P(X < Y)       = 1/2 by symmetry</pre>`,
      q: Q('X, Y uniform on [0,1]. P(X + Y < 0.6)?', 0.18, 'prob', 'Triangle with legs 0.6: 0.36/2 = 0.18.', { sim: () => +(uni() + uni() < 0.6) }) },
    { t: 'The meeting problem', h: `
<p>Two friends each arrive at a random time in the same hour and wait 15 minutes for the other. P(they meet)?</p>
<p>In the square, they meet when |X − Y| < 1/4. The two corners where they miss are triangles with legs 3/4:</p>
<pre>P(miss) = (3/4)² = 9/16,  P(meet) = 7/16</pre>`,
      q: Q('Same, but each waits 20 minutes. P(they meet)?', F(5, 9), 'prob', 'P(miss) = (2/3)² = 4/9. P(meet) = 5/9.', { sim: () => +(Math.abs(uni() - uni()) < 1 / 3) }) },
    { t: 'Max and min of uniforms', h: `
<p>n uniforms on [0,1] split the line into n + 1 gaps that are all the same size on average. So:</p>
<pre>E(min) = 1/(n + 1)      E(max) = n/(n + 1)</pre>
<p>Two uniforms: E(max) = 2/3. Three: 3/4. Ten: 10/11.</p>`,
      q: Q('Expected maximum of 4 independent uniforms on [0, 1]?', F(4, 5), 'num', '4/5.', { sim: () => Math.max(uni(), uni(), uni(), uni()) }) },
    { t: 'Breaking a stick', h: `
<p>Break a stick at two uniformly random points. P(the three pieces make a triangle)?</p>
<p>A triangle needs every piece shorter than half the stick. Drawing it in the square, the good region is a quarter of the area: <b>1/4</b>.</p>
<p>A classic. If asked, draw the square and shade.</p>`,
      q: Q('P(the three pieces can form a triangle)?', F(1, 4), 'prob', 'The famous answer: 1/4.',
        { sim: () => { const a = uni(), b = uni(), x = Math.min(a, b), y = Math.max(a, b); return +(x < 0.5 && y - x < 0.5 && 1 - y < 0.5); } }) },
  ];

  // ================================================================ 15 Interview classics
  L.classic = [
    { t: 'Stopping games', h: `
<p>You may roll a die up to n times and keep the last roll. When should you stop?</p>
<p>Work <b>backwards</b> from the last roll. With one roll left the game is worth 3.5. With two left, keep 4+ (worth 4.25). With three left, keep anything above 4.25: 5 or 6.</p>
<pre>value with 3 rolls = 2/6 × 5.5 + 4/6 × 4.25 = 14/3 ≈ 4.67</pre>`,
      q: Q('Up to 2 rolls, keep the last. Value of the game with the best strategy?', 4.25, 'num', 'Keep 4–6 (average 5), otherwise reroll for 3.5: (5 + 3.5)/2 = 4.25.',
        { sim: () => { const r = die(); return r >= 4 ? r : die(); } }) },
    { t: 'Rolling again on a six', h: `
<p>You're paid the face of a die, and on a six you roll again and add. Value E?</p>
<pre>E = 3.5 + 1/6 × E   →   5/6 E = 3.5   →   E = 4.2</pre>
<p>Same "first step" equation as Markov chains.</p>`,
      q: Q('Same game with a 4-sided die (faces 1–4), rolling again on a 4. Value?', F(10, 3), 'num', 'E = 2.5 + 1/4 E → 3/4 E = 2.5 → E = 10/3 ≈ 3.33.',
        { sim: () => { let s = 0; for (;;) { const r = die(4); s += r; if (r !== 4) return s; } } }) },
    { t: 'Cards until the first ace', h: `
<p>Deal from a shuffled deck. Expected position of the first ace? The 4 aces split the other 48 cards into 5 groups, each of size 48/5 on average. So the first ace comes after 9.6 cards: position <b>10.6</b>.</p>
<pre>N cards, k special: E(position of first special) = (N + 1)/(k + 1)</pre>`,
      q: Q('A 10-card deck has 2 red cards. Expected position of the first red?', F(11, 3), 'num', '(10 + 1)/(2 + 1) = 11/3 ≈ 3.67.') },
    { t: 'Conditional expectation', h: `
<p>E(X | something) is the average once you know it. Roll a die and learn it's at least 4: the average of 4, 5, 6 is 5.</p>
<p>Useful in stopping games: "if I keep, I get E(roll | roll ≥ threshold)".</p>`,
      q: Q('Two dice, and the total is at least 10. Expected total?', F(32, 3), 'num', 'Totals 10, 11, 12 with 3, 2, 1 ways: (30 + 22 + 12)/6 = 64/6 = 32/3 ≈ 10.67.') },
    { t: 'Covariance in practice', h: `
<p>Two positions: X with sd 3, Y with sd 4. Total risk depends on correlation ρ:</p>
<pre>Var(X + Y) = 9 + 16 + 2ρ × 3 × 4
ρ = 0:  25 (sd 5)     ρ = 1: 49 (sd 7)     ρ = −1: 1 (sd 1)</pre>
<p>Hedging means holding something negatively correlated, so the 2ρσσ term cuts your risk.</p>`,
      q: Q('sd(X) = 3, sd(Y) = 4, correlation −0.5. Var(X + Y)?', 13, 'num', '9 + 16 + 2 × (−0.5) × 3 × 4 = 25 − 12 = 13.') },
    { t: 'How to answer out loud', h: `
<p>In interviews you're judged on process:</p>
<ol>
<li>Restate the problem and ask about anything unclear.</li>
<li>Try a tiny case (2 cards, 1 die) to get a feel.</li>
<li>Name your method: complement, conditioning, linearity, symmetry, states.</li>
<li>Give an estimate first ("a bit over half"), then the exact answer.</li>
<li>Sanity check: is it between 0 and 1? Does it match the small case?</li>
</ol>
<p>That's the end of the path. From here, it's reps: Daily mix, 80 in 8 and Mock OAs.</p>`,
      q: MC('Expected number of rolls to see every face of a die. Which method fits best?', ['Split into stages and use linearity', 'Bayes\' rule', 'The normal distribution'], 0, 'Coupon collector: wait for each new face (6/6 + 6/5 + … + 6/1) and add the waits.') },
  ];


  // ================================================================ Optiver: Orderbooks (drill lesson, not a unit)
  L.ob = [
    { t: 'What a board is', h: `
<p>Each board shows a few <b>cards</b>. A card holds goods (one kind, or a bundle) and has two prices:</p>
<ul><li><b>Buy for</b>: what you pay to buy that card's goods.</li><li><b>Sell for</b>: what the card pays you if you sell it those goods.</li></ul>
<p>Buy for is always higher than Sell for <i>on the same card</i>, so you can't profit from one card alone. The profit comes from <b>two or more cards disagreeing</b>.</p>
<p><b>The rule:</b> you must end <b>flat</b>: every good you sell, you also bought. Then whatever cash is left over is your profit. That's arbitrage: risk-free money from prices that don't line up.</p>
<pre>Card A: 1🍎   Buy for 10   Sell for 8</pre>
<p>Buy from A: you pay 10 and get an apple. Sell to A: you hand over an apple and get 8.</p>`,
      q: Q('Card A: 1🍎 Buy for 10, Sell for 8. Card B: 1🍎 Buy for 15, Sell for 13. Buy one from A and sell it to B. Profit?', 3, 'int', 'Pay 10 at A, receive 13 at B: +3. You end with no apples, so you are flat.') },
    { t: 'Pattern 1: a straight cross', h: `
<p>Two cards hold <b>exactly the same goods</b>. If one card's <b>Sell for</b> is higher than another card's <b>Buy for</b>, the prices cross.</p>
<pre>Card A: 2🍋   Buy for 20   Sell for 18
Card C: 2🍋   Buy for 26   Sell for 23</pre>
<p>Buy A (pay 20), sell to C (get 23): <b>+3</b>.</p>
<p><b>How to spot it fast:</b> find two cards with identical contents, then compare the cheapest Buy for with the highest Sell for. If highest Sell for &gt; cheapest Buy for, that's your trade.</p>
<p>Check this first on every board. It takes two seconds.</p>`,
      q: Q('Card X: 1🍇 Buy 14 / Sell 12. Card Y: 1🍇 Buy 11 / Sell 9. Card Z: 1🍇 Buy 18 / Sell 16. What is the best profit from one grape?', 5, 'int', 'Cheapest Buy for is Y at 11. Highest Sell for is Z at 16. 16 − 11 = 5.') },
    { t: 'Pattern 2: bundle vs parts', h: `
<p>One card is a <b>bundle</b> (e.g. 2🍎 + 1🍐) and other cards sell the goods one at a time. Price the bundle using the single cards.</p>
<pre>Bundle:  2🍎 + 1🍐   Buy for 25   Sell for 22
1🍎      Buy for 11   Sell for 9
1🍐      Buy for 8    Sell for 7</pre>
<p><b>Way 1: buy the bundle, sell the parts.</b> Pay 25, sell 2 apples (2 × 9 = 18) and 1 pear (7): get 25. Profit 0. No good.</p>
<p><b>Way 2: buy the parts, sell the bundle.</b> Pay 2 × 11 + 8 = 30, sell the bundle for 22. Loses 8.</p>
<p>No arbitrage here: that's normal. Most cards are filler. When the bundle <i>is</i> mispriced, one of those two sums comes out positive.</p>
<p><b>Remember to multiply by the quantity</b> in the bundle. Forgetting the "2×" is the classic mistake.</p>`,
      q: Q('Bundle 3🍋 + 1🍇: Buy for 30. Singles: 🍋 Sell for 7, 🍇 Sell for 12. Buy the bundle and sell the parts. Profit?', 3, 'int', 'Parts sell for 3 × 7 + 12 = 33. Bundle costs 30. 33 − 30 = +3.') },
    { t: 'Pattern 2 the other way', h: `
<p>Sometimes the bundle card <b>pays a lot</b> to take a bundle off you. Then you buy the parts and sell them as a bundle.</p>
<pre>Bundle:  1🍎 + 2🍐   Buy for 40   Sell for 37
1🍎      Buy for 13
1🍐      Buy for 11</pre>
<p>Parts cost 13 + 2 × 11 = 35. The bundle card pays 37. <b>+2</b>.</p>
<p>So for any bundle, work out two numbers: what the parts <b>sell</b> for, and what the parts <b>cost</b>. Compare them with the bundle's Buy for and Sell for.</p>`,
      q: Q('Bundle 2🍎 + 2🍐 Sell for 50. Singles: 🍎 Buy for 12, 🍐 Buy for 11. Buy the parts and sell the bundle. Profit?', 4, 'int', 'Parts cost 2 × 12 + 2 × 11 = 46. Bundle pays 50. +4.') },
    { t: 'Pattern 3: different lot sizes', h: `
<p>The same good, sold in different sizes: a 2-apple card and a 3-apple card. Compare the price <b>per apple</b>.</p>
<pre>Card P: 2🍎   Buy for 20   (10 per apple)
Card Q: 3🍎   Sell for 33  (11 per apple)</pre>
<p>Buying from P and selling to Q makes 1 per apple, but you can't sell 2 apples to a 3-apple card. <b>Match the quantities</b> using the lowest common multiple: 6 apples.</p>
<p>Buy <b>3</b> of P (6 apples, pay 60). Sell <b>2</b> of Q (6 apples, get 66). <b>+6</b>.</p>
<p>In the drill you enter a quantity per card: +3 on P, −2 on Q.</p>`,
      q: Q('Card P: 2🍐 Buy for 14. Card Q: 5🍐 Sell for 40. Trade 10 pears each way. Profit?', 10, 'int', 'Buy 5 of P: 5 × 14 = 70. Sell 2 of Q: 2 × 40 = 80. 80 − 70 = +10 (7 vs 8 per pear, on 10 pears).') },
    { t: 'Your routine for every board', h: `
<ol><li><b>Same contents?</b> Look for two cards holding identical goods. Compare highest Sell for with lowest Buy for.</li>
<li><b>A bundle?</b> Price it from the singles both ways (parts' Sell for total vs bundle Buy for; parts' Buy for total vs bundle Sell for).</li>
<li><b>Same good, different sizes?</b> Price per unit, then trade in the lowest common multiple.</li>
<li>Check you're <b>flat</b> before submitting. A wrong submit costs 5 seconds.</li></ol>
<p><b>Speed:</b> 20 boards in 8 minutes is 24 seconds each. Any profitable trade scores; it doesn't have to be the biggest. If nothing jumps out in 30 seconds, skip.</p>
<p>Next: do the untimed <b>Practice</b> until you can name the pattern instantly, then a timed run.</p>`,
      q: MC('A board has a 2🍎+1🍋 card and single 🍎 and 🍋 cards, nothing else matching. Which pattern do you check?', ['Straight cross', 'Bundle vs parts', 'Different lot sizes'], 1, 'A bundle plus singles of its contents: price the bundle from the parts both ways.') },
  ];

  // ================================================================ Optiver: Intervals (drill lesson)
  L.iv = [
    { t: 'How Intervals is scored', h: `
<p>Each question has one true number. You give a <b>lower</b> and an <b>upper</b> bound.</p>
<ul><li>If the truth is inside your range: score = <b>lower ÷ upper</b>.</li><li>If it's outside: <b>0</b>.</li></ul>
<pre>Truth 42.   [40, 50] → 40/50 = 80%
            [30, 60] → 30/60 = 50%
            [43, 50] → missed → 0%</pre>
<p>So a tighter range scores more, but a miss scores nothing. The whole game is: <b>how sure am I?</b></p>`,
      q: Q('The truth is 100 and you answer [80, 125]. What do you score, in %?', 64, 'int', '80 ÷ 125 = 0.64, so 64%.') },
    { t: 'Width is about ratios, not gaps', h: `
<p>Because the score is lower ÷ upper, what matters is the <b>ratio</b>, not the gap. [90, 110] and [900, 1100] both score about 82%.</p>
<p>Useful rule: if you're about <b>±x%</b> unsure, the score is roughly <b>1 − 2x</b>.</p>
<pre>±5%  → about 90%
±10% → about 82%
±20% → about 67%
±50% → 33%</pre>
<p>A lower bound of 0 always scores 0, so never put 0.</p>`,
      q: MC('You think the answer is about 200 and you are fairly sure it is within 10%. Which range?', ['[100, 300]', '[180, 220]', '[199, 201]'], 1, '±10% around 200 is [180, 220], scoring about 82% when it hits. [199, 201] scores 99% but you would miss most of the time.') },
    { t: 'Type 1: questions you can calculate', h: `
<p>Some questions have an exact answer you can work out: dice, cards, coins. Work it out and go <b>tight</b>, about ±3%.</p>
<p>Formulas that come up again and again:</p>
<ul><li>At least one six in n rolls: <b>1 − (5/6)ⁿ</b>. (n = 4 → 51.8%)</li>
<li>Waiting for something with chance p: <b>1/p</b> tries on average.</li>
<li>Seeing every face of an n-sided die: <b>n × (1 + 1/2 + … + 1/n)</b>. (n = 6 → 14.7)</li>
<li>Two dice, 36 outcomes: count the ones you want.</li>
<li>Two heads in a row: 6 flips on average. 23 people: 50.7% share a birthday.</li></ul>`,
      q: Q('Two fair dice: what is the chance (in %, rounded to the nearest whole number) the total is at least 10?', 17, 'int', 'Totals 10, 11, 12: 3 + 2 + 1 = 6 outcomes of 36 = 16.7%, about 17%. In the drill you would answer something like [16, 17.5].') },
    { t: 'Type 2: estimate and count', h: `
<p>Some questions give you too much to count in 45 seconds: a grid of shapes, 36 dice, ten 3-digit numbers. <b>Sample, then scale.</b></p>
<ul><li><b>Grid of 100 shapes:</b> count 2 rows exactly, multiply by 5, then widen about ±15%.</li>
<li><b>Dice grid of 36:</b> start at 36 × 3.5 = <b>126</b>. Glance at a row: lots of sixes? Shift up.</li>
<li><b>Sum of ten numbers:</b> round each to the nearest 50 or 100 and add. ±5% usually covers it.</li>
<li><b>Share of heads:</b> count one row, turn it into a %.</li></ul>`,
      q: Q('In a 10 × 10 grid you count 7 circles in row 1 and 5 in row 2. What is your point estimate for the whole grid?', 60, 'int', '12 circles in 2 rows is 6 per row, × 10 rows = 60. Then answer about [51, 69].') },
    { t: 'Type 3: patterns', h: `
<p><b>Missing table value:</b> find the rule from the numbers given. Check the differences: if they're constant, it's a straight line (out = a × in + b). If the differences grow steadily, it has an in² in it.</p>
<pre>in:  1  2  3  4
out: 5  8 11 14   → +3 each time → out = 3 × in + 2</pre>
<p><b>Noisy trend:</b> take the average of the first few points and the last few, work out the rise per step, and extend it.</p>`,
      q: Q('in: 1, 2, 3, 4 → out: 5, 8, 11, 14. What is out when in = 12?', 38, 'int', 'out = 3 × in + 2, so 3 × 12 + 2 = 38.') },
    { t: 'Your routine', h: `
<ol><li>Read the question: <b>calculate</b>, <b>estimate</b> or <b>pattern</b>?</li>
<li>Get a point estimate in about 25 seconds.</li>
<li>Set the width: calculated → ±3%; estimated → ±10–15%; pattern → ±5%.</li>
<li>Type lower, then upper. Never 0.</li></ol>
<p>A solid score is <b>60–70%</b> on average. Missing two questions costs more than being a bit wide on all of them.</p>
<p>Next: untimed <b>Practice</b>, then a timed run (18 × 45 s).</p>`,
      q: MC('"Estimate the total of these ten numbers." Which type is it and how wide?', ['Calculate, ±3%', 'Estimate, about ±5–10%', 'Pattern, ±50%'], 1, 'You estimate by rounding, so give yourself roughly ±5–10%.') },
  ];

  // ================================================================ Optiver: Beat the Odds (drill lesson)
  L.bo = [
    { t: 'How it is scored, and when to skip', h: `
<p>Each question has five round-number options. You pick the one <b>closest</b> to the true answer. Right is +1, wrong is −1, skip is 0.</p>
<p>So what is a guess worth?</p>
<pre>Blind guess (1 in 5):    0.2 − 0.8 = −0.6
Down to two options:     0.5 − 0.5 =  0
70% sure:                0.7 − 0.3 = +0.4</pre>
<p><b>The rule:</b> answer when you're more than 50% sure. Otherwise skip. Skipping is free; a blind guess costs you.</p>
<p>And always press <b>Submit</b>: ticking an option and running out of time scores 0.</p>`,
      q: Q('You answer 10 questions, each with a 70% chance of being right, and skip the other 5. What is your expected score?', 4, 'int', 'Expect 7 right and 3 wrong: 7 − 3 = +4. Skips add nothing.') },
    { t: 'You only need the closest option', h: `
<p>The options are spaced out, so you rarely need the exact answer. Find the two options around your estimate, then their <b>midpoint</b>. Which side are you on?</p>
<pre>Options: 0.20   0.35   0.60
Midpoint of 0.20 and 0.35 = 0.275</pre>
<p>If the truth is above 0.275 (and below 0.475), it's 0.35. Knowing "about 0.3" is enough.</p>
<p><b>Read the options before you calculate.</b> They tell you how exact you need to be.</p>`,
      q: MC('You work out 11/36. The options are 0.10, 0.25, 0.40, 0.55 and 0.80. Which is closest?', ['0.25', '0.40', '0.55'], 0, '11/36 is just under 12/36 = 0.333, about 0.306. The midpoint of 0.25 and 0.40 is 0.325, so you are on the 0.25 side.') },
    { t: '"At least one": flip it', h: `
<p>When you see <b>at least one</b>, work out the chance of <b>none</b> and take it from 1.</p>
<pre>At least one six in 4 rolls
= 1 − (5/6)⁴ = 1 − 0.48 = 0.52</pre>
<p>Useful powers: (5/6)² ≈ 0.69, (5/6)³ ≈ 0.58, (5/6)⁴ ≈ 0.48, (5/6)⁶ ≈ 0.33. And ½³ = 0.125, ½⁵ ≈ 0.03.</p>
<p><b>The trap:</b> adding the chances. 4 rolls is not 4/6. Adding counts the double sixes twice.</p>`,
      q: Q('Three fair dice are rolled. Probability of at least one six?', F(91, 216), 'prob', 'None: (5/6)³ = 125/216 ≈ 0.58. So at least one is 91/216 ≈ 0.42.', { sim: () => (die() === 6 || die() === 6 || die() === 6) ? 1 : 0 }) },
    { t: 'Expected value: three shortcuts', h: `
<ul><li><b>Weigh it:</b> each payout × its chance, added up, minus the cost to play.</li>
<li><b>Waiting:</b> if something happens with chance p each try, it takes <b>1/p</b> tries on average. A six takes 6 rolls.</li>
<li><b>Choosing to go again:</b> work out what a fresh go is worth, and only go again if you're below it.</li></ul>
<pre>Roll a die, get £ the number. One reroll allowed.
A fresh roll is worth 3.5, so keep 4, 5, 6.
½ × 5 + ½ × 3.5 = 4.25</pre>`,
      q: Q('You pay £3 to roll a die. A six pays £12, a five pays £6, anything else pays nothing. What is your average profit per game, in £?', 0, 'int', '12/6 + 6/6 = 2 + 1 = 3 coming back on average. 3 − 3 = 0: a fair game.', { sim: () => { const d = die(); return (d === 6 ? 12 : d === 5 ? 6 : 0) - 3; } }) },
    { t: '"Given that": imagine 1,000 people', h: `
<p>For a test, a faulty machine or a mystery coin, don't reach for a formula. Picture a crowd and count.</p>
<pre>1% are ill. The test catches 90%. False alarms: 9%.
Of 1,000 people:
 10 ill   → 9 positive
 990 well → about 89 positive
Ill, given positive: 9 ÷ 98 ≈ 0.09</pre>
<p>When something is rare, most of the positives are false alarms. If your gut says 0.90, that's the trap.</p>`,
      q: Q('10% of machines are faulty. The alarm goes off for 90% of faulty ones and 10% of good ones. The alarm goes off. Probability the machine is faulty?', F(1, 2), 'prob', 'Of 100 machines: 10 faulty → 9 alarms. 90 good → 9 alarms. So 9 out of 18 = 1/2.', { sim: () => { const f = uni() < 0.1, a = uni() < (f ? 0.9 : 0.1); return a ? (f ? 1 : 0) : null; } }) },
    { t: 'Races: ignore the rounds where nothing happens', h: `
<p><b>"A before B":</b> only the rolls that decide it matter.</p>
<pre>Two dice: a total of 7 before a total of 4?
7 has 6 ways, 4 has 3 ways → 6 ÷ (6 + 3) = 2/3</pre>
<p><b>Taking turns:</b> going first is an edge. If each go wins with chance p, the first player wins with chance <b>1 ÷ (2 − p)</b>.</p>
<pre>Coin, first head wins: 1 ÷ 1.5 = 2/3</pre>
<p>Sanity check: the first player is always above 0.5, and only just above it when p is small.</p>`,
      q: Q('You and a friend take turns rolling a die. The first six wins and you go first. Probability you win?', F(6, 11), 'prob', 'p = 1/6, so 1 ÷ (2 − 1/6) = 1 ÷ (11/6) = 6/11 ≈ 0.55.', { sim: () => { let me = true; while (die() !== 6) me = !me; return me ? 1 : 0; } }) },
    { t: 'Your 90 seconds', h: `
<ol><li><b>0–15 s:</b> read it, look at the options, name the type: at least one, expected value, given that, or a race.</li>
<li><b>15–60 s:</b> do a rough sum. Round as you go.</li>
<li><b>At 60 s:</b> do you have a side of a midpoint? If yes, submit. If not, skip.</li></ol>
<p><b>Quick sanity checks:</b> is it above or below a half? Does it beat the single-try chance? Is the average between the smallest and largest payout?</p>
<p>You can't go back, so let each question go once it's done.</p>`,
      q: MC('65 seconds have gone. You have ruled out two options and have no idea between the other three. What do you do?', ['Guess one of the three', 'Skip', 'Keep working until the clock runs out'], 1, 'A one-in-three guess is worth 1/3 − 2/3 = −1/3. Skipping is worth 0.') },
  ];

  // ================================================================ Optiver: NumberLogic (drill lesson)
  L.nl = [
    { t: 'The clock and the scoring', h: `
<p>26 sequences on <b>one 25-minute clock</b>. Right is +1, wrong is −1, skip is 0. You can go back.</p>
<p>That's about 58 seconds each, but they aren't equally hard. So go round <b>twice</b>:</p>
<ol><li><b>First pass:</b> take everything you can see within 45 seconds. Skip the rest.</li>
<li><b>Second pass:</b> use the time left on the skips.</li></ol>
<p>With five options, a blind guess loses 0.6 of a mark on average. Leave it blank.</p>`,
      q: Q('You get 18 right, 4 wrong and skip 4. What is your net score?', 14, 'int', '18 − 4 = 14. The skips cost nothing.') },
    { t: 'First move: write the differences', h: `
<p>Always start by writing the gap between each pair of terms.</p>
<pre>3   5   9   15   23
  +2  +4  +6   +8
next gap +10 → 33</pre>
<ul><li><b>Gaps all the same:</b> add that number.</li>
<li><b>Gaps grow by a fixed amount:</b> carry on the gaps.</li>
<li><b>Gaps multiply:</b> next page.</li></ul>`,
      q: Q('4, 7, 12, 19, 28, ?', 39, 'int', 'Gaps are 3, 5, 7, 9, so the next gap is 11. 28 + 11 = 39.') },
    { t: 'Gaps that multiply: "times, then add"', h: `
<p>If each gap is the last gap <b>times the same number</b>, the rule is "multiply by that number, then add something".</p>
<pre>3   7   15   31
  +4  +8  +16
gaps double, so × 2
3 × 2 = 6, and you need 7 → then + 1
31 × 2 + 1 = 63</pre>
<p><b>Shortcut:</b> you don't even need the "+ 1". The next gap is 32, and 31 + 32 = 63.</p>
<p>If the terms themselves multiply by the same number (5, 15, 45), there's nothing to add.</p>`,
      q: Q('4, 14, 44, 134, ?', 404, 'int', 'Gaps are 10, 30, 90, so the next is 270. 134 + 270 = 404. (The rule is × 3, then + 2.)') },
    { t: 'Zigzags: two sequences in one', h: `
<p>If the numbers go up and down, or the gaps make no sense, read <b>every other term</b>.</p>
<pre>3   10   5   14   7   18   ?
3 · 5 · 7 · ?      → + 2 → 9
10 · 14 · 18       → + 4</pre>
<p>Check <b>whose turn it is</b>. Here the next term belongs to the first sequence, so it's 9, not 22. The other sequence's answer is a trap to watch for.</p>`,
      q: Q('2, 20, 6, 17, 10, 14, ?', 14, 'int', 'Odd places: 2, 6, 10, next 14 (+4). Even places: 20, 17, 14 (−3). The next term is an odd place, so 14.') },
    { t: 'Built from the terms before', h: `
<p>If the gaps look like the sequence itself, each term is made from the two before it.</p>
<pre>2   5   7   12   19   → 12 + 19 = 31
(each term = the two before it added)</pre>
<p>If it grows faster, by a bit over × 2 each time, try <b>double the last, plus the one before</b>:</p>
<pre>1   2   5   12   29   → 2 × 29 + 12 = 70</pre>
<p>Test the rule on <b>two</b> terms before you trust it.</p>`,
      q: Q('3, 4, 11, 26, 63, ?', 152, 'int', '2 × 4 + 3 = 11, 2 × 11 + 4 = 26, 2 × 26 + 11 = 63. So 2 × 63 + 26 = 152.') },
    { t: 'Near squares, near cubes, and digits', h: `
<p><b>Squares and cubes:</b> compare with the lists you know.</p>
<pre>1 4 9 16 25 36 49 64 81 100
1 8 27 64 125 216 343 512
6 11 18 27 38   → squares + 2 → 49 + 2 = 51</pre>
<p><b>Digit sums:</b> the gaps are small and jump about with no pattern. Try adding the number's own digits.</p>
<pre>23   28   38   49   → 23 + (2+3) = 28
                      38 + (3+8) = 49
                      49 + (4+9) = 62</pre>
<p>Sometimes a fixed extra is added on top as well.</p>`,
      q: Q('7, 26, 63, 124, ?', 215, 'int', 'One less than the cubes 8, 27, 64, 125. Next is 216 − 1 = 215.') },
    { t: 'Your routine', h: `
<ol><li><b>Zigzag?</b> Read every other term.</li>
<li><b>Write the gaps.</b> Same, growing steadily, or multiplying?</li>
<li><b>Near squares or cubes?</b></li>
<li><b>The two terms before?</b> Add them, or double the last and add.</li>
<li><b>Small, jumpy gaps?</b> Add the digits.</li></ol>
<p>Nothing after 45 seconds? Skip and come back.</p>
<p>The wrong options sit close to the right one, so do the last sum <b>carefully</b>: an answer that's off by one still costs a mark.</p>`,
      q: MC('The gaps in a sequence are 5, 10, 20, 40. What kind of rule is it?', ['Add a fixed number', 'Multiply by 2, perhaps then add', 'Two sequences in one', 'Digit sums'], 1, 'The gaps double, so each term is 2 × the last, possibly plus a fixed number.') },
  ];

  // ================================================================ Optiver: Likelihood list (drill lesson)
  L.lik = [
    { t: 'You are ranking, not calculating', h: `
<p>Three outcomes. Put them in order from most to least likely. You score a point only for the <b>exact order</b>, and (as candidates report it) there's nothing off for a wrong one.</p>
<p>So <b>always put an order in</b>, even a guess. And don't work out exact chances: you only need to know which is bigger.</p>
<p>Start with the easy end. One outcome is often nearly certain or nearly impossible. Place it, and only one comparison is left.</p>`,
      q: Q('Three outcomes and you guess the order blind. Probability you get it exactly right?', F(1, 6), 'prob', '3 × 2 × 1 = 6 possible orders, and one is right. If you can place one outcome for certain, it goes up to 1/2.') },
    { t: 'Words that make things likely or unlikely', h: `
<ul><li><b>"At least one"</b> over many tries: usually very likely. One six in 20 rolls is about 97%.</li>
<li><b>"Exactly k"</b>: smaller than it feels. Even exactly 5 heads in 10 flips is only about 25%.</li>
<li><b>"All" or "none"</b> over many tries: tiny.</li>
<li><b>"A and B"</b> can never beat A alone. <b>"A or B"</b> is never less than A alone.</li></ul>`,
      q: MC('A fair coin is flipped 10 times. Which is the most likely?', ['Exactly 5 heads', 'At least 1 head', 'All 10 the same'], 1, 'At least 1 head is about 99.9%. Exactly 5 is about 25%. All the same is about 0.2%.') },
    { t: '"Exactly k": find the middle', h: `
<p>For "exactly k" questions, work out the <b>expected number</b>: tries × chance. The closer k is to it, the likelier it is.</p>
<pre>20 rolls, counting sixes: 20 ÷ 6 ≈ 3.3 expected
Exactly 2 → 1.3 away → about 20%
Exactly 5 → 1.7 away → about 13%</pre>
<p>When two are almost the same distance away, the chances are close too. Pick one and move on.</p>`,
      q: MC('A fair coin is flipped 12 times. Order these from most to least likely: exactly 4, exactly 6, exactly 9 heads.', ['6, 4, 9', '4, 6, 9', '6, 9, 4'], 0, 'Expect 6. Then 4 is 2 away and 9 is 3 away. (About 23%, 12% and 5%.)') },
    { t: 'Cards: count out of 52', h: `
<p>For one card, don't use fractions. Just <b>count the cards</b>.</p>
<pre>Red: 26     A suit: 13     Picture card (J Q K): 12
An ace: 4   Red picture card: 6   Ace of spades: 1</pre>
<p><b>"Or":</b> add the two, then take off the cards you counted twice.<br>King or heart: 4 + 13 − 1 (the king of hearts) = 16.</p>
<p><b>"And":</b> only the cards that are both.</p>`,
      q: Q('How many of the 52 cards are a picture card (J, Q, K) or a spade?', 22, 'int', '12 + 13 − 3 (the J, Q and K of spades) = 22.') },
    { t: 'Tests: before, positive, negative', h: `
<p>A common set: does someone have the condition <b>before testing</b>, <b>given a positive</b>, or <b>given a negative</b>?</p>
<p>If the test is any good (it picks up ill people more often than it wrongly flags healthy ones), the order never changes:</p>
<pre>given a positive
  &gt; before testing
  &gt; given a negative</pre>
<p>A positive pushes the chance up and a negative pushes it down. No arithmetic needed.</p>
<p><b>Check the wording:</b> "ill, given positive" is not the same as "positive, given ill".</p>`,
      q: MC('5% have a condition. The test catches 80% of cases and has a 10% false-positive rate. Which is the least likely?', ['Has it, given a positive', 'Has it, before testing', 'Has it, given a negative'], 2, 'A negative pushes it below the starting 5% (to about 1%). A positive pushes it up (to about 30%).') },
    { t: 'Tables and plots', h: `
<p><b>League tables</b> (3 points for a win, 1 each for a draw): turn each match result into final points, then see who is top.</p>
<pre>A 67, B 67, C 69 points.
Last match: A v B.
A wins 50% → A on 70, champion
Draw   30% → C on 69, champion
B wins 20% → B on 70, champion</pre>
<p>C isn't even playing and is still second likeliest.</p>
<p><b>Plots:</b> count the dots in each region. More dots, more likely.</p>`,
      q: MC('Same table, but now A wins 25%, a draw is 35% and B wins 40%. What is the order for champion?', ['B, C, A', 'B, A, C', 'C, B, A'], 0, 'B 40%, C wins on a draw 35%, A 25%.') },
    { t: 'Your routine', h: `
<ol><li><b>Place the extreme:</b> nearly certain at the top, or nearly impossible at the bottom.</li>
<li><b>Compare the other two:</b> count the cards, find the expected number, or use positive &gt; before &gt; negative.</li>
<li><b>Check the direction.</b> Most likely goes first.</li>
<li><b>Submit all three</b> before 90 seconds, even if you're guessing.</li></ol>
<p>Most of these take 20–30 seconds. Use the spare time to re-read the wording, because "at least", "exactly" and "given" are where marks go.</p>`,
      q: MC('80 seconds have gone. You are sure which is most likely but not about the other two. What do you do?', ['Skip it', 'Submit, guessing the last two', 'Keep calculating'], 1, 'There is no penalty, and the guess is right half the time.') },
  ];

  g.LESSONS = L;
})(typeof window !== 'undefined' ? window : globalThis);
