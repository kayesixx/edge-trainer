'use strict';
// Common slips: twelve questions where one wrong answer points to one mistake.
// Each has the right answer, the answer the slip gives, what went wrong, and a second question the same slip would also get wrong.
// The pairs join the matching units (practice, drills, boss) and the SIG mock. tests/test.html recomputes every value.
(function (g) {
  const U = g.U, { F } = U;
  const Q = (text, ans, slip, kind, steps) => ({ text, ans, slip, kind, steps });
  const PAIRS = [
    { id: 'reroll', unit: 'ev', sig: 'expected-value',
      why: 'rerolled a number that already beats the average of a fresh roll. Reroll only when what you have is below that average.',
      q: Q('You roll a fair die and are paid that many pounds. You may reroll once, but then you must keep the second roll. With best play, what is it worth in pounds?', F(17, 4), F(25, 6), 'num',
        ['A fresh roll is worth 3.5, so keep 4, 5 and 6', '1/2 × 5 + 1/2 × 3.5', '= 4.25']),
      more: Q('Same game with a fair 10-sided die: one reroll allowed, and you must keep the second roll. What is it worth in pounds?', F(27, 4), F(67, 10), 'num',
        ['A fresh roll is worth 5.5, so keep 6 to 10', '1/2 × 8 + 1/2 × 5.5', '= 6.75']) },
    { id: 'overlap', unit: 'markov', sig: 'dice-coins',
      why: 'took 1 ÷ the chance of the pair, as if the tries were separate. They overlap, and a miss after a good first result still used up that turn.',
      q: Q('You flip a fair coin until you get two heads in a row. How many flips do you expect?', F(6), F(4), 'num',
        ['From the start: E = 1 + 1/2 A + 1/2 E, where A is the wait with one head already', 'A = 1 + 1/2 × 0 + 1/2 E', 'E = 6']),
      more: Q('You roll a fair die until you get two sixes in a row. How many rolls do you expect?', F(42), F(36), 'num',
        ['E = 1 + 1/6 A + 5/6 E, and A = 1 + 5/6 E', 'E = 6 + A, so E = 7 + 5/6 E', 'E = 42']) },
    { id: 'double', unit: 'andor', sig: 'dice-coins',
      why: 'added the two chances and counted the case where both happen twice. Take it off once.',
      q: Q('Two fair dice are rolled. What is the probability that the higher number is 6?', F(11, 36), F(1, 3), 'prob',
        ['At least one six = 1 − no sixes', '1 − 25/36', '= 11/36']),
      more: Q('Two fair spinners are numbered 1 to 4. What is the probability that the higher number is 4?', F(7, 16), F(1, 2), 'prob',
        ['1 − neither shows 4', '1 − 9/16', '= 7/16']) },
    { id: 'addsd', unit: 'dist', sig: 'dice-coins',
      why: 'added up the standard deviations. Variances add when things are independent, so the standard deviation grows with the square root of the number.',
      q: Q('One fair die has a standard deviation of about 1.708. What is the standard deviation of the total of 100 fair dice?', Math.sqrt(100 * 35 / 12), 100 * Math.sqrt(35 / 12), 'num',
        ['Variances add: 100 × 1.708²', 'Standard deviation = √100 × 1.708', '≈ 17.1']),
      more: Q('A desk’s daily profit has a standard deviation of £2,000 and the days are independent. What is the standard deviation over 25 days, in pounds?', F(10000), F(50000), 'money',
        ['√25 = 5', '5 × £2,000', '= £10,000']) },
    { id: 'oneupdate', unit: 'cond', sig: 'conditional',
      why: 'updated on one result only. Each result counts, so multiply the chances of both.',
      q: Q('A bag holds one fair coin and one double-headed coin. You pick one at random, flip it twice and see two heads. What is the probability it is the double-headed coin?', F(4, 5), F(2, 3), 'prob',
        ['Double-headed: chance of two heads = 1. Fair: 1/4', '1 ÷ (1 + 1/4)', '= 4/5']),
      more: Q('Box A is all red. Box B is one-third red. You pick a box at random and draw a red ball, put it back, and draw red again. What is the probability it is box A?', F(9, 10), F(3, 4), 'prob',
        ['Box A: 1. Box B: 1/9', '1 ÷ (1 + 1/9)', '= 9/10']) },
    { id: 'odds', unit: 'mm', sig: 'betting',
      why: 'divided by the profit. Divide by the whole pot: profit plus stake.',
      q: Q('A bookmaker offers odds of 7 to 2 against. What probability does that imply?', F(2, 9), F(2, 7), 'prob',
        ['Stake 2 to win 7: the pot is 9', 'Probability = stake ÷ pot', '= 2/9']),
      more: Q('What probability do odds of 9 to 4 against imply?', F(4, 13), F(4, 9), 'prob', ['Stake 4 to win 9: the pot is 13', '= 4/13']) },
    { id: 'flip', unit: 'cond', sig: 'conditional',
      why: 'turned the question round: 1 minus the false-alarm rate is the chance a genuine one is NOT flagged. Count the flagged ones and see how many are real.',
      q: Q('2% of emails are phishing. A filter flags 80% of phishing emails and 5% of the rest. An email is flagged. What is the probability it is phishing?', F(16, 65), F(19, 20), 'prob',
        ['Of 1,000 emails: 20 phishing, 16 of them flagged', '980 others, 49 flagged', '16 ÷ (16 + 49) ≈ 0.246']),
      more: Q('1% of card payments are fraud. A check flags 90% of fraud and 4% of the rest. A payment is flagged. What is the probability it is fraud?', F(5, 27), F(24, 25), 'prob',
        ['Of 10,000 payments: 100 fraud, 90 flagged', '9,900 others, 396 flagged', '90 ÷ (90 + 396) ≈ 0.185']) },
    { id: 'informed', unit: 'mm', sig: 'betting',
      why: 'priced it as if the trade told you nothing. The buyer only trades when it is worth more, so work out its value given that they bought.',
      q: Q('A claim pays £1 for each head in 4 fair coin flips. You offer to sell it at £2.20. A buyer sees the first two flips and buys only if both are heads. They buy. What is your expected profit in pounds?', F(-4, 5), F(1, 5), 'money',
        ['They have seen 2 heads, and 2 flips are left', 'Worth 2 + 1 = £3 now', '2.20 − 3 = −£0.80']),
      more: Q('A claim pays the roll of one fair die in pounds. You offer to sell it at £4. A buyer sees the roll first and buys only if it is 4 or more. They buy. What is your expected profit in pounds?', F(-1), F(1, 2), 'money',
        ['Given they buy, the roll is 4, 5 or 6: average 5', '4 − 5 = −£1']) },
    { id: 'addpct', unit: 'dist', sig: 'betting',
      why: 'added the percentages. Percentage moves multiply, so up then down doesn’t cancel out.',
      q: Q('£200 goes up 50% or down 40% each day, with equal chance. What is the median amount after two days, in pounds?', F(180), F(220), 'money',
        ['Middle outcome: one up, one down', '200 × 1.5 × 0.6', '= £180']),
      more: Q('£100 goes up 20% or down 20% each day, with equal chance. What is the median amount after four days, in pounds?', F(2304, 25), F(100), 'money',
        ['Middle outcome: two up, two down', '100 × 1.2² × 0.8²', '= £92.16']) },
    { id: 'repeats', unit: 'ev', sig: 'expected-value',
      why: 'counted every pick as a new one. Some picks repeat, so add up the chance that each option gets chosen at least once.',
      q: Q('5 people in a lift each pick one of 10 floors at random. How many different floors do you expect to be picked? Give 2 decimal places.', F(40951, 10000), F(5), 'num',
        ['One floor is missed by all 5 with chance 0.9⁵ = 0.59049', 'Picked at least once: 0.40951', '10 × 0.40951 ≈ 4.10']),
      more: Q('A fair die is rolled 6 times. How many different numbers do you expect to see? Give 2 decimal places.', F(31031, 7776), F(6), 'num',
        ['One number is missed with chance (5/6)⁶ ≈ 0.335', '6 × 0.665', '≈ 3.99']) },
    { id: 'items', unit: 'cond', sig: 'conditional',
      why: 'counted the bags that could have done it, not the balls. The all-red bag gives red more often, so it is more likely.',
      q: Q('Three bags: one has 4 red balls, one has 1 red and 3 blue, one has 4 blue. You pick a bag at random and draw one ball. It is red. What is the probability it came from the all-red bag?', F(4, 5), F(1, 2), 'prob',
        ['There are 5 red balls, all equally likely', '4 of them are in the all-red bag', '= 4/5']),
      more: Q('Three cards: one red on both sides, one red on one side and blue on the other, one blue on both sides. You pick one at random and see a red side. What is the probability the other side is red?', F(2, 3), F(1, 2), 'prob',
        ['There are 3 red sides, all equally likely', '2 of them have red behind', '= 2/3']) },
    { id: 'addchance', unit: 'andor', sig: 'cards-combinatorics',
      why: 'added the chance for each card. That counts hands with two or more twice. Use 1 minus the chance of none.',
      q: Q('You are dealt 3 cards from a 52-card deck. What is the probability of at least one heart?', F(12961, 22100), F(3, 4), 'prob',
        ['No hearts: 39/52 × 38/51 × 37/50 ≈ 0.4135', '1 − 0.4135', '≈ 0.586']),
      more: Q('You are dealt 5 cards from a 52-card deck. What is the probability of at least one ace?', F(18472, 54145), F(5, 13), 'prob',
        ['No aces: 48/52 × 47/51 × 46/50 × 45/49 × 44/48 ≈ 0.6588', '1 − 0.6588', '≈ 0.341']) },
  ];

  const near = (q, target) => U.tolFor({ ...q, ans: target }) + 1e-12;
  // True only if the typed value is the slip's answer. Never true for a right answer.
  function matchSlip(q, input) {
    if (U.check(q, input)) return false;
    const v = U.parse(input);
    return Number.isFinite(v) && Math.abs(v - U.val(q.slip)) <= near(q, q.slip);
  }

  // One extra skill in each matching unit.
  const SK = g.CUR.SK;
  [...new Set(PAIRS.map(p => p.unit))].forEach(unit => {
    const mine = PAIRS.filter(p => p.unit === unit), id = 'slip_' + unit;
    SK[id] = { id, unit, name: 'Common slips', gen: () => { const p = U.pick(mine); return { ...p.q, wrong: [p.q.slip], pair: p }; } };
  });

  // SIG mock: tag the reroll question already there, add the rest to their sections.
  const sections = g.SIGMOCK.SECTIONS;
  PAIRS.forEach(p => {
    const sec = sections.find(s => s.id === p.sig), have = p.id === 'reroll' && sec.questions.find(q => /reroll once/.test(q.text));
    if (have) { have.pair = p; return; }
    sec.questions.push({ text: p.q.text, answer: U.val(p.q.ans), compute: () => U.val(p.q.ans), solution: p.q.steps.join('. ') + '.', tolerance: U.tolFor(p.q), pair: p });
  });

  g.SLIPS = { PAIRS, matchSlip };
})(typeof window !== 'undefined' ? window : globalThis);
