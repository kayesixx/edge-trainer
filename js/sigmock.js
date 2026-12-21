'use strict';
(function (g) {
  const numeric = (text, answer, compute, solution, tolerance = 1e-6) => ({ text, answer, compute, solution, tolerance });
  const choice = (text, choices, answer, solution) => ({ text, choices, answer, solution });
  const SECTIONS = [
    { id: 'conditional', name: 'Conditional probability', questions: [
      numeric('A is true with probability 0.4. B happens 0.5 of the time when A is true and 0.2 of the time otherwise. Find P(A | B).', 0.625, () => (0.4 * 0.5) / (0.4 * 0.5 + 0.6 * 0.2), 'P(A and B)=0.4×0.5=0.2; P(B)=0.2+0.6×0.2=0.32. Divide 0.2 by 0.32.'),
      numeric('A bag has 3 red and 2 blue counters. Two are drawn without replacement. Given that at least one is red, what is the probability both are red?', 1 / 3, () => (3 / 10) / (1 - 1 / 10), 'There are 3 red-red pairs among 10 pairs. Nine pairs contain at least one red, so the conditional probability is 3/9.'),
      numeric('A condition affects 2% of people. A test is positive for 90% of affected people and for 10% of unaffected people. Given a positive test, what is the probability the person is affected?', 9 / 58, () => (0.02 * 0.9) / (0.02 * 0.9 + 0.98 * 0.1), 'True positives have probability 0.018; false positives have probability 0.098. The required fraction is 0.018/(0.018+0.098).'),
      numeric('Two fair dice are rolled. Given that their sum is even, what is the probability their sum is 8?', 5 / 18, () => 5 / 18, 'There are 18 even-sum outcomes (both dice odd or both even), and 5 outcomes sum to 8.'),
      numeric('An urn has 4 green and 6 yellow balls. Two are drawn without replacement. Given the first is green, what is the chance the second is green?', 1 / 3, () => 3 / 9, 'After drawing a green ball, 3 of the 9 remaining balls are green.'),
      numeric('Three boxes contain GG, GS and SS coins (G=gold, S=silver). A box is chosen uniformly and one coin is drawn uniformly. Given it is gold, what is the probability the other coin in that box is also gold?', 2 / 3, () => 2 / 3, 'A gold draw can be either coin from GG or the gold coin from GS: three equally likely gold draws, two from GG.'),
      numeric('Factory A makes 70% of items and has a 2% defect rate. Factory B makes the rest and has a 5% defect rate. Given an item is defective, what is the probability it came from A?', 14 / 29, () => (0.7 * 0.02) / (0.7 * 0.02 + 0.3 * 0.05), 'Defective-from-A probability is 0.014; defective-from-B is 0.015. So the fraction from A is 0.014/0.029.'),
      numeric('A group has 5 X cards and 3 Y cards. Two are chosen uniformly. Given at least one is X, what is the probability both are X?', 0.4, () => (10 / 28) / (25 / 28), 'There are 10 XX pairs. Of all 28 pairs, 3 are YY, leaving 25 with at least one X. Thus 10/25.')
    ] },
    { id: 'expected-value', name: 'Expected value', questions: [
      numeric('A fair six-sided die pays £10 on a six and £0 otherwise. What is the expected payout?', 10 / 6, () => (1 / 6) * 10 + (5 / 6) * 0, 'Expected payout is (1/6)×£10+(5/6)×£0.'),
      numeric('A game pays £4 with probability 0.3 and loses £1.50 otherwise. What is its expected profit?', 0.15, () => 0.3 * 4 + 0.7 * -1.5, '0.3×4+0.7×(−1.50)=£0.15.'),
      numeric('A project returns £20 with probability 0.2, £4 with probability 0.5, and loses £10 otherwise. Find its expected return.', 3, () => 0.2 * 20 + 0.5 * 4 + 0.3 * -10, 'Weight each outcome by its probability: 4+2−3=£3.'),
      numeric('A gamble wins £12 with probability 1/4 and loses £2 otherwise. Find the expected profit.', 1.5, () => 0.25 * 12 + 0.75 * -2, 'The expectation is 3−1.5=£1.50.'),
      numeric('A prize pays £50 with probability 0.08 and £0 otherwise. What entry fee makes the game fair?', 4, () => 0.08 * 50, 'A fair fee equals the expected payout: 0.08×£50=£4.'),
      numeric('Each of 20 independent orders is accepted with probability 0.35. How many acceptances are expected?', 7, () => 20 * 0.35, 'By linearity of expectation, 20×0.35=7.'),
      numeric('A card pays £8 on a heart and costs £1 to play. What is the expected net profit from one draw from a 52-card deck?', 1, () => (13 / 52) * (8 - 1) + (39 / 52) * -1, 'A heart gives net £7 and any other card gives −£1: (1/4)×7+(3/4)×(−1)=£1.'),
      numeric('A delivery is on time with probability 0.9. On time earns £3; late costs £12. Find expected profit.', 1.5, () => 0.9 * 3 + 0.1 * -12, '0.9×£3−0.1×£12=£1.50.')
    ] },
    { id: 'dice-coins', name: 'Dice and coins', questions: [
      numeric('A fair die is rolled twice. What is the probability the total is 7?', 1 / 6, () => 6 / 36, 'Six of the 36 ordered outcomes sum to 7.'),
      numeric('Three fair coins are tossed. What is the probability of exactly two heads?', 3 / 8, () => 3 / 8, 'There are C(3,2)=3 favourable strings among 2³=8 equally likely strings.'),
      numeric('Two fair dice are rolled. What is the probability their maximum is exactly 4?', 7 / 36, () => (4 ** 2 - 3 ** 2) / 36, 'Both dice must be at most 4, but not both at most 3: (16−9)/36.'),
      numeric('A fair coin is tossed 5 times. What is the probability of at least one head?', 31 / 32, () => 1 - (1 / 2) ** 5, 'Use the complement: one minus the probability of five tails.'),
      numeric('A fair die is rolled until the first 6. What is the expected number of rolls?', 6, () => 1 / (1 / 6), 'The waiting time for a success with probability 1/6 is 1/(1/6)=6 rolls.'),
      numeric('Two dice are rolled. Given the first die is 2, what is the probability the total is at least 8?', 1 / 6, () => 1 / 6, 'The second die would need to be at least 6, so only one of its six faces works.'),
      numeric('Four fair coins are tossed. What is the probability of an odd number of heads?', 0.5, () => (1 - (1 - 2 * 0.5) ** 4) / 2, 'For fair independent coins, even- and odd-head outcomes pair equally; the probability is 1/2.'),
      numeric('A fair die is rolled 4 times. What is the probability every roll is different?', 5 / 18, () => (6 * 5 * 4 * 3) / 6 ** 4, 'There are 6×5×4×3 ordered distinct sequences out of 6⁴ total.')
    ] },
    { id: 'cards-combinatorics', name: 'Cards and combinatorics', questions: [
      numeric('How many 2-card hands can be chosen from a standard 52-card deck?', 1326, () => (52 * 51) / 2, 'The order does not matter: C(52,2)=52×51/2.'),
      numeric('How many 5-card hands contain exactly one ace?', 778320, () => 4 * (48 * 47 * 46 * 45 / 24), 'Choose one of 4 aces and 4 of the 48 non-aces: 4×C(48,4).'),
      numeric('How many distinct arrangements are there of the letters in LEVEL?', 30, () => (5 * 4 * 3 * 2 * 1) / (2 * 2), 'There are 5! orders, divided by 2! for the two E’s and 2! for the two L’s.'),
      numeric('A committee of 3 is selected from 8 people. How many committees include a particular person?', 21, () => (7 * 6) / 2, 'Fix that person, then choose 2 of the other 7: C(7,2)=21.'),
      numeric('How many ways can 4 distinct books be arranged on a shelf?', 24, () => 4 * 3 * 2 * 1, 'There are 4! = 24 orders.'),
      numeric('A 3-character code uses distinct digits from 0–9; the first digit cannot be 0. How many codes are possible?', 648, () => 9 * 9 * 8, 'There are 9 choices for the first digit, then 9 and 8 choices for the remaining positions.'),
      numeric('How many diagonals does a convex 9-sided polygon have?', 27, () => (9 * (9 - 3)) / 2, 'Each vertex joins to 6 non-neighbouring vertices; divide 9×6 by 2 to avoid counting each diagonal twice.'),
      numeric('How many different 2-topping pizzas can be made from 7 available toppings, with no repeats?', 21, () => (7 * 6) / 2, 'Choose 2 of 7 toppings: C(7,2)=21.')
    ] },
    { id: 'sequences', name: 'Number sequences', questions: [
      numeric('What comes next: 4, 9, 14, 19, ...?', 24, () => 19 + 5, 'The sequence adds 5 each time.'),
      numeric('What comes next: 3, 6, 12, 24, ...?', 48, () => 24 * 2, 'Each term doubles.'),
      numeric('What comes next: 1, 4, 9, 16, ...?', 25, () => 5 ** 2, 'These are consecutive squares; the next is 5².'),
      numeric('What comes next: 2, 5, 10, 17, 26, ...?', 37, () => 26 + 11, 'The differences are 3, 5, 7, 9, so the next difference is 11.'),
      numeric('What comes next: 2, 3, 5, 8, 13, ...?', 21, () => 8 + 13, 'Each term is the sum of the previous two.'),
      numeric('What comes next: 64, 32, 16, 8, ...?', 4, () => 8 / 2, 'Each term is half the previous one.'),
      numeric('What comes next: 1, 2, 6, 24, 120, ...?', 720, () => 120 * 6, 'The terms are factorials: 1!, 2!, 3!, 4!, 5!, then 6!.'),
      numeric('What comes next: 10, 13, 19, 28, 40, ...?', 55, () => 40 + 15, 'The differences are 3, 6, 9, 12; next add 15.')
    ] },
    { id: 'logic', name: 'Logic puzzles', questions: [
      choice('A says “B is a liar.” B says “A and I are different types.” Each person is either always truthful or always lying. Who is truthful?', ['A only', 'B only', 'Both', 'Neither'], 'B only', 'If A were truthful, B would be a liar, making B’s statement false; but then A and B are different, so B’s statement would be true. Contradiction. Thus A lies and B tells the truth.'),
      choice('Three tasks P, Q, R are ordered. P is before Q; R is after Q. What is the order?', ['P-Q-R', 'P-R-Q', 'Q-P-R', 'R-P-Q'], 'P-Q-R', 'P must precede Q, and R must follow Q, forcing P-Q-R.'),
      choice('Exactly one of three drawers contains a key. Labels say: A: “The key is here.” B: “The key is not here.” C: “The key is in A.” Exactly one label is true. Where is the key?', ['Drawer A', 'Drawer B', 'Drawer C', 'Cannot determine'], 'Drawer C', 'If the key is in C, only B’s statement (“the key is not here”) is true. In A, both A and C are true; in B, all three are false.'),
      choice('Four people W, X, Y, Z stand in a line. W is before X, Y is after X, and Z is before W. Which person must be first?', ['W', 'X', 'Y', 'Z'], 'Z', 'The constraints give Z before W before X before Y, so Z must be first.'),
      choice('One of two boxes has a coin. Box 1 says “The coin is in box 2.” Box 2 says “The coin is in box 1.” Exactly one statement is true. Which box has the coin?', ['Box 1', 'Box 2', 'Neither', 'Cannot tell'], 'Cannot tell', 'If the coin is in box 1, only box 2’s statement is true. If it is in box 2, only box 1’s statement is true. Both placements satisfy the condition, so it cannot be determined.'),
      choice('A meeting is on one of Mon, Tue, Wed. Lee: “It is not Monday.” Pat: “It is Tuesday.” Exactly one statement is true. When is it?', ['Monday', 'Tuesday', 'Wednesday', 'No solution'], 'Wednesday', 'On Monday both statements are false; on Tuesday both are true. On Wednesday Lee is true and Pat is false, so exactly one statement is true.'),
      choice('In a race, Ana finishes ahead of Ben. Cy finishes behind Ben. Who is in the middle?', ['Ana', 'Ben', 'Cy', 'Cannot tell'], 'Ben', 'The order is Ana, Ben, Cy.'),
      choice('A code is a positive two-digit number. Its digits sum to 9, and the tens digit is twice the units digit. What is the code?', ['63', '36', '72', '81'], '63', 'Let the units digit be u. Then 2u+u=9, so u=3 and the tens digit is 6.')
    ] },
    { id: 'arithmetic', name: 'Quick arithmetic and estimation', questions: [
      numeric('What is 17% of 240?', 40.8, () => 0.17 * 240, '10% is 24 and 7% is 16.8; together they are 40.8.'),
      numeric('Compute 48×25.', 1200, () => 48 * 25, '25 is 100/4, so 48×25=1200.'),
      numeric('A value rises from 80 to 100. What is the percentage increase?', 25, () => ((100 - 80) / 80) * 100, 'The increase is 20; 20/80=25%.'),
      numeric('Estimate 199×51 exactly using nearby round numbers and correction.', 10149, () => 199 * 51, '200×51−51=10,149.'),
      numeric('What is 3/8 of 320?', 120, () => (3 / 8) * 320, '320÷8=40, then 40×3=120.'),
      numeric('A price of £64 is reduced by 12.5%. What is the new price?', 56, () => 64 * (1 - 0.125), '12.5% is one eighth; £64−£8=£56.'),
      numeric('Compute 1.2×0.35.', 0.42, () => 1.2 * 0.35, '12×35=420, then place three decimal places: 0.420.'),
      numeric('A number is divided by 4 and then 7 is added, giving 19. What was the number?', 48, () => (19 - 7) * 4, 'Reverse the steps: (19−7)×4=48.')
    ] },
    { id: 'word-problems', name: 'Rates, ratios and percentages', questions: [
      numeric('A vehicle travels 150 km in 2.5 hours. What is its average speed in km/h?', 60, () => 150 / 2.5, 'Speed = distance/time = 150/2.5 = 60 km/h.'),
      numeric('A recipe uses flour and sugar in the ratio 5:2. If it uses 350 g of flour, how much sugar is needed?', 140, () => 350 * 2 / 5, 'Each ratio part is 350/5=70 g; sugar is 2×70=140 g.'),
      numeric('A £80 item is discounted by 15%, then the reduced price gets a 10% tax. What is the final price?', 74.8, () => 80 * 0.85 * 1.1, 'After discount it costs £68; adding 10% gives £74.80.'),
      numeric('A tap fills 18 litres in 6 minutes. At the same rate, how many litres in 25 minutes?', 75, () => (18 / 6) * 25, 'The rate is 3 litres per minute; 3×25=75.'),
      numeric('A team of 6 people finishes a job in 10 days. At the same productivity, how many days would 15 people take?', 4, () => (6 * 10) / 15, 'The job is 60 person-days; 60/15=4 days.'),
      numeric('A 40-litre mixture is 30% juice. How many litres of water must be added to make it 20% juice?', 20, () => (40 * 0.3) / 0.2 - 40, 'There are 12 L of juice. For 20% concentration total volume must be 60 L, so add 20 L water.'),
      numeric('A town grows from 24,000 to 27,600 residents. What is the percentage growth?', 15, () => ((27600 - 24000) / 24000) * 100, 'The increase is 3,600; 3,600/24,000=15%.'),
      numeric('Two pumps fill a tank in 6 hours and 3 hours respectively. How many hours do they take working together?', 2, () => 1 / (1 / 6 + 1 / 3), 'Their combined rate is 1/6+1/3=1/2 tank per hour, so the time is 2 hours.')
    ] },
    { id: 'betting', name: 'Betting and fair prices', questions: [
      numeric('An event has a 40% chance and pays £10 if it happens, £0 otherwise. What is the fair ticket price?', 4, () => 0.4 * 10, 'Fair price equals expected payout: 0.4×£10=£4.'),
      numeric('A bet wins £18 net with probability 0.25 and loses £6 otherwise. What is its expected profit?', 0, () => 0.25 * 18 + 0.75 * -6, '0.25×18−0.75×6=0; this is a fair bet.'),
      numeric('A lottery pays £100 with probability 1/20 and nothing otherwise. What is the most you should pay for a risk-neutral fair ticket?', 5, () => (1 / 20) * 100, 'Expected payout is £100/20=£5.'),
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
      numeric('A square has perimeter 36 cm. What is its area in cm²?', 81, () => (36 / 4) ** 2, 'Each side is 9 cm, so the area is 9²=81 cm².'),
      numeric('A two-digit number has digits summing to 11. Reversing its digits makes it 27 smaller. What is the original number?', 74, () => 10 * 7 + 4, 'If digits are a,b then a+b=11 and 9(a−b)=27, so a=7, b=4.'),
      numeric('A jar has 10 red and 10 blue balls. How many balls must you draw blind to guarantee two of the same colour?', 3, () => 2 + 1, 'In the worst case the first two are different. The third must match one of them.'),
      numeric('A square sheet is cut once straight through its centre horizontally and once vertically. Into how many equal squares is it divided?', 4, () => 2 * 2, 'The two perpendicular centre cuts create a 2-by-2 grid: four equal squares.')
    ] }
  ];

  const shuffle = xs => {
    const out = xs.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  function run() {
    return shuffle(SECTIONS.map(section => {
      const q = section.questions[Math.floor(Math.random() * section.questions.length)];
      return Object.assign({}, q, { section: section.id, sectionName: section.name });
    }));
  }
  function check(q, input) {
    if (q.choices) return q.choices.includes(input) && input === q.answer;
    const value = typeof U !== 'undefined' ? U.parse(input) : Number(input);
    return Number.isFinite(value) && Math.abs(value - q.answer) <= q.tolerance;
  }

  g.SIGMOCK = { SECTIONS, run, check };
})(typeof window !== 'undefined' ? window : globalThis);
