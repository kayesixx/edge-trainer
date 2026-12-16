# Edge Trainer

[![Tests](https://github.com/kayesixx/edge-trainer/actions/workflows/tests.yml/badge.svg)](https://github.com/kayesixx/edge-trainer/actions/workflows/tests.yml)

**Play it:** https://kayesixx.github.io/edge-trainer/ (it works on a phone and can be installed as an app)

A training game that takes you from zero to the level of quant trading online assessments (SIG, Optiver, Jane Street style). It covers mental maths, probability, expected value and trading logic. I built it because I'm a PPE student going for trading roles, and I was starting from scratch.

## What's in it

- **15 units, in order.** Mental maths → fractions and odds → first probability → counting → and/or → conditional probability and Bayes → expected value → sequences → distributions and variance → trading and betting → logic → advanced probability (races, gambler's ruin, waiting times) → Markov chains and recursion → continuous probability → interview classics (stopping games, first-ace problems, conditional expectation, portfolio risk).
- Each unit has a **step-by-step lesson that starts from zero**: 6–10 short pages, each with a worked example and a question you answer before moving on (124 in all). There is also a one-page cheat sheet, unlimited **practice** with hints and worked solutions, and a **boss test** (8/10 in 10 minutes) that unlocks the next unit.
- **61 question generators**, so you never run out of questions or memorise answers.
- **Daily mix:** brings back the skills you get wrong most.
- **80 in 8:** a mental maths sprint, 80 questions in 8 minutes, with −1 for a wrong answer.
- **Mock OA:** 30 multiple-choice questions in 10 sections in 23 minutes, with a score for each section.
- **Market game:** the hidden value is the sum of three dice. Each turn you quote a bid and an ask, one trader deals with you (30% are informed and only trade when your price is wrong), and a die is revealed. You learn to centre on fair value and pick a width that earns from noise without getting picked off.
- **Optiver Orderbooks:** practise best bid/ask, spread, midpoint, market-order fills (including partial fills), and new limit-order effects in a timed 20-question, 15-minute round.
- **Optiver Intervals:** estimate generated populations, distances, dates, quantities and other values in a 40-question, 15-minute round; score ranges by coverage and width, then compare your hit rate with a 90% calibration target.
- **Beat the Odds:** a candidate-reported, unconfirmed Optiver-style drill. Answer 15 probability or EV questions from five round-valued options in 90 seconds each; score +1/−1/0 and review the worked answers.
- **Plan:** a day-by-day plan to an OA deadline, with every task one tap away and days you can tick off.
- **Stats:** accuracy for every skill, weakest skills to drill, 80-in-8 history, mock OA and market game history, and backup/restore of your progress as a file.

Answers can be typed as fractions (`3/8`), decimals (`0.375`) or percentages (`37.5%`).

## Is it right?

`tests/test.html` generates 300 questions of every type, checks the marking and the multiple-choice options, and for every probability or expected-value question **simulates the situation up to 40,000 times** to confirm the stated answer independently of the formula. It also checks order-book pricing, spread/mid calculations, multi-level and partial fills, limit-order effects, and Intervals scoring and question coverage. Beat the Odds simulates 300 curriculum questions 20,000 times each and verifies that five distinct, sorted options have one clearly closest answer. The suite also checks the market game by simulation: quoting fair value ±1 has to be profitable, and quoting off-centre or too tight has to lose. `tests/ui.html` clicks through every mode. Run both with `tests/run.sh` (headless Chrome) or open them in a browser.

## Tech

Plain HTML, CSS and JavaScript with no build step. Progress is stored in `localStorage`. It works offline as a PWA.

MIT licence.
