# Edge Trainer

[![Tests](https://github.com/kayesixx/edge-trainer/actions/workflows/tests.yml/badge.svg)](https://github.com/kayesixx/edge-trainer/actions/workflows/tests.yml)

**Play it:** https://kayesixx.github.io/edge-trainer/ (it works on a phone and can be installed as an app)

A training game that takes you from zero to the level of quant trading online assessments (SIG, Optiver, Jane Street style). It covers mental maths, probability, expected value and trading logic. I built it because I'm a PPE student going for trading roles, and I was starting from scratch.

## What's in it

- **15 units, in order.** Mental maths → fractions and odds → first probability → counting → and/or → conditional probability and Bayes → expected value → sequences → distributions and variance → trading and betting → logic → advanced probability (races, gambler's ruin, waiting times) → Markov chains and recursion → continuous probability → interview classics (stopping games, first-ace problems, conditional expectation, portfolio risk).
- Each unit has a **step-by-step lesson that starts from zero**: 6–10 short pages, each with a worked example and a question you answer before moving on (124 in all). There is also a one-page cheat sheet, unlimited **practice** with hints and worked solutions, and a **boss test** (8/10 in 10 minutes) that unlocks the next unit.
- **Uni maths**, a separate section for degree modules (`js/uni.js`, `js/uni-a.js`, `js/uni-a2.js`, `js/uni-b.js`, `js/uni-b2.js`, `js/uni-linear.js`): algebra warm-up, powers, logs and inverses, derivative rules, partial derivatives, contours with implicit differentiation, matrices, constrained optimisation, systems with Cramer's rule, max/min with elasticity, and growth with present values (Maths A), convex/concave with global max/min, max/min/saddle, inequality limits and corners, total derivatives with the envelope theorem and returns to scale, 3 × 3 inverses with elimination, integration, difference equations, logic with limits, and regions with the mean value theorem (Maths B), vectors, span and subspaces, basis and dimension, rank and null space, linear maps (Linear). Always open, and kept out of the daily mix and mocks.
- **61 question generators**, so you never run out of questions or memorise answers.
- **Daily mix:** brings back the skills you get wrong most.
- **80 in 8:** a mental maths sprint, 80 questions in 8 minutes, with −1 for a wrong answer.
- **Mock OA:** 30 multiple-choice questions in 10 sections in 23 minutes, with a score for each section.
- **SIG mock (23 min):** one original question from each of 10 sections in a single no-pause sitting, with skip/back navigation, worked solutions, and per-section history.
- **Market game:** the hidden value is the sum of three dice. Each turn you quote a bid and an ask, one trader deals with you (30% are informed and only trade when your price is wrong), and a die is revealed. You learn to centre on fair value and pick a width that earns from noise without getting picked off.
- **Beat the Odds:** a candidate-reported, unconfirmed Optiver-style drill. Answer 15 probability or EV questions from five round-valued options in 90 seconds each; score +1/−1/0 and review the worked answers.
- **Plan:** a day-by-day plan to an OA deadline, with every task one tap away and days you can tick off.
- **Stats:** accuracy for every skill, weakest skills to drill, 80-in-8 history, mock OA and market game history, SIG mock history, and backup/restore of your progress as a file.

Answers can be typed as fractions (`3/8`), decimals (`0.375`) or percentages (`37.5%`).

## Is it right?

`tests/test.html` generates 300 questions of every type, checks the marking and the multiple-choice options, and for every probability or expected-value question **simulates the situation up to 40,000 times** to confirm the stated answer independently of the formula. It also checks all SIG mock answers against computed values and verifies the 10-section mock sampler. Beat the Odds simulates 300 curriculum questions 20,000 times each and verifies that five distinct, sorted options have one clearly closest answer. The suite also checks the market game by simulation: quoting fair value ±1 has to be profitable, and quoting off-centre or too tight has to lose. `tests/ui.html` clicks through every mode. Run both with `tests/run.sh` (headless Chrome) or open them in a browser.

## PWA checks

Run `npm ci` and `npx playwright install chromium`, then `npm run test:pwa` to verify offline reloads. Run `npm run test:lighthouse` to check PWA audits; it starts a local server automatically.

## Tech

Plain HTML, CSS and JavaScript with no build step. Progress is stored in `localStorage`. It works offline as a PWA.

MIT licence.
