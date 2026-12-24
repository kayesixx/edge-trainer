'use strict';
(function (g) {
  const numeric = (text, answer, compute, solution, tolerance = 1e-6) => ({ text, answer, compute, solution, tolerance });
  const choice = (text, choices, answer, solution) => ({ text, choices, answer, solution });
  const SECTIONS = [
    { id: 'conditional', name: 'Conditional probability', questions: [
      numeric('Three fair coins are tossed. Given that at least two land heads, what is the probability all three do?', 1 / 4, () => { let n = 0, k = 0; for (let x = 0; x < 8; x++) { const h = (x & 1) + (x >> 1 & 1) + (x >> 2 & 1); if (h >= 2) { n++; k += h === 3; } } return k / n; }, 'Of the 8 outcomes, 4 have at least two heads (HHT, HTH, THH, HHH). One of those is HHH.'),
      numeric('A bag has 3 red and 2 blue counters. Two are drawn without replacement. Given that at least one is red, what is the probability both are red?', 1 / 3, () => (3 / 10) / (1 - 1 / 10), 'There are 3 red-red pairs among 10 pairs. Nine pairs contain at least one red, so the conditional probability is 3/9.'),
      numeric('A condition affects 2% of people. A test is positive for 90% of affected people and for 10% of unaffected people. Given a positive test, what is the probability the person is affected?', 9 / 58, () => (0.02 * 0.9) / (0.02 * 0.9 + 0.98 * 0.1), 'True positives have probability 0.018; false positives have probability 0.098. The required fraction is 0.018/(0.018+0.098).'),
      numeric('Two fair dice are rolled. Given that their sum is even, what is the probability their sum is 8?', 5 / 18, () => 5 / 18, 'There are 18 even-sum outcomes (both dice odd or both even), and 5 outcomes sum to 8.'),
      numeric('Two fair dice are rolled and the higher number is 5. What is the probability the total is at least 8?', 5 / 9, () => { let n = 0, k = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (Math.max(a, b) === 5) { n++; k += a + b >= 8; } return k / n; }, 'Nine rolls have a highest number of 5. The other die must be 3, 4 or 5: that is (5,3), (3,5), (5,4), (4,5) and (5,5), so 5 of the 9.'),
      numeric('Three boxes contain GG, GS and SS coins (G=gold, S=silver). A box is chosen uniformly and one coin is drawn uniformly. Given it is gold, what is the probability the other coin in that box is also gold?', 2 / 3, () => 2 / 3, 'A gold draw can be either coin from GG or the gold coin from GS: three equally likely gold draws, two from GG.'),
      numeric('Factory A makes 70% of items and has a 2% defect rate. Factory B makes the rest and has a 5% defect rate. Given an item is defective, what is the probability it came from A?', 14 / 29, () => (0.7 * 0.02) / (0.7 * 0.02 + 0.3 * 0.05), 'Defective-from-A probability is 0.014; defective-from-B is 0.015. So the fraction from A is 0.014/0.029.'),
      numeric('A group has 5 X cards and 3 Y cards. Two are chosen uniformly. Given at least one is X, what is the probability both are X?', 0.4, () => (10 / 28) / (25 / 28), 'There are 10 XX pairs. Of all 28 pairs, 3 are YY, leaving 25 with at least one X. Thus 10/25.')
    ] },
    { id: 'expected-value', name: 'Expected value', questions: [
      numeric('You roll a fair die and are paid that many pounds. You may reroll once, but then you must keep the second roll. With best play, what is the expected payout in pounds?', 4.25, () => { let s = 0; for (let a = 1; a <= 6; a++) s += Math.max(a, 3.5); return s / 6; }, 'A reroll is worth £3.50, so keep a 4, 5 or 6. Value = 1/2×3.50 + 1/2×5 = £4.25.'),
      numeric('A game pays £4 with probability 0.3 and loses £1.50 otherwise. What is its expected profit?', 0.15, () => 0.3 * 4 + 0.7 * -1.5, '0.3×4+0.7×(−1.50)=£0.15.'),
      numeric('A project returns £20 with probability 0.2, £4 with probability 0.5, and loses £10 otherwise. Find its expected return.', 3, () => 0.2 * 20 + 0.5 * 4 + 0.3 * -10, 'Weight each outcome by its probability: 4+2−3=£3.'),
      numeric('A gamble wins £12 with probability 1/4 and loses £2 otherwise. Find the expected profit.', 1.5, () => 0.25 * 12 + 0.75 * -2, 'The expectation is 3−1.5=£1.50.'),
      numeric('A fair die is rolled 3 times. What is the expected number of different numbers seen?', 91 / 36, () => { let s = 0; for (let c = 1; c <= 6; c++) for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) s += new Set([a, b, c]).size; return s / 216; }, 'Each number appears at least once with probability 1−(5/6)³ = 91/216. Add this up over the six numbers: 6×91/216 = 91/36.'),
      numeric('Each of 20 independent orders is accepted with probability 0.35. How many acceptances are expected?', 7, () => 20 * 0.35, 'By linearity of expectation, 20×0.35=7.'),
      numeric('A card pays £8 on a heart and costs £1 to play. What is the expected net profit from one draw from a 52-card deck?', 1, () => (13 / 52) * (8 - 1) + (39 / 52) * -1, 'A heart gives net £7 and any other card gives −£1: (1/4)×7+(3/4)×(−1)=£1.'),
      numeric('A delivery is on time with probability 0.9. On time earns £3; late costs £12. Find expected profit.', 1.5, () => 0.9 * 3 + 0.1 * -12, '0.9×£3−0.1×£12=£1.50.')
    ] },
    { id: 'dice-coins', name: 'Dice and coins', questions: [
      numeric('Two players each toss 3 fair coins. What is the probability they get the same number of heads?', 5 / 16, () => { const h = x => (x & 1) + (x >> 1 & 1) + (x >> 2 & 1); let k = 0; for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) k += h(a) === h(b); return k / 64; }, 'P(0,1,2,3 heads) = 1/8, 3/8, 3/8, 1/8. Square and add: (1+9+9+1)/64 = 20/64.'),
      numeric('Three fair coins are tossed. What is the probability of exactly two heads?', 3 / 8, () => 3 / 8, 'There are C(3,2)=3 favourable strings among 2³=8 equally likely strings.'),
      numeric('Two fair dice are rolled. What is the probability their maximum is exactly 4?', 7 / 36, () => (4 ** 2 - 3 ** 2) / 36, 'Both dice must be at most 4, but not both at most 3: (16−9)/36.'),
      numeric('A fair coin is tossed 5 times. What is the probability of at least one head?', 31 / 32, () => 1 - (1 / 2) ** 5, 'Use the complement: one minus the probability of five tails.'),
      numeric('A fair coin is tossed until both a head and a tail have appeared. What is the expected number of tosses?', 3, () => { let s = 0; for (let n = 2; n < 80; n++) s += n * 2 * 0.5 ** n; return s; }, 'The first toss shows one side. After that you wait for the other side, which takes 2 tosses on average: 1+2.'),
      numeric('Two dice are rolled. Given the first die is 2, what is the probability the total is at least 8?', 1 / 6, () => 1 / 6, 'The second die would need to be at least 6, so only one of its six faces works.'),
      numeric('Four fair coins are tossed. What is the probability of an odd number of heads?', 0.5, () => (1 - (1 - 2 * 0.5) ** 4) / 2, 'For fair independent coins, even- and odd-head outcomes pair equally; the probability is 1/2.'),
      numeric('A fair die is rolled 4 times. What is the probability every roll is different?', 5 / 18, () => (6 * 5 * 4 * 3) / 6 ** 4, 'There are 6×5×4×3 ordered distinct sequences out of 6⁴ total.')
    ] },
    { id: 'cards-combinatorics', name: 'Cards and combinatorics', questions: [
      numeric('How many 2-card hands can be chosen from a standard 52-card deck?', 1326, () => (52 * 51) / 2, 'The order does not matter: C(52,2)=52×51/2.'),
      numeric('How many 5-card hands contain exactly one ace?', 778320, () => 4 * (48 * 47 * 46 * 45 / 24), 'Choose one of 4 aces and 4 of the 48 non-aces: 4×C(48,4).'),
      numeric('How many distinct arrangements are there of the letters in LEVEL?', 30, () => (5 * 4 * 3 * 2 * 1) / (2 * 2), 'There are 5! orders, divided by 2! for the two E’s and 2! for the two L’s.'),
      numeric('A committee of 3 is selected from 8 people. How many committees include a particular person?', 21, () => (7 * 6) / 2, 'Fix that person, then choose 2 of the other 7: C(7,2)=21.'),
      numeric('Five people sit in a row of five seats. Two of them refuse to sit next to each other. How many seatings are possible?', 72, () => { let k = 0; const go = xs => { if (xs.length === 5) { k += Math.abs(xs.indexOf(0) - xs.indexOf(1)) !== 1; return; } for (let i = 0; i < 5; i++) if (!xs.includes(i)) go(xs.concat(i)); }; go([]); return k; }, 'All seatings: 5! = 120. Glue the pair together: 4!×2 = 48. So 120−48 = 72.'),
      numeric('A 3-character code uses distinct digits from 0–9; the first digit cannot be 0. How many codes are possible?', 648, () => 9 * 9 * 8, 'There are 9 choices for the first digit, then 9 and 8 choices for the remaining positions.'),
      numeric('How many diagonals does a convex 9-sided polygon have?', 27, () => (9 * (9 - 3)) / 2, 'Each vertex joins to 6 non-neighbouring vertices; divide 9×6 by 2 to avoid counting each diagonal twice.'),
      numeric('You walk 5 blocks east and 3 blocks north without backtracking, and must pass the junction 2 east and 1 north of the start. How many routes are there?', 30, () => { const w = (e, n) => (e && n ? w(e - 1, n) + w(e, n - 1) : 1); return w(2, 1) * w(3, 2); }, 'To the junction: C(3,1) = 3 routes. From there, 3 east and 2 north: C(5,2) = 10. Multiply.')
    ] },
    { id: 'sequences', name: 'Number sequences', questions: [
      numeric('What comes next: 3, 4, 7, 11, 18, 29, ...?', 47, () => 18 + 29, 'Each term is the sum of the previous two: 18+29.'),
      numeric('What comes next: 1, 2, 6, 15, 31, ...?', 56, () => 1 + 1 + 4 + 9 + 16 + 25, 'The differences are 1, 4, 9, 16: the squares. Next add 25.'),
      numeric('What comes next: 1, 4, 9, 16, ...?', 25, () => 5 ** 2, 'These are consecutive squares; the next is 5².'),
      numeric('What comes next: 2, 5, 10, 17, 26, ...?', 37, () => 26 + 11, 'The differences are 3, 5, 7, 9, so the next difference is 11.'),
      numeric('What comes next: 2, 3, 5, 8, 13, ...?', 21, () => 8 + 13, 'Each term is the sum of the previous two.'),
      numeric('What comes next: 64, 32, 16, 8, ...?', 4, () => 8 / 2, 'Each term is half the previous one.'),
      numeric('What comes next: 1, 2, 6, 24, 120, ...?', 720, () => 120 * 6, 'The terms are factorials: 1!, 2!, 3!, 4!, 5!, then 6!.'),
      numeric('What comes next: 10, 13, 19, 28, 40, ...?', 55, () => 40 + 15, 'The differences are 3, 6, 9, 12; next add 15.')
    ] },
    { id: 'logic', name: 'Logic puzzles', questions: [
      choice('A says “B is a liar.” B says “A and I are different types.” Each person is either always truthful or always lying. Who is truthful?', ['A only', 'B only', 'Both', 'Neither'], 'B only', 'If A were truthful, B would be a liar, making B’s statement false; but then A and B are different, so B’s statement would be true. Contradiction. Thus A lies and B tells the truth.'),
      choice('Dana, Eli, Fay and Gus run a race with no ties. Dana beat Eli. Fay finished immediately after Gus. Eli was not last. Who was last?', ['Dana', 'Eli', 'Fay', 'Gus'], 'Fay', 'Treat Gus-Fay as one block. Dana is ahead of Eli, and Eli is not last, so the block comes at the end: Dana, Eli, Gus, Fay.'),
      choice('Exactly one of three drawers contains a key. Labels say: A: “The key is here.” B: “The key is not here.” C: “The key is in A.” Exactly one label is true. Where is the key?', ['Drawer A', 'Drawer B', 'Drawer C', 'Cannot determine'], 'Drawer C', 'If the key is in C, only B’s statement (“the key is not here”) is true. In A, both A and C are true; in B, all three are false.'),
      choice('Four people W, X, Y, Z stand in a line. W is before X, Y is after X, and Z is before W. Which person must be first?', ['W', 'X', 'Y', 'Z'], 'Z', 'The constraints give Z before W before X before Y, so Z must be first.'),
      choice('One of two boxes has a coin. Box 1 says “The coin is in box 2.” Box 2 says “The coin is in box 1.” Exactly one statement is true. Which box has the coin?', ['Box 1', 'Box 2', 'Neither', 'Cannot tell'], 'Cannot tell', 'If the coin is in box 1, only box 2’s statement is true. If it is in box 2, only box 1’s statement is true. Both placements satisfy the condition, so it cannot be determined.'),
      choice('A meeting is on one of Mon, Tue, Wed. Lee: “It is not Monday.” Pat: “It is Tuesday.” Exactly one statement is true. When is it?', ['Monday', 'Tuesday', 'Wednesday', 'No solution'], 'Wednesday', 'On Monday both statements are false; on Tuesday both are true. On Wednesday Lee is true and Pat is false, so exactly one statement is true.'),
      choice('Each person always lies or always tells the truth. A says “B and C are both truthful.” B says “A is a liar.” C says “B is a liar.” Who is truthful?', ['A only', 'B only', 'C only', 'B and C'], 'B only', 'If A were truthful, B would be truthful too, but B calls A a liar: contradiction. So A lies, which makes B truthful, and then C is lying.'),
      choice('A code is a positive two-digit number. Its digits sum to 9, and the tens digit is twice the units digit. What is the code?', ['63', '36', '72', '81'], '63', 'Let the units digit be u. Then 2u+u=9, so u=3 and the tens digit is 6.')
    ] },
    { id: 'arithmetic', name: 'Quick arithmetic and estimation', questions: [
      numeric('What is 17% of 240?', 40.8, () => 0.17 * 240, '10% is 24 and 7% is 16.8; together they are 40.8.'),
      numeric('Compute 48×25.', 1200, () => 48 * 25, '25 is 100/4, so 48×25=1200.'),
      numeric('A value rises from 80 to 100. What is the percentage increase?', 25, () => ((100 - 80) / 80) * 100, 'The increase is 20; 20/80=25%.'),
      numeric('Compute 199×51.', 10149, () => 199 * 51, '200×51−51=10,149.'),
      numeric('Compute 1/2 + 1/6 + 1/12 + 1/20 exactly.', 4 / 5, () => 1 / 2 + 1 / 6 + 1 / 12 + 1 / 20, 'Each term splits: 1/2 = 1−1/2, 1/6 = 1/2−1/3, 1/12 = 1/3−1/4, 1/20 = 1/4−1/5. Everything cancels except 1−1/5.'),
      numeric('A price of £64 is reduced by 12.5%. What is the new price?', 56, () => 64 * (1 - 0.125), '12.5% is one eighth; £64−£8=£56.'),
      numeric('Compute 1.2×0.35.', 0.42, () => 1.2 * 0.35, '12×35=420, then place three decimal places: 0.420.'),
      numeric('What is 35% of 80 plus 80% of 35?', 56, () => 0.35 * 80 + 0.8 * 35, 'The two are equal, because 35×80 = 80×35. Each is 28.')
    ] },
    { id: 'word-problems', name: 'Rates, ratios and percentages', questions: [
      numeric('A share rises 25% and then falls 25%. By what percentage is it now below its starting price?', 6.25, () => 100 * (1 - 1.25 * 0.75), '1.25×0.75 = 0.9375, which is 6.25% below the start.'),
      numeric('Two trains start 300 km apart and head towards each other at 70 km/h and 80 km/h. How many kilometres apart are they 30 minutes before they meet?', 75, () => { const t = 300 / (70 + 80) - 0.5; return 300 - 70 * t - 80 * t; }, 'They close at 150 km/h, so in the last half hour they cover 75 km between them. The 300 km is not needed.'),
      numeric('A £80 item is discounted by 15%, then the reduced price gets a 10% tax. What is the final price?', 74.8, () => 80 * 0.85 * 1.1, 'After discount it costs £68; adding 10% gives £74.80.'),
      numeric('A tap fills 18 litres in 6 minutes. At the same rate, how many litres in 25 minutes?', 75, () => (18 / 6) * 25, 'The rate is 3 litres per minute; 3×25=75.'),
      numeric('A team of 6 people finishes a job in 10 days. At the same productivity, how many days would 15 people take?', 4, () => (6 * 10) / 15, 'The job is 60 person-days; 60/15=4 days.'),
      numeric('A 40-litre mixture is 30% juice. How many litres of water must be added to make it 20% juice?', 20, () => (40 * 0.3) / 0.2 - 40, 'There are 12 L of juice. For 20% concentration total volume must be 60 L, so add 20 L water.'),
      numeric('A town grows from 24,000 to 27,600 residents. What is the percentage growth?', 15, () => ((27600 - 24000) / 24000) * 100, 'The increase is 3,600; 3,600/24,000=15%.'),
      numeric('Two pumps fill a tank in 6 hours and 3 hours respectively. How many hours do they take working together?', 2, () => 1 / (1 / 6 + 1 / 3), 'Their combined rate is 1/6+1/3=1/2 tank per hour, so the time is 2 hours.')
    ] },
    { id: 'betting', name: 'Betting and fair prices', questions: [
      numeric('A bookmaker offers decimal odds of 3.0 (a £10 stake returns £30 in total if you win). You think the event has a 40% chance. What is your expected profit in pounds on a £10 bet?', 2, () => 0.4 * (30 - 10) + 0.6 * -10, '0.4×£20 profit − 0.6×£10 lost = £2.'),
      numeric('A bet wins £18 net with probability 0.25 and loses £6 otherwise. What is its expected profit?', 0, () => 0.25 * 18 + 0.75 * -6, '0.25×18−0.75×6=0; this is a fair bet.'),
      numeric('A biased coin lands heads with probability 2/3. You can bet on heads at even money, again and again. What fraction of your money does the Kelly criterion say to stake each time?', 1 / 3, () => { let best = 0, top = -1; for (let i = 0; i < 3000; i++) { const f = i / 3000, g = 2 / 3 * Math.log(1 + f) + 1 / 3 * Math.log(1 - f); if (g > top) { top = g; best = f; } } return best; }, 'At even money the Kelly fraction is p−(1−p) = 2/3−1/3 = 1/3.'),
      numeric('A game costs £3 to play and pays £20 on a win. What win probability makes the game fair?', 0.15, () => 3 / 20, 'The expected payout must equal £3: p×£20=£3, so p=0.15.'),
      numeric('A £5 stake returns the stake plus a £15 profit on a win, and loses the stake otherwise. What win probability gives zero expected profit?', 0.25, () => 5 / (15 + 5), 'A win nets +£15 and a loss −£5. Solve 15p−5(1−p)=0, giving p=1/4.'),
      numeric('A contract pays £12 if a fair die shows 5 or 6, otherwise £0. What is a fair price?', 4, () => (2 / 6) * 12, 'The win probability is 2/6; expected payout is 12×2/6=£4.'),
      numeric('You receive £30 with probability 0.1, or pay £2 with probability 0.9. What is the expected value of this offer?', 1.2, () => 0.1 * 30 + 0.9 * -2, '0.1×£30−0.9×£2=£1.20.'),
      numeric('A game pays £9 with probability 1/3 and £0 otherwise. It costs £2. What is the expected net profit?', 1, () => (1 / 3) * 9 - 2, 'Expected payout is £3; subtract the £2 cost for £1 expected profit.')
    ] },
    { id: 'brainteasers', name: 'Mixed brainteasers', questions: [
      numeric('A clock takes 5 seconds to strike 6 times. At the same interval, how long does it take to strike 12 times?', 11, () => (12 - 1) * (5 / (6 - 1)), 'Six strikes have 5 gaps, so each gap is 1 second. Twelve strikes have 11 gaps.'),
      numeric('A lily patch doubles in area each day and covers a pond on day 20. On what day did it cover half the pond?', 19, () => 20 - 1, 'One day before it doubles to cover the whole pond, it covers half.'),
      numeric('A snail climbs 3 m each day and slides 2 m each night up a 10 m wall. On which day does it reach the top?', 8, () => Math.floor((10 - 3) / (3 - 2)) + 1, 'After 7 nights it is at 7 m; on day 8 it climbs to 10 m and does not slide back.'),
      numeric('A 3-digit number has digits 2, 4 and 6 in some order. What is the sum of all six possible numbers?', 2664, () => (2 + 4 + 6) * 2 * (100 + 10 + 1), 'Each digit appears twice in each place; total is 2×(2+4+6)×111=2,664.'),
      numeric('Twelve people, including three married couples, meet. Everyone shakes hands once with everyone except their own spouse. How many handshakes are there?', 63, () => { let k = 0; for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) k += !(i < 6 && i % 2 === 0 && j === i + 1); return k; }, 'All pairs: 12×11/2 = 66. Take off the 3 couples.'),
      numeric('A two-digit number has digits summing to 11. Reversing its digits makes it 27 smaller. What is the original number?', 74, () => 10 * 7 + 4, 'If digits are a,b then a+b=11 and 9(a−b)=27, so a=7, b=4.'),
      numeric('A jar has 10 red and 10 blue balls. How many balls must you draw blind to guarantee two of the same colour?', 3, () => 2 + 1, 'In the worst case the first two are different. The third must match one of them.'),
      numeric('How many whole numbers from 1 to 100 are divisible by 3 or by 5, but not by both?', 41, () => { let k = 0; for (let i = 1; i <= 100; i++) k += (i % 3 === 0) !== (i % 5 === 0); return k; }, '33 multiples of 3 and 20 of 5. The 6 multiples of 15 are in both lists, so remove them twice: 53−12.')
    ] }
  ];

  const ECON_TYPES = ['price-probability', 'hike-odds', 'taylor-rule', 'real-rate', 'bond-move', 'currency-forward', 'market-reaction'];
  const ri = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const pick = xs => xs[Math.floor(Math.random() * xs.length)];
  function economicsQuestion(type = pick(ECON_TYPES)) {
    if (type === 'price-probability') {
      const bad = ri(2, 8) * 10, good = bad + pick([60, 120]), [num, den] = pick([[1, 5], [2, 5], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [3, 5], [4, 5]]);
      const now = bad + (good - bad) * num / den, probability = (now - bad) / (good - bad);
      return Object.assign(numeric(`A contract pays ${good} if a company succeeds and ${bad} if it fails. It trades for ${now}. What probability of success does this price imply?`, probability, () => (now - bad) / (good - bad), `The implied probability is (price − failure value)/(success value − failure value) = (${now} − ${bad})/(${good} − ${bad}) = ${num}/${den}.`), { econType: type, econData: { now, bad, good } });
    }
    if (type === 'hike-odds') {
      const current = ri(10, 20) / 4, move = pick([0.25, 0.5, 0.75, 1]), probability = pick([0, 0.25, 0.5, 0.75, 1]), implied = current + move * probability;
      return Object.assign(numeric(`Markets imply a policy rate of ${implied}% after a possible ${move}-point hike from ${current}%. What probability of a hike is priced in?`, probability, () => (implied - current) / move, `Hike probability = (implied rate − current rate)/move size = (${implied} − ${current})/${move} = ${probability}.`), { econType: type, econData: { implied, current, move } });
    }
    if (type === 'taylor-rule') {
      const neutral = 2, target = 2, inflation = ri(8, 24) / 4, outputGap = pick([-2, -1, 0, 1, 2]);
      const answer = neutral + inflation + 0.5 * (inflation - target) + 0.5 * outputGap;
      return Object.assign(numeric(`Using the Taylor rule policy rate = neutral rate + inflation + 0.5 × (inflation − target) + 0.5 × output gap, find the policy rate when the neutral rate is ${neutral}%, inflation is ${inflation}%, the target is ${target}% and the output gap is ${outputGap}%. Give your answer in percent.`, answer, () => neutral + inflation + 0.5 * (inflation - target) + 0.5 * outputGap, `Substitute into the rule: ${neutral} + ${inflation} + 0.5×(${inflation} − ${target}) + 0.5×(${outputGap}) = ${answer}%.`), { econType: type, econData: { neutral, inflation, target, outputGap } });
    }
    if (type === 'real-rate') {
      const nominal = ri(3, 8), inflation = ri(1, nominal - 1);
      const answer = 100 * ((1 + nominal / 100) / (1 + inflation / 100) - 1);
      return Object.assign(numeric(`The nominal rate is ${nominal}% and inflation is ${inflation}%. Find the exact real rate, in percent to 2 decimal places, using (1 + nominal rate)/(1 + inflation) − 1.`, answer, () => 100 * ((1 + nominal / 100) / (1 + inflation / 100) - 1), `Exact real rate = (1 + ${nominal}/100)/(1 + ${inflation}/100) − 1 = ${answer.toFixed(2)}%.`, 0.0051), { dp: 2, econType: type, econData: { nominal, inflation } });
    }
    if (type === 'bond-move') {
      const duration = ri(2, 10), yieldChange = pick([-0.75, -0.5, -0.25, 0.25, 0.5, 0.75]), answer = -duration * yieldChange;
      return Object.assign(numeric(`A bond has modified duration ${duration}. Using the duration approximation, what is its percentage price move if its yield changes by ${yieldChange} percentage points?`, answer, () => -duration * yieldChange, `Approximate price move = −duration × yield change = −${duration}×(${yieldChange}) = ${answer}%.`), { econType: type, econData: { duration, yieldChange } });
    }
    if (type === 'currency-forward') {
      const spot = ri(4, 8) / 4, domestic = ri(1, 8), foreign = ri(1, 8);
      const answer = spot * (1 + domestic / 100) / (1 + foreign / 100);
      return Object.assign(numeric(`Spot is ${spot} domestic currency units per foreign unit. Annual domestic and foreign interest rates are ${domestic}% and ${foreign}%. What is the one-year covered-interest forward rate in domestic per foreign unit, to 2 decimal places?`, answer, () => spot * (1 + domestic / 100) / (1 + foreign / 100), `Covered-interest parity gives forward = spot × (1 + domestic rate)/(1 + foreign rate) = ${spot}×(1 + ${domestic}/100)/(1 + ${foreign}/100) = ${answer.toFixed(2)}.`, 0.0051), { dp: 2, econType: type, econData: { spot, domestic, foreign } });
    }
    const surprise = pick(['hawkish', 'dovish']), market = pick(['2-year yield', '2-year bond price', 'currency']);
    const directions = { hawkish: { '2-year yield': 'rises', '2-year bond price': 'falls', currency: 'appreciates' }, dovish: { '2-year yield': 'falls', '2-year bond price': 'rises', currency: 'depreciates' } };
    const answer = directions[surprise][market];
    return Object.assign(choice(`After a ${surprise} central-bank surprise, what is the likely immediate move in the ${market}?`, market === 'currency' ? ['appreciates', 'depreciates', 'no clear move'] : ['rises', 'falls', 'no clear move'], answer, `A ${surprise} surprise shifts expected rates ${surprise === 'hawkish' ? 'higher' : 'lower'}: two-year yields ${surprise === 'hawkish' ? 'rise' : 'fall'}, bond prices ${surprise === 'hawkish' ? 'fall' : 'rise'}, and the currency ${directions[surprise].currency}.`), { econType: type, econData: { surprise, market } });
  }
  SECTIONS.push({ id: 'economics', name: 'Economics and markets', questions: ECON_TYPES.map(type => economicsQuestion(type)) });

  const shuffle = xs => {
    const out = xs.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  function run() {
    const existing = SECTIONS.filter(section => section.id !== 'economics');
    const omitted = existing[Math.floor(Math.random() * existing.length)].id;
    return shuffle(SECTIONS.filter(section => section.id === 'economics' || section.id !== omitted).map(section => {
      const q = section.id === 'economics' ? economicsQuestion() : section.questions[Math.floor(Math.random() * section.questions.length)];
      return Object.assign({}, q, { section: section.id, sectionName: section.name });
    }));
  }
  function check(q, input) {
    if (q.choices) return q.choices.includes(input) && input === q.answer;
    // "25%" and "25" are both right when the question asks for a percentage.
    const typed = /percent/i.test(q.text) ? String(input == null ? '' : input).trim().replace(/%$/, '') : input;
    const value = typeof U !== 'undefined' ? U.parse(typed) : Number(typed);
    return Number.isFinite(value) && Math.abs(value - q.answer) <= q.tolerance;
  }

  // Why a near miss was marked wrong: '' unless the answer was unreadable or only rounded.
  function note(q, input) {
    if (q.choices || input == null || check(q, input)) return '';
    const typed = String(input).trim().replace(/%$/, ''), value = typeof U !== 'undefined' ? U.parse(typed) : Number(typed);
    if (!Number.isFinite(value)) return 'This could not be read as a number, so it was marked wrong. Type only the number or fraction, with no words or units.';
    const dp = (typed.match(/\.(\d+)$/) || ['', ''])[1].length, unit = 0.5 * 10 ** -dp + 1e-9;
    const asPercent = Math.abs(q.answer) <= 1 && /probab|chance|fraction/i.test(q.text);
    if (asPercent && Math.abs(value / 100 - q.answer) <= q.tolerance) return 'Right idea, wrong scale: that is the percentage. Type a fraction, a decimal, or add the % sign.';
    const target = String(input).trim().endsWith('%') && asPercent ? q.answer * 100 : q.answer;
    if (dp >= 2 && Math.abs(value - target) <= unit) return 'Your method was right, but the answer is rounded. Type the exact value, for example as a fraction.';
    return '';
  }

  // The answer as shown in the review: 1/3 rather than 0.3333333333333333.
  function show(q) {
    if (q.choices) return q.answer;
    if (q.dp) return q.answer.toFixed(q.dp);
    const text = String(+q.answer.toFixed(4));
    if (Math.abs(Number(text) - q.answer) < 1e-9) return text;
    for (let d = 2; d <= 1000; d++) {
      const n = Math.round(q.answer * d);
      if (Math.abs(n / d - q.answer) < 1e-9) return `${n}/${d}`;
    }
    return text;
  }

  g.SIGMOCK = { SECTIONS, run, check, show, note, ECON_TYPES, economicsQuestion };
})(typeof window !== 'undefined' ? window : globalThis);
