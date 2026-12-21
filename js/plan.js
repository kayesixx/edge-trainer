'use strict';
// Day-by-day plan from 7 Dec 2026 to the SIG OA deadline on 3 Jan 2027. About 30–45 minutes a day.
// Each task: [label, where] where `where` is an app route (lesson:N, boss:N, unit:N, speed, daily, sim, sig, market).
// Units 13–15 (Markov, continuous, classics) are interview level, so they come after the OA.
(function (g) {
  const S = ['80 in 8', 'speed'], D = ['Daily mix', 'daily'];
  const L = (n, name) => [`Unit ${n + 1} lesson: ${name}`, 'lesson:' + n];
  const B = (n, name) => [`Unit ${n + 1} boss: ${name}`, 'boss:' + n];
  const P = (n, name) => [`Practise ${name}`, 'unit:' + n];
  const PLAN = [
    ['2026-12-07', 'Start: mental maths', [S, L(0, 'Mental Maths')], 'Your first 80 in 8 is your baseline. Write the score down.'],
    ['2026-12-08', 'Mental maths boss', [S, P(0, 'mental maths'), B(0, 'Mental Maths')]],
    ['2026-12-09', 'Fractions (light day)', [S, L(1, 'Fractions & Odds')]],
    ['2026-12-10', 'Fractions boss', [S, B(1, 'Fractions & Odds'), L(2, 'First Probability')]],
    ['2026-12-11', 'First probability', [S, P(2, 'first probability'), B(2, 'First Probability')]],
    ['2026-12-12', 'Counting', [S, L(3, 'Counting')]],
    ['2026-12-13', 'Counting boss', [S, P(3, 'counting'), B(3, 'Counting'), D]],
    ['2026-12-14', 'And, or, not', [S, L(4, 'And, Or, Not'), B(4, 'And, Or, Not'), ['Orderbooks run', 'ob'], ['Intervals run', 'iv']]],
    ['2026-12-15', 'Bayes', [S, L(5, 'Conditional & Bayes'), ['Orderbooks run', 'ob'], ['Intervals run', 'iv']], 'The unit most people find hardest. Take it slowly.'],
    ['2026-12-16', 'Bayes boss', [S, P(5, 'Bayes'), B(5, 'Conditional & Bayes'), ['Orderbooks run', 'ob'], ['Intervals run', 'iv']]],
    ['2026-12-17', 'Expected value', [S, L(6, 'Expected Value'), ['Orderbooks run', 'ob'], ['Intervals run', 'iv']]],
    ['2026-12-18', 'Optiver: Beat the Odds', [S, ['Beat the Odds lesson', 'lesson:bo'], ['Beat the Odds run', 'bo'], ['Orderbooks run', 'ob'], ['Intervals run', 'iv']]],
    ['2026-12-19', 'Optiver: NumberLogic + Likelihood list', [S, ['NumberLogic lesson', 'lesson:nl'], ['NumberLogic run', 'nl'], ['Likelihood list lesson', 'lesson:lik'], ['Likelihood list run', 'lik']]],
    ['2026-12-20', 'Catch-up + Optiver warm-up', [S, D, ['Orderbooks run', 'ob'], ['Intervals run', 'iv']], 'Pass any boss you have not beaten yet. Sit the Optiver OA today or tomorrow (closes Mon 21 Dec 22:59 UK).'],
    ['2026-12-21', 'Moving day: light', [S, B(6, 'Expected Value')], 'Optiver skipped. Everything now points at the SIG OA on 2 Jan.'],
    ['2026-12-22', 'Trading lesson', [S, L(8, 'Distributions & Variance'), L(9, 'Trading & Betting')]],
    ['2026-12-23', 'Trading boss + first full paper', [S, B(8, 'Distributions & Variance'), B(9, 'Trading & Betting')], 'Then a 23-minute paper by hand.'],
    ['2026-12-24', 'Light day: sequences', [S, B(7, 'Sequences & Patterns'), ['See it: Bayes (2 min)', 'pic:5-6'], ['See it: expected value (2 min)', 'pic:6-1']]],
    ['2026-12-25', 'Christmas: rest', [], 'Day off.'],
    ['2026-12-26', 'Rest', []],
    ['2026-12-27', 'Rest', []],
    ['2026-12-28', 'Rest', []],
    ['2026-12-29', 'First SIG mock + logic', [S, ['SIG mock (23 min)', 'sig'], L(10, 'Logic & Brainteasers')], 'Then a paper by hand. Review every miss.'],
    ['2026-12-30', 'SIG sample test + advanced probability', [S, B(10, 'Logic & Brainteasers'), L(11, 'Advanced Probability')], 'Do the sample test from the SIG HackerRank invite today, so the real format holds no surprises. Then a paper by hand.'],
    ['2026-12-31', 'Second SIG mock + weak spots', [S, ['SIG mock (23 min)', 'sig'], B(11, 'Advanced Probability')], 'Then only the topics you missed in the mocks and papers.'],
    ['2027-01-01', 'Rest + set up', [], 'Set up for tomorrow: webcam, quiet room, pen, paper, calculator, notifications off. No new topics.'],
    ['2027-01-02', 'Sit the SIG OA', [S], 'Morning, fresh, one warm-up 80 in 8 and then the real thing. Don\'t switch windows.'],
    ['2027-01-03', 'Deadline day (buffer)', [], 'Only if something went wrong yesterday. After the OA: units 13–15 for interviews.'],
  ].map(([date, title, tasks, tip]) => ({ date, title, tasks, tip: tip || '' }));
  g.PLAN = PLAN;
})(typeof window !== 'undefined' ? window : globalThis);
