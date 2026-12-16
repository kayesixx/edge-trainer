'use strict';
// SIG-style probability drills: exact answers with a reproducible calculation and worked solution.
(function (g) {
  const F = U.F;
  const q = (topic, text, solve, why, tol = 1e-4) => ({
    topic, text, solve, ans: solve(), tol, why,
  });
  const questions = [
    // Conditional probability
    q('Conditional probability', 'An urn has 3 red and 2 blue balls. One red ball is drawn and not replaced. What is the probability the next ball is red?', () => F(2, 4), 'After removing one red, 2 of the 4 remaining balls are red.'),
    q('Conditional probability', 'Two fair dice are rolled. Given that their sum is at least 7, what is the probability their sum is exactly 8?', () => F(5, 21), 'There are 21 outcomes with sum at least 7, and 5 of them sum to 8.'),
    q('Conditional probability', 'A card is selected from a standard deck. Given it is a face card, what is the probability it is a king?', () => F(4, 12), 'There are 12 face cards and 4 kings, so the probability is 4/12 = 1/3.'),
    q('Conditional probability', 'Two cards are drawn without replacement. Given the first card is an ace, what is the probability the second is an ace?', () => F(3, 51), 'Three aces remain among 51 cards: 3/51 = 1/17.'),
    q('Conditional probability', 'Two fair dice are rolled. Given at least one die shows 6, what is the probability both show 6?', () => F(1, 11), 'There are 11 outcomes with at least one 6, and only (6,6) has two sixes.'),
    q('Conditional probability', 'An integer is chosen uniformly from 1 to 10. Given it is even, what is the probability it is greater than 6?', () => F(2, 5), 'The even choices are 2, 4, 6, 8, 10; two of these exceed 6.'),
    q('Conditional probability', 'A fair coin is flipped three times. Given the first flip is heads, what is the probability there are exactly two heads in total?', () => F(2, 4), 'The remaining two flips have 4 equally likely outcomes; HT and TH give exactly two heads.'),
    q('Conditional probability', 'A day of the week is chosen uniformly. Given it is a weekend day, what is the probability it is Sunday?', () => F(1, 2), 'The weekend has two equally likely days, and one is Sunday.'),
    q('Conditional probability', 'Two cards are drawn without replacement. Given the first card is red, what is the probability the second is red?', () => F(25, 51), 'After one red is removed, 25 of the 51 remaining cards are red.'),
    q('Conditional probability', 'A fair die is rolled. Given the result is greater than 2, what is the probability it is even?', () => F(2, 4), 'The possible results are 3, 4, 5, 6; two are even.'),
    q('Conditional probability', 'An urn has 4 red and 3 blue balls. Two are drawn without replacement. Given the first is blue, what is the probability the second is red?', () => F(4, 6), 'All 4 red balls remain among 6 balls: 4/6 = 2/3.'),
    q('Conditional probability', 'Two fair dice are rolled. Given their sum is 9, what is the probability the first die shows 4?', () => F(1, 4), 'The outcomes summing to 9 are (3,6), (4,5), (5,4), and (6,3).'),
    // Bayes' theorem
    q('Bayes’ theorem', 'A condition affects 1% of people. A test detects 90% of cases and has a 5% false-positive rate. Given a positive result, what is the probability the person has the condition?', () => F(2, 13), 'Bayes: (0.01×0.90) / [(0.01×0.90)+(0.99×0.05)] = 2/13.'),
    q('Bayes’ theorem', '20% of emails are spam. A filter flags 80% of spam and 10% of non-spam. Given an email is flagged, what is the probability it is spam?', () => F(20 * 80, 20 * 80 + 80 * 10), 'Out of 10,000 emails, 1,600 spam and 800 non-spam are flagged: 1600/2400 = 2/3.'),
    q('Bayes’ theorem', 'Factory A makes 60% of items with a 1% defect rate; factory B makes 40% with a 3% defect rate. Given an item is defective, what is the probability it came from B?', () => F(40 * 3, 60 * 1 + 40 * 3), 'Defect contributions are 0.60×0.01 and 0.40×0.03; B’s share is 1.2/(0.6+1.2) = 2/3.'),
    q('Bayes’ theorem', 'A coin is chosen at random: one is fair and one lands heads with probability 3/4. The chosen coin is flipped and lands heads. What is the probability it was the biased coin?', () => F(3, 3 + 2), 'Bayes: (½×¾) / [(½×¾)+(½×½)] = 3/5.'),
    q('Bayes’ theorem', 'One of two urns is selected at random. Urn A has 2 red and 1 blue ball; urn B has 1 red and 2 blue. A red ball is drawn. What is the probability urn A was selected?', () => F(2, 2 + 1), 'The likelihoods of red are 2/3 from A and 1/3 from B; equal priors give 2/3.'),
    q('Bayes’ theorem', 'A condition affects 20% of people. A test has 80% sensitivity and 90% specificity. Given a positive result, what is the probability of the condition?', () => F(20 * 80, 20 * 80 + 80 * 10), 'Among 100 people, 16 true positives and 8 false positives give 16/24 = 2/3.'),
    q('Bayes’ theorem', 'A product comes from machine A 70% of the time (2% defective) or B 30% (5% defective). Given a defective product, what is the probability it came from B?', () => F(30 * 5, 70 * 2 + 30 * 5), 'Defect weights are 0.70×0.02 and 0.30×0.05; B’s share is 15/29.'),
    q('Bayes’ theorem', 'One of two coins is chosen equally: a fair coin or a double-headed coin. The chosen coin is flipped and shows tails. What is the probability the fair coin was chosen?', () => F(1, 1), 'A double-headed coin cannot show tails, so observing tails identifies the fair coin.'),
    q('Bayes’ theorem', 'A disease affects 2% of people. A test is 95% sensitive and has a 10% false-positive rate. Given a positive test, what is the probability of disease?', () => F(2 * 95, 2 * 95 + 98 * 10), 'Among 10,000 people, 190 true positives and 980 false positives give 190/1170 = 19/117.'),
    q('Bayes’ theorem', 'Group A is 30% of a class and 80% of A passes. Group B is 70% and 40% of B passes. Given a student passed, what is the probability they are in A?', () => F(30 * 80, 30 * 80 + 70 * 40), 'Pass weights are 24 for A and 28 for B, so the posterior is 24/52 = 6/13.'),
    q('Bayes’ theorem', 'A card is randomly chosen from three: one has two red sides, one has two blue sides, and one has one of each. A randomly exposed side is red. What is the probability the other side is red?', () => F(2, 3), 'There are 3 red sides in total; 2 belong to the red-red card.'),
    q('Bayes’ theorem', 'A disease affects 10% of people. A test has 80% sensitivity and 90% specificity. Given a positive result, what is the probability of disease?', () => F(10 * 80, 10 * 80 + 90 * 10), 'Among 100 people, 8 true positives and 9 false positives give 8/17.'),
    // Expected value of games
    q('Expected value of games', 'A fair six-sided die is rolled. You receive $4 if it shows 6 and $0 otherwise. What is the expected payout?', () => F(2, 3), 'Expected payout = (1/6)×$4 + (5/6)×$0 = $2/3.'),
    q('Expected value of games', 'It costs $3 to play. A fair die pays $10 on a roll greater than 4 and $0 otherwise. What is the expected net value?', () => F(1, 3), 'Expected prize is (2/6)×10 = $10/3; subtract the $3 entry fee to get $1/3.'),
    q('Expected value of games', 'A fair coin pays $5 for heads and loses $3 for tails. What is the expected net value?', () => F(1, 1), 'EV = (1/2)×5 + (1/2)×(−3) = $1.'),
    q('Expected value of games', 'It costs $1 to draw one card. An ace wins $12 and any other card wins $0. What is the expected net value?', () => F(-1, 13), 'Expected prize is 12×(4/52) = 12/13 dollars; subtract $1 to get −1/13.'),
    q('Expected value of games', 'Two fair dice are rolled. You win $5 if their sum is 7 and lose $1 otherwise. What is the expected value?', () => F(0, 1), 'There are 6 winning outcomes and 30 losing ones: (6×5−30×1)/36 = 0.'),
    q('Expected value of games', 'A game wins $20 with probability 30% and loses $5 otherwise. What is its expected value?', () => F(5, 2), 'EV = 0.30×20 − 0.70×5 = $2.50.'),
    q('Expected value of games', 'A fair spinner pays $0, $1, $3, or $8 with equal probability. It costs $2 to play. What is the expected net value?', () => F(1, 1), 'Average prize = (0+1+3+8)/4 = $3; subtract $2 to get $1.'),
    q('Expected value of games', 'A fair coin is tossed up to 3 times, stopping at the first head. The payout is $2^k if the first head is on toss k, and $0 if all three are tails. It costs $2 to play. What is the expected net value?', () => F(1, 1), 'Payout contributions are (1/2)×2, (1/4)×4, and (1/8)×8, totaling $3; net value is $1.'),
    q('Expected value of games', 'A fair four-sided die pays the square of its result. It costs $5 to play. What is the expected net value?', () => F(5, 2), 'Average payout = (1+4+9+16)/4 = $7.50; net value is $2.50.'),
    q('Expected value of games', 'A game wins $15 with probability 1/5 and loses $2 otherwise. What is its expected value?', () => F(7, 5), 'EV = (1/5)×15 − (4/5)×2 = $7/5 = $1.40.'),
    q('Expected value of games', 'Two cards are drawn with replacement. You receive $4 for each ace and pay $1 to play. What is the expected net value?', () => F(-5, 13), 'Expected aces = 2×(1/13); expected payout is 8/13 dollars, less $1 = −5/13.'),
    q('Expected value of games', 'Two fair dice are rolled. You receive an amount equal to their sum, but pay $4 to play. What is the expected net value?', () => F(3, 1), 'Each die has mean 3.5, so the sum has mean 7; subtract $4 to get $3.'),
    // Dice and cards
    q('Dice and cards', 'A fair six-sided die is rolled. What is the probability of an even result?', () => F(3, 6), 'The even faces are 2, 4, and 6: 3/6 = 1/2.'),
    q('Dice and cards', 'Two fair six-sided dice are rolled. What is the probability their sum is 9?', () => F(4, 36), 'Four of the 36 ordered outcomes sum to 9: (3,6), (4,5), (5,4), (6,3).'),
    q('Dice and cards', 'Two fair six-sided dice are rolled. What is the probability at least one shows 6?', () => F(11, 36), 'Use the complement: 1 − (5/6)² = 11/36.'),
    q('Dice and cards', 'Three fair six-sided dice are rolled. What is the probability all three show the same number?', () => F(6, 216), 'There are 6 triples with all dice matching out of 6³ = 216 outcomes: 1/36.'),
    q('Dice and cards', 'Two fair six-sided dice are rolled. What is the expected value of the higher result?', () => F(161, 36), 'For maximum m, count m²−(m−1)² outcomes; summing m times those counts gives 161/36.'),
    q('Dice and cards', 'Two cards are drawn without replacement from a standard deck. What is the probability both are aces?', () => F(1, 221), 'The chance is (4/52)×(3/51) = 1/221.'),
    q('Dice and cards', 'One card is drawn from a standard deck. What is the probability it is a heart or a king?', () => F(13 + 4 - 1, 52), 'Count 13 hearts plus 4 kings, subtract the king of hearts counted twice: 16/52 = 4/13.'),
    q('Dice and cards', 'One card is drawn from a standard deck. What is the probability it is a face card (jack, queen, or king)?', () => F(12, 52), 'There are 3 face ranks in each of 4 suits: 12/52 = 3/13.'),
    q('Dice and cards', 'Two cards are drawn without replacement. What is the probability they have the same suit?', () => F(4 * 13 * 12, 52 * 51), 'After the first card, 12 of the remaining 51 share its suit: 12/51 = 4/17.'),
    q('Dice and cards', 'Three fair six-sided dice are rolled. What is the probability their sum is 3?', () => F(1, 216), 'Only (1,1,1) sums to 3, out of 6³ = 216 outcomes.'),
    q('Dice and cards', 'A fair six-sided die is rolled. What is the probability it shows 5 or 6?', () => F(2, 6), 'Two of the six faces qualify: 2/6 = 1/3.'),
    q('Dice and cards', 'Two cards are drawn without replacement. What is the probability exactly one is an ace?', () => F(4 * 48 * 2, 52 * 51), 'Choose the ace card and non-ace in either order: 2×4×48/(52×51) = 32/221.'),
    // Counting
    q('Counting', 'How many arrangements can be made from 4 distinct letters, using each once?', () => 4 * 3 * 2 * 1, 'There are 4 choices for the first place, then 3, 2, and 1: 4! = 24.'),
    q('Counting', 'How many ways can 2 people be chosen from a group of 5?', () => F(5 * 4, 2), 'Choose an unordered pair: C(5,2) = 5×4/2 = 10.'),
    q('Counting', 'How many three-digit numbers can be made from digits 1–5 without repetition?', () => 5 * 4 * 3, 'There are 5, then 4, then 3 available digits: 5×4×3 = 60.'),
    q('Counting', 'How many binary strings of length 5 are there?', () => 2 ** 5, 'Each position has 2 choices, giving 2⁵ = 32.'),
    q('Counting', 'How many two-person committees can be chosen from 8 people?', () => F(8 * 7, 2), 'Order does not matter: C(8,2) = 8×7/2 = 28.'),
    q('Counting', 'How many distinct arrangements are there of the letters in BANANA?', () => F(6 * 5 * 4 * 3 * 2 * 1, (3 * 2 * 1) * (2 * 1)), 'Divide the 6! arrangements by 3! for the repeated A’s and 2! for the repeated N’s: 60.'),
    q('Counting', 'A pizza shop offers 7 toppings. How many different sets of 3 toppings can be chosen?', () => F(7 * 6 * 5, 3 * 2 * 1), 'Order does not matter: C(7,3) = 7×6×5/(3×2×1) = 35.'),
    q('Counting', 'How many four-digit codes are possible using digits 0–9 if repetition is allowed?', () => 10 ** 4, 'Each of the 4 positions has 10 choices: 10⁴ = 10,000.'),
    q('Counting', 'How many shortest paths go from one corner of a grid to the opposite corner when the path needs 3 steps right and 2 steps up?', () => F(5 * 4, 2), 'Choose which 2 of the 5 steps are up: C(5,2) = 10.'),
    q('Counting', 'From 8 people, choose a captain and an unordered pair of assistants. How many teams are possible?', () => 8 * F(7 * 6, 2), 'Choose 1 captain, then 2 of the remaining 7 assistants: 8×C(7,2) = 168.'),
    q('Counting', 'How many five-card hands can be dealt from a standard 52-card deck?', () => F(52 * 51 * 50 * 49 * 48, 5 * 4 * 3 * 2), 'Order does not matter: C(52,5) = 2,598,960.'),
    q('Counting', 'How many six-letter passwords can be made from 26 letters if no letter repeats?', () => 26 * 25 * 24 * 23 * 22 * 21, 'There are 26 choices, then 25, 24, 23, 22, and 21: 26P6 = 165,765,600.'),
  ].map((item, id) => Object.assign({ id }, item));

  const TOPICS = [...new Set(questions.map(item => item.topic))];
  function run() {
    return U.shuffle(TOPICS.flatMap(topic => U.shuffle(questions.filter(item => item.topic === topic)).slice(0, 2)));
  }
  g.SIG = { questions, TOPICS, run };
})(window);
