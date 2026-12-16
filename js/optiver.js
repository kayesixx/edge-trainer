'use strict';
// Optiver-style drills: Orderbooks, Intervals, NumberLogic, Beat the Odds and Likelihood list. NumberLogic's 26-question, 25-minute
// multiple-choice format is candidate-reported for Dec 2026 and unconfirmed by Optiver.
// Formats are as candidates report them (QuantVault, simplytk, optprep, Dec 2026), not confirmed by Optiver.
(function (g) {
  const { ri, pick, shuffle, lcm, C } = U;

  // ================================================================ ORDERBOOKS
  // A card holds goods (one kind or a bundle). "Buy for" = what you pay to buy it; "Sell for" = what you get for selling it.
  // An answer is a signed quantity per card (+ buy, − sell). Valid = every good nets to zero and the total profit is > 0.
  const GOODS = ['🍎', '🍐', '🍋', '🍇'];
  const fairOf = (c, v) => c.reduce((s, q, k) => s + q * v[k], 0);
  const spreadCard = (c, v) => { const f = fairOf(c, v); return { c, buy: f + ri(1, 3), sell: Math.max(1, f - ri(1, 3)) }; };
  const single = (k, q) => { const c = [0, 0, 0, 0]; c[k] = q; return c; };
  function randContents() {
    const c = [0, 0, 0, 0];
    if (Math.random() < 0.5) c[ri(0, 3)] = ri(1, 3);
    else shuffle([0, 1, 2, 3]).slice(0, ri(2, 3)).forEach(k => { c[k] = ri(1, 3); });
    return c;
  }
  function board(level) {
    const v = GOODS.map(() => ri(4, 28));
    const type = level === 1 ? 'cross' : level === 2 ? 'bundle' : level === 3 ? 'ratio' : pick(['cross', 'bundle', 'bundle', 'ratio']);
    let arb = [], sol = [], why = '';
    if (type === 'cross') {
      const c = Math.random() < 0.6 ? single(ri(0, 3), ri(1, 2)) : randContents();
      const y = spreadCard(c, v), d = ri(1, 4), x = { c: c.slice(), sell: y.buy + d };
      x.buy = x.sell + ri(1, 3);
      arb = [y, x]; sol = [1, -1];
      why = `Two cards hold the same goods. Buy from the one at ${y.buy} and sell to the one paying ${x.sell}: +${d}.`;
    } else if (type === 'bundle') {
      const ks = shuffle([0, 1, 2, 3]).slice(0, ri(2, 3)), c = [0, 0, 0, 0];
      ks.forEach(k => { c[k] = ri(1, 3); });
      const parts = ks.map(k => spreadCard(single(k, 1), v)), d = ri(1, 4);
      const sellParts = ks.reduce((s, k, j) => s + c[k] * parts[j].sell, 0), buyParts = ks.reduce((s, k, j) => s + c[k] * parts[j].buy, 0);
      const desc = ks.map(k => `${c[k]}×${GOODS[k]}`).join(' + ');
      if (Math.random() < 0.5 && sellParts - d > 1) {
        const b = { c, buy: sellParts - d }; b.sell = Math.max(1, b.buy - ri(1, 3));
        arb = [b, ...parts]; sol = [1, ...ks.map(k => -c[k])];
        why = `The bundle (${desc}) costs ${b.buy}, but selling the parts one by one brings in ${sellParts}: +${d}.`;
      } else {
        const b = { c, sell: buyParts + d }; b.buy = b.sell + ri(1, 3);
        arb = [b, ...parts]; sol = [-1, ...ks.map(k => c[k])];
        why = `Buying the parts (${desc}) costs ${buyParts}, and the bundle card pays ${b.sell} for them: +${d}.`;
      }
    } else {
      const k = ri(0, 3), [m, n] = pick([[2, 3], [3, 2], [2, 5], [3, 4], [4, 3], [5, 2]]), L = lcm(m, n);
      const x = spreadCard(single(k, m), v), nx = L / m, ny = L / n;
      const sell = Math.ceil((x.buy * nx + 1) / ny), y = { c: single(k, n), sell, buy: sell + ri(1, 3) };
      arb = [x, y]; sol = [nx, -ny];
      why = `Same good, different lot sizes. Per ${GOODS[k]}: buy at ${x.buy}/${m} = ${(x.buy / m).toFixed(2)}, sell at ${sell}/${n} = ${(sell / n).toFixed(2)}. Buy ${nx} of the ${m}-lot and sell ${ny} of the ${n}-lot (${L} each way): +${sell * ny - x.buy * nx}.`;
    }
    const total = Math.min(6, Math.max(arb.length + 1, ri(3, 6)));
    const cards = arb.concat(Array.from({ length: Math.max(0, total - arb.length) }, () => spreadCard(randContents(), v)));
    const order = shuffle(cards.map((_, i) => i));
    const out = order.map(i => cards[i]), s2 = order.map(i => sol[i] || 0);
    return { cards: out, sol: s2, why, type };
  }
  function check(b, q) {
    const net = [0, 0, 0, 0];
    let profit = 0, any = false;
    b.cards.forEach((c, i) => {
      const n = q[i] || 0; if (!n) return; any = true;
      c.c.forEach((x, k) => { net[k] += n * x; });
      profit += n > 0 ? -n * c.buy : -n * c.sell;
    });
    const open = net.map((x, k) => x ? `${x > 0 ? '+' : ''}${x} ${GOODS[k]}` : '').filter(Boolean);
    if (!any) return { ok: false, net, profit, msg: 'Pick at least one trade.' };
    if (open.length) return { ok: false, net, profit, msg: `Not flat: you'd be left with ${open.join(', ')}. Every good has to net to zero.` };
    if (profit <= 0) return { ok: false, net, profit, msg: `Flat, but it ${profit === 0 ? 'breaks even' : 'loses ' + -profit}. Look for a price that crosses.` };
    return { ok: true, net, profit, msg: `Arbitrage: +${profit}.` };
  }

  // ================================================================ ORDER BOOK Q&A
  const obStats = book => {
    const bids = book.bids.slice().sort((a, b) => b.price - a.price);
    const asks = book.asks.slice().sort((a, b) => a.price - b.price);
    const bestBid = bids[0]?.price ?? null, bestAsk = asks[0]?.price ?? null;
    return { bestBid, bestAsk, spread: bestAsk - bestBid, mid: (bestAsk + bestBid) / 2 };
  };
  function obFill(book, side, requested) {
    if (!['buy', 'sell'].includes(side) || !Number.isSafeInteger(requested) || requested < 0) throw new RangeError('Invalid market order.');
    const levels = (side === 'buy' ? book.asks : book.bids).slice()
      .sort((a, b) => side === 'buy' ? a.price - b.price : b.price - a.price);
    let remaining = requested, total = 0;
    const fills = [];
    for (const level of levels) {
      const quantity = Math.min(remaining, level.size);
      if (quantity > 0) {
        fills.push({ price: level.price, quantity });
        total += level.price * quantity;
        remaining -= quantity;
      }
      if (!remaining) break;
    }
    const quantity = requested - remaining;
    return { requested, quantity, remaining, total, averagePrice: quantity ? total / quantity : null, fills };
  }
  function obAddLimit(book, side, price, size) {
    if (!['buy', 'sell'].includes(side) || !Number.isFinite(price) || price <= 0 || !Number.isSafeInteger(size) || size <= 0) throw new RangeError('Invalid limit order.');
    const next = { bids: book.bids.map(x => ({ ...x })), asks: book.asks.map(x => ({ ...x })) };
    const levels = side === 'buy' ? next.bids : next.asks;
    const level = levels.find(x => x.price === price);
    if (level) level.size += size;
    else levels.push({ price, size });
    levels.sort((a, b) => side === 'buy' ? b.price - a.price : a.price - b.price);
    return next;
  }
  function obBook() {
    const center = ri(30, 90), gap = ri(2, 6);
    return {
      bids: Array.from({ length: 3 }, (_, i) => ({ price: center - gap - i * ri(1, 3), size: ri(1, 8) })),
      asks: Array.from({ length: 3 }, (_, i) => ({ price: center + i * ri(1, 3), size: ri(1, 8) })),
    };
  }
  const OB_TYPES = ['top', 'spread', 'mid', 'market', 'limit'];
  function obMake(type) {
    type = OB_TYPES.includes(type) ? type : pick(OB_TYPES);
    const book = obBook(), stats = obStats(book);
    let text, answer, expected, why, fields = ['answer'];
    if (type === 'top') {
      const side = pick(['bid', 'ask']);
      text = `What is the best ${side} in this order book?`;
      answer = side === 'bid' ? stats.bestBid : stats.bestAsk;
      why = `The best ${side} is the ${side === 'bid' ? 'highest bid' : 'lowest ask'}: ${answer}.`;
    } else if (type === 'spread') {
      text = 'What is the bid–ask spread?';
      answer = stats.spread;
      why = `Spread = best ask − best bid = ${stats.bestAsk} − ${stats.bestBid} = ${answer}.`;
    } else if (type === 'mid') {
      text = 'What is the midpoint of the best bid and best ask?';
      answer = stats.mid;
      why = `Mid = (${stats.bestBid} + ${stats.bestAsk}) / 2 = ${answer}.`;
    } else if (type === 'market') {
      const side = pick(['buy', 'sell']), requested = ri(2, 16);
      expected = obFill(book, side, requested);
      fields = ['quantity', 'averagePrice'];
      text = `A market ${side} order requests ${requested} units. How many fill, and at what average price?`;
      answer = { quantity: expected.quantity, averagePrice: expected.averagePrice };
      why = `${expected.fills.map(x => `${x.quantity} × ${x.price}`).join(' + ') || 'No units'}; ${expected.quantity} filled and ${expected.remaining} remain unfilled. Average fill price = ${expected.averagePrice === null ? '—' : expected.averagePrice}.`;
    } else {
      const side = pick(['buy', 'sell']);
      const price = side === 'buy'
        ? stats.bestBid + ri(-3, stats.spread - 1)
        : stats.bestAsk - ri(1, stats.spread - 1);
      const next = obStats(obAddLimit(book, side, price, ri(1, 8)));
      const key = side === 'buy' ? 'bestBid' : 'bestAsk';
      text = `A limit ${side} order is added at ${price}. What is the new best ${side === 'buy' ? 'bid' : 'ask'}?`;
      answer = next[key];
      why = `The best ${side} is now ${answer}; the new spread is ${next.spread}.`;
    }
    const ladder = levels => levels.slice().sort((a, b) => b.price - a.price)
      .map(x => ({ price: x.price, size: x.size }));
    return {
      type, text, answer, why, fields,
      book: { bids: ladder(book.bids), asks: book.asks.slice().sort((a, b) => a.price - b.price) },
      expected,
    };
  }
  function obScore(q, response) {
    const close = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) < 1e-8;
    return q.type === 'market'
      ? close(Number(response.quantity), q.answer.quantity) && close(Number(response.averagePrice), q.answer.averagePrice)
      : close(Number(response.answer), q.answer);
  }
  const obRun = n => Array.from({ length: n }, () => obMake());

  // ================================================================ INTERVALS
  const pct = x => Math.round(x * 10000) / 100;
  const C2 = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; };
  const H = n => { let s = 0; for (let i = 1; i <= n; i++) s += 1 / i; return s; };
  const DIE = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
  const IV = {
    sumAtLeast() {
      const k = ri(6, 11); let c = 0;
      for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b >= k) c++;
      return { text: `Two fair dice are rolled. What is the chance (in %) that the total is at least ${k}?`, truth: pct(c / 36), why: `${c} of the 36 outcomes have a total of ${k} or more: ${c}/36.` };
    },
    atLeastOneSix() {
      const n = ri(2, 8);
      return { text: `A fair die is rolled ${n} times. What is the chance (in %) of at least one six?`, truth: pct(1 - (5 / 6) ** n), why: `1 − (5/6)^${n}. Complements beat counting.` };
    },
    duel() {
      const a = pick([6, 8, 10, 12]), b = pick([4, 6, 8, 10]); let c = 0;
      for (let x = 1; x <= a; x++) for (let y = 1; y <= b; y++) if (x > y) c++;
      return { text: `You roll a fair ${a}-sided die and I roll a fair ${b}-sided die. What is the chance (in %) that your number is strictly higher?`, truth: pct(c / (a * b)), why: `Count pairs where yours is higher: ${c} of ${a * b}.` };
    },
    maxDice() {
      const n = ri(2, 3); let s = 0;
      for (let m = 1; m <= 6; m++) s += m * ((m / 6) ** n - ((m - 1) / 6) ** n);
      return { text: `Roll ${n} fair dice and keep the highest. What is the expected value of the highest die?`, truth: Math.round(s * 100) / 100, why: `P(max ≤ m) = (m/6)^${n}. E = Σ m·[(m/6)^${n} − ((m−1)/6)^${n}] = ${s.toFixed(2)}.` };
    },
    coupon() {
      const n = ri(3, 8);
      return { text: `You keep rolling a fair ${n}-sided die. On average, how many rolls until every face has appeared at least once?`, truth: Math.round(n * H(n) * 100) / 100, why: `Coupon collector: ${n}·(1 + 1/2 + … + 1/${n}) = ${(n * H(n)).toFixed(2)}.` };
    },
    waitFor() {
      const p = pick([[2, 'heads with a fair coin'], [6, 'a six with a fair die'], [4, 'an ace from a shuffled deck, replacing the card each time']]);
      const t = p[0] === 4 ? 13 : p[0];
      return { text: `On average, how many tries until you first get ${p[1]}?`, truth: t, why: `Geometric wait: 1/p = ${t}.` };
    },
    sameSuit() {
      const k = ri(2, 4);
      const t = 4 * C2(13, k) / C2(52, k);
      return { text: `${k} cards are dealt from a shuffled 52-card deck. What is the chance (in %) they are ${k === 2 ? 'both' : 'all'} the same suit?`, truth: pct(t), why: `4 × C(13,${k}) / C(52,${k}).` };
    },
    classic() {
      return pick([
        { text: 'A stick is broken at two uniformly random points. What is the chance (in %) the three pieces form a triangle?', truth: 25, why: 'No piece may be longer than half the stick: 1/4.' },
        { text: 'How many fair-coin flips on average until you see two heads in a row?', truth: 6, why: 'States: E0 = 1 + ½E1 + ½E0, E1 = 1 + ½·0 + ½E0 → E0 = 6.' },
        { text: 'In a room of 23 people, what is the chance (in %) that two share a birthday (365 days)?', truth: 50.73, why: 'The famous one: just over 50%.' },
        { text: 'Three fair dice are rolled. What is the chance (in %) all three show different numbers?', truth: 55.56, why: '6·5·4 / 216 = 120/216.' },
        { text: 'A fair coin is flipped 10 times. What is the chance (in %) of exactly 5 heads?', truth: 24.61, why: 'C(10,5)/1024 = 252/1024.' },
        { text: 'What is the expected number of fixed points when 10 letters go randomly into their 10 envelopes?', truth: 1, why: 'Linearity: 10 × 1/10 = 1, whatever the number of letters.' },
      ]);
    },
    tenSum() {
      const xs = Array.from({ length: 10 }, () => ri(12, 989));
      return { text: 'Estimate the total of these ten numbers.', vis: `<div class="ivnums">${xs.join('  ')}</div>`, truth: xs.reduce((a, b) => a + b, 0), why: 'Round each to the nearest 50 or 100 and add; tighten around your estimate.' };
    },
    digits() {
      const xs = [ri(100, 9999), ri(1000, 99999), ri(10, 999)];
      const p = xs.reduce((a, b) => a * BigInt(b), 1n);
      return { text: `How many digits does ${xs.join(' × ')} have?`, truth: p.toString().length, why: 'Add the digit counts, then subtract 0–2 depending on the leading digits (log10 of the leaders).' };
    },
    shapes() {
      const sh = ['●', '▲', '■'], w = [0.2 + Math.random() * 0.2, 0.2 + Math.random() * 0.2];
      const cells = Array.from({ length: 100 }, () => { const r = Math.random(); return r < w[0] ? 0 : r < w[0] + w[1] ? 1 : 2; });
      let t = ri(0, 2); if (!cells.includes(t)) t = cells[0];
      return { text: `How many ${sh[t]} are in the grid?`, vis: `<div class="ivgrid">${cells.map(c => `<span>${sh[c]}</span>`).join('')}</div>`, truth: cells.filter(c => c === t).length, why: 'Count two or three rows exactly, scale up to 10 rows, and widen for the rows you skipped.' };
    },
    diceGrid() {
      const ds = Array.from({ length: 36 }, () => ri(1, 6));
      return { text: 'What is the total of all the dice in the grid?', vis: `<div class="ivgrid dg">${ds.map(d => `<span>${DIE[d]}</span>`).join('')}</div>`, truth: ds.reduce((a, b) => a + b, 0), why: 'Expectation is 36 × 3.5 = 126. Count a row or two to see if this grid runs high or low.' };
    },
    coins() {
      const n = ri(40, 70), p = 0.3 + Math.random() * 0.4, cs = Array.from({ length: n }, () => Math.random() < p);
      const h = cs.filter(Boolean).length;
      return { text: 'What share of these coins (in %) show heads (H)?', vis: `<div class="ivgrid coins">${cs.map(c => `<span class="${c ? 'h' : ''}">${c ? 'H' : 'T'}</span>`).join('')}</div>`, truth: pct(h / n), why: `${h} heads of ${n} coins.` };
    },
    table() {
      const a = ri(2, 6), b = ri(-9, 15), quad = Math.random() < 0.4, f = x => quad ? a * x * x + b : a * x + b;
      const xs = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 5).sort((x, y) => x - y), miss = ri(11, 15);
      return { text: 'One output is missing. Estimate it.', vis: `<table class="ivtab"><tr><th>in</th>${xs.map(x => `<td>${x}</td>`).join('')}<td>${miss}</td></tr><tr><th>out</th>${xs.map(x => `<td>${f(x)}</td>`).join('')}<td>?</td></tr></table>`, truth: f(miss), why: quad ? `out = ${a}·in² ${b < 0 ? '−' : '+'} ${Math.abs(b)}.` : `out = ${a}·in ${b < 0 ? '−' : '+'} ${Math.abs(b)}.` };
    },
    trend() {
      const a = ri(20, 80), b = ri(3, 12), T = ri(14, 18);
      const ys = Array.from({ length: 10 }, (_, i) => Math.round(a + b * (i + 1) + (Math.random() - 0.5) * 2 * Math.abs(b)));
      return { text: `A noisy series is shown for t = 1 to 10. Estimate the underlying value at t = ${T}.`, vis: `<div class="ivnums">${ys.map((y, i) => `t${i + 1}: ${y}`).join('   ')}</div>`, truth: Math.round((a + b * T) * 100) / 100, why: `Underlying line: ${a} + ${b}·t. Fit by eye from the first and last few points, then extend.` };
    },
    population() {
      const households = ri(12000, 48000), sample = [2, 2, 2, 3, 3, 4], average = sample.reduce((a, b) => a + b, 0) / sample.length;
      return { text: `A town has ${households.toLocaleString()} households. A sample suggests ${average.toFixed(1)} people per household. Estimate the population.`, truth: households * average, why: `${households.toLocaleString()} × ${average.toFixed(1)} = ${(households * average).toLocaleString()} people.` };
    },
    distance() {
      const speed = ri(35, 95), hours = ri(1, 5), minutes = ri(5, 55);
      const distance = speed * (hours + minutes / 60);
      return { text: `A car travels at ${speed} km/h for ${hours} h ${minutes} min. Estimate the distance in km.`, truth: Math.round(distance * 100) / 100, why: `${speed} × (${hours} + ${minutes}/60) = ${distance.toFixed(2)} km.` };
    },
    dates() {
      const start = Date.UTC(2026, ri(0, 10), ri(1, 28)), days = ri(12, 180), end = start + days * 86400000;
      return { text: `How many days are between ${new Date(start).toISOString().slice(0, 10)} and ${new Date(end).toISOString().slice(0, 10)}?`, truth: days, why: `Subtract the dates: ${days} days.` };
    },
    quantities() {
      const cases = ri(18, 75), units = ri(8, 24), damaged = ri(1, 8);
      const total = cases * units - damaged;
      return { text: `A shipment has ${cases} cases of ${units} items each. ${damaged} items are damaged. Estimate the usable quantity.`, truth: total, why: `${cases} × ${units} − ${damaged} = ${total} usable items.` };
    },
  };
  const IV_KEYS = Object.keys(IV);
  const ivMake = k => Object.assign({ key: k }, IV[k || pick(IV_KEYS)]());
  function ivScore(lo, hi, t) {
    if (!(Number.isFinite(lo) && Number.isFinite(hi)) || lo > hi || lo <= 0 || hi <= 0) return 0;
    return lo <= t && t <= hi ? lo / hi : 0;
  }
  function ivRun(n = 40) {
    const keys = [];
    while (keys.length < n) keys.push(...shuffle(IV_KEYS));
    return keys.slice(0, n).map(k => ivMake(k));
  }

  // ================================================================ NUMBERLOGIC
  const NL_FAMILIES = ['arithmetic', 'geometric', 'alternating', 'growingDifferences', 'powers', 'fibonacci', 'recurrence', 'multiplyAdd', 'digitOperations'];
  const digitSum = n => String(n).split('').reduce((s, d) => s + Number(d), 0);
  const nlNumber = n => Number.isSafeInteger(n);
  function numberLogicOptions(family, terms, answer, p) {
    const last = terms[terms.length - 1], prev = terms[terms.length - 2], before = terms[terms.length - 3] || 0;
    let nearby;
    if (family === 'arithmetic') nearby = [last + p.step - 1, last + p.step + 1, last + 2 * p.step, last + p.step * 2 - 1];
    else if (family === 'geometric') nearby = [last * (p.factor - 1), last * (p.factor + 1), last + p.factor, last * p.factor + p.start];
    else if (family === 'alternating') nearby = [last + (last - before), last + p.firstStep, last + p.secondStep, last + (last - before) + 1];
    else if (family === 'growingDifferences') {
      const recent = last - prev;
      nearby = [last + recent, last + recent + p.differenceStep - 1, last + recent + p.differenceStep + 1, last + recent + 2 * p.differenceStep];
    } else if (family === 'powers') nearby = [answer - 1, answer + 1, (p.start + terms.length - 1) ** p.power + p.offset, (p.start + terms.length + 1) ** p.power + p.offset];
    else if (family === 'fibonacci') nearby = [last * 2, last + prev + 1, last + before, last * 2 + prev];
    else if (family === 'recurrence') nearby = [last + prev, 3 * last + prev, 2 * last, 2 * last + prev + 1];
    else if (family === 'multiplyAdd') nearby = [last * (p.factor - 1) + p.add, last * (p.factor + 1) + p.add, last * p.factor, last * p.factor + 2 * p.add];
    else {
      const sum = digitSum(last);
      nearby = [last + sum, last + sum + p.extra - 1, last + sum + p.extra + 1, last + sum + 2 * p.extra];
    }
    const values = [];
    for (const n of nearby.concat(Array.from({ length: 20 }, (_, i) => answer + (i % 2 ? -1 : 1) * (Math.floor(i / 2) + 1)))) {
      if (nlNumber(n) && n !== answer && !values.includes(n)) values.push(n);
      if (values.length === 4) break;
    }
    const options = shuffle([answer, ...values]);
    return { options, correct: options.indexOf(answer) };
  }
  function numberLogicMake(family, difficulty) {
    family = NL_FAMILIES.includes(family) ? family : pick(NL_FAMILIES);
    difficulty = difficulty >= 1 && difficulty <= 3 ? difficulty : ri(1, 3);
    const count = 4 + difficulty;
    let params, rule, terms;
    if (family === 'arithmetic') {
      params = { start: ri(10, 40), step: ri(2, 3 + difficulty * 2) };
      rule = `Add ${params.step} each time.`;
      terms = Array.from({ length: count }, (_, i) => params.start + params.step * i);
    } else if (family === 'geometric') {
      params = { start: ri(2, 8), factor: ri(2, difficulty + 1) };
      rule = `Multiply by ${params.factor} each time.`;
      terms = Array.from({ length: count }, (_, i) => params.start * params.factor ** i);
    } else if (family === 'alternating') {
      params = { first: ri(2, 18), second: ri(3, 19), firstStep: ri(2, 5), secondStep: ri(2, 6) };
      rule = `Odd-position terms add ${params.firstStep}; even-position terms add ${params.secondStep}.`;
      terms = Array.from({ length: count }, (_, i) => i % 2 === 0
        ? params.first + params.firstStep * (i / 2)
        : params.second + params.secondStep * ((i - 1) / 2));
    } else if (family === 'growingDifferences') {
      params = { start: ri(2, 20), firstDifference: ri(2, 6), differenceStep: ri(1, difficulty + 1) };
      rule = `The differences start at ${params.firstDifference} and grow by ${params.differenceStep} each time.`;
      terms = [params.start];
      for (let i = 0, d = params.firstDifference; i < count - 1; i++, d += params.differenceStep) terms.push(terms[i] + d);
    } else if (family === 'powers') {
      params = { power: difficulty === 1 ? 2 : difficulty === 3 ? 3 : pick([2, 3]), start: ri(2, 5), offset: ri(-3, 4) };
      const name = params.power === 2 ? 'squares' : 'cubes';
      rule = `Take consecutive ${name} and ${params.offset < 0 ? 'subtract ' + -params.offset : 'add ' + params.offset}.`;
      terms = Array.from({ length: count }, (_, i) => (params.start + i) ** params.power + params.offset);
    } else if (family === 'fibonacci') {
      params = { first: ri(1, 8) * difficulty, second: ri(2, 9) * difficulty };
      rule = 'Add the previous two terms to get the next term.';
      terms = [params.first, params.second];
      while (terms.length < count) terms.push(terms[terms.length - 1] + terms[terms.length - 2]);
    } else if (family === 'recurrence') {
      params = { first: ri(1, 5) * difficulty, second: ri(2, 7) * difficulty, factor: 2 };
      rule = `Multiply the previous term by ${params.factor}, then add the term before it.`;
      terms = [params.first, params.second];
      while (terms.length < count) terms.push(params.factor * terms[terms.length - 1] + terms[terms.length - 2]);
    } else if (family === 'multiplyAdd') {
      params = { start: ri(2, 12), factor: ri(2, difficulty + 1), add: ri(1, 5) * difficulty };
      rule = `Multiply by ${params.factor}, then add ${params.add}.`;
      terms = [params.start];
      while (terms.length < count) terms.push(terms[terms.length - 1] * params.factor + params.add);
    } else {
      params = { start: ri(18, 75), extra: ri(1, difficulty + 2) };
      rule = `Add the sum of the current number's digits, then add ${params.extra}.`;
      terms = [params.start];
      while (terms.length < count) terms.push(terms[terms.length - 1] + digitSum(terms[terms.length - 1]) + params.extra);
    }
    let answer;
    if (family === 'arithmetic') answer = terms[terms.length - 1] + params.step;
    else if (family === 'geometric') answer = terms[terms.length - 1] * params.factor;
    else if (family === 'alternating') answer = terms.length % 2 === 0
      ? params.first + params.firstStep * (terms.length / 2)
      : params.second + params.secondStep * ((terms.length - 1) / 2);
    else if (family === 'growingDifferences') answer = terms[terms.length - 1] + params.firstDifference + params.differenceStep * (terms.length - 1);
    else if (family === 'powers') answer = (params.start + terms.length) ** params.power + params.offset;
    else if (family === 'fibonacci') answer = terms[terms.length - 1] + terms[terms.length - 2];
    else if (family === 'recurrence') answer = params.factor * terms[terms.length - 1] + terms[terms.length - 2];
    else if (family === 'multiplyAdd') answer = terms[terms.length - 1] * params.factor + params.add;
    else answer = terms[terms.length - 1] + digitSum(terms[terms.length - 1]) + params.extra;
    const { options, correct } = numberLogicOptions(family, terms, answer, params);
    return { family, difficulty, terms, answer, params, rule, options, correct };
  }
  function numberLogicRun(n = 26) {
    const tiers = shuffle(Array.from({ length: n }, (_, i) => i % 3 + 1));
    return tiers.map(tier => numberLogicMake(pick(NL_FAMILIES), tier));
  }
  function numberLogicScore(questions, answers) {
    const right = questions.filter((q, i) => answers[i] === q.correct).length;
    const wrong = questions.filter((q, i) => answers[i] !== null && answers[i] !== q.correct).length;
    const skipped = questions.length - right - wrong;
    return { net: right - wrong, right, wrong, skipped };
  }

  // ================================================================ BEAT THE ODDS
  const BO_SKILLS = [
    'p_die', 'p_2dice', 'p_cards', 'p_coins', 'p_atleast',
    'a_indep', 'a_urn2', 'a_incl', 'a_cards2', 'b_children', 'b_urns', 'b_test', 'b_dice', 'b_coin',
    'e_die', 'e_bet', 'e_reroll', 'e_wait', 'e_max', 'e_lin',
    'x_race', 'x_before', 'x_max', 'x_ruin', 'x_wait',
    'mk_run', 'mk_bruin', 'mk_weather', 'mk_frog', 'mk_double',
  ];
  const BO_PROB_OPTIONS = [0.01, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 0.99];
  function boOptions(q) {
    const truth = U.val(q.ans), prob = q.kind === 'prob';
    const step = prob ? 0.05 : Math.abs(truth) >= 50 ? 10 : Math.abs(truth) >= 10 ? 5 : Math.abs(truth) >= 2 ? 1 : Math.abs(truth) >= 0.5 ? 0.25 : 0.1;
    const pool = prob ? BO_PROB_OPTIONS : Array.from({ length: 61 }, (_, i) => {
      const x = (Math.round(truth / step) + i - 30) * step;
      return Object.is(x, -0) ? 0 : Math.round(x * 1e8) / 1e8;
    });
    const gap = prob ? 0.005 : step * 0.1;
    const targets = U.shuffle(pool);
    for (const target of targets) {
      const distance = Math.abs(target - truth);
      const others = U.shuffle(pool.filter(x => x !== target && Math.abs(x - truth) >= distance + gap));
      if (others.length < 4) continue;
      const options = [target, ...others.slice(0, 4)].sort((a, b) => a - b);
      const answer = options.indexOf(target);
      const distances = options.map(x => Math.abs(x - truth)).sort((a, b) => a - b);
      return { options, answer, margin: distances[1] - distances[0], gap };
    }
    throw new Error('Could not generate distinct closest-answer options');
  }
  function boMake() {
    const q = CUR.make(pick(BO_SKILLS));
    const { options, answer, margin, gap } = boOptions(q);
    return { q, options, answer, margin, gap };
  }
  const boRun = n => Array.from({ length: n }, boMake);

  // ================================================================ LIKELIHOOD LIST
  const binomial = (n, k, p) => C(n, k) * p ** k * (1 - p) ** (n - k);
  function likelihoodQuestion(key, text, outcomes, simulate, vis = '') {
    const ranked = outcomes.slice().sort((a, b) => b.p - a.p);
    if (ranked.some((o, i) => i && ranked[i - 1].p - o.p < 0.02)) throw new Error(`Tied likelihoods in ${key}`);
    const shown = shuffle(ranked);
    return {
      key, text, vis, outcomes: shown.map(({ text: label, p }) => ({ text: label, p })),
      answer: ranked.map(o => shown.indexOf(o)),
      simulate: () => {
        const result = simulate();
        return shown.map(o => result[outcomes.indexOf(o)]);
      },
    };
  }
  const LIKELIHOOD = {
    dice() {
      const n = 20, p = 1 / 6;
      const outcomes = [
        { text: 'At least one roll is the chosen face X', p: 1 - (1 - p) ** n },
        { text: 'Exactly 2 rolls are face X', p: binomial(n, 2, p) },
        { text: 'Exactly 5 rolls are face X', p: binomial(n, 5, p) },
      ];
      return likelihoodQuestion('dice', `A fair six-sided die has hidden labels; choose one face X. It is rolled ${n} times.`, outcomes, () => {
        let count = 0;
        for (let i = 0; i < n; i++) if (ri(1, 6) === 1) count++;
        return [count > 0, count === 2, count === 5];
      });
    },
    cards() {
      let questions, outcomes;
      do {
        questions = Array.from({ length: 3 }, () => g.CUR.make('p_cards'));
        outcomes = questions.map(q => ({ text: `The card is ${q.text.slice(q.text.indexOf('probability it is ') + 18, -1)}`, p: q.ans.v }));
        const ranked = outcomes.slice().sort((a, b) => b.p - a.p);
        if (ranked[0].p - ranked[1].p >= 0.02 && ranked[1].p - ranked[2].p >= 0.02) break;
      } while (true);
      return likelihoodQuestion('cards', 'One card is drawn uniformly from a shuffled standard 52-card deck.', outcomes, () => questions.map(q => !!q.sim()));
    },
    sports() {
      const winA = 0.5, draw = 0.3, winB = 0.2;
      const outcomes = [
        { text: 'Team A wins the league', p: winA },
        { text: 'Team B wins the league', p: winB },
        { text: 'Team C wins the league', p: draw },
      ];
      return likelihoodQuestion('sports', 'League table: A and B have 67 points each; C has 69. A and B play the final match. A win has a 50% chance, a draw 30%, and a B win 20%.', outcomes, () => {
        const r = Math.random();
        return r < winA ? [true, false, false] : r < winA + winB ? [false, true, false] : [false, false, true];
      });
    },
    atLeast() {
      const n = 10, p = 0.5;
      const outcomes = [
        { text: 'At least one head in 10 flips', p: 1 - (1 - p) ** n },
        { text: 'Exactly 2 heads in 10 flips', p: binomial(n, 2, p) },
        { text: 'Exactly 5 heads in 10 flips', p: binomial(n, 5, p) },
      ];
      return likelihoodQuestion('atLeast', 'A fair coin is flipped 10 times. Compare these events.', outcomes, () => {
        let heads = 0;
        for (let i = 0; i < n; i++) if (Math.random() < p) heads++;
        return [heads > 0, heads === 2, heads === 5];
      });
    },
    conditional() {
      const cases = [];
      for (const prevalence of [0.05, 0.1, 0.2, 0.3]) for (const sensitivity of [0.8, 0.9, 0.95]) for (const falsePositive of [0.02, 0.05, 0.1, 0.2]) {
        const positive = prevalence * sensitivity + (1 - prevalence) * falsePositive;
        const pPositive = prevalence * sensitivity / positive;
        const pNegative = prevalence * (1 - sensitivity) / (1 - positive);
        const ps = [pPositive, pNegative, prevalence].sort((a, b) => b - a);
        if (ps[0] - ps[1] >= 0.04 && ps[1] - ps[2] >= 0.04) cases.push({ prevalence, sensitivity, falsePositive, pPositive, pNegative });
      }
      const c = pick(cases), { prevalence, sensitivity, falsePositive, pPositive, pNegative } = c;
      const outcomes = [
        { text: 'Has the condition, given a positive test', p: pPositive },
        { text: 'Has the condition, given a negative test', p: pNegative },
        { text: 'Has the condition before testing', p: prevalence },
      ];
      const patient = () => {
        const ill = Math.random() < prevalence;
        return [ill, Math.random() < (ill ? sensitivity : falsePositive)];
      };
      const conditioned = positiveTest => {
        let result;
        do result = patient(); while (result[1] !== positiveTest);
        return result[0];
      };
      const text = `A condition affects ${(prevalence * 100).toFixed(0)}% of people. The test detects ${(sensitivity * 100).toFixed(0)}% of cases and has a ${(falsePositive * 100).toFixed(0)}% false-positive rate.`;
      return likelihoodQuestion('conditional', text, outcomes, () => [conditioned(true), conditioned(false), patient()[0]]);
    },
    scatter() {
      const residuals = shuffle([
        ...Array.from({ length: 10 }, () => 1.5 + Math.random() * 1.5),
        ...Array.from({ length: 6 }, () => -0.8 + Math.random() * 1.6),
        ...Array.from({ length: 4 }, () => -3 + Math.random() * 1.5),
      ]);
      const outcomes = [
        { text: 'The next point is more than 1 unit above the fitted line', p: 10 / 20 },
        { text: 'The next point is within 1 unit of the fitted line', p: 6 / 20 },
        { text: 'The next point is more than 1 unit below the fitted line', p: 4 / 20 },
      ];
      const dots = residuals.map((r, i) => `<circle cx="${18 + i * 16}" cy="${80 - r * 14}" r="3"/>`).join('');
      const vis = `<svg class="likelihood-plot" viewBox="0 0 360 150" role="img" aria-label="Scatter plot around the fitted line"><line class="fit" x1="10" y1="80" x2="340" y2="80"/><g class="dots">${dots}</g><text x="12" y="18">Observed points and fitted line</text></svg>`;
      return likelihoodQuestion('scatter', 'A new point uses a residual drawn uniformly from the 20 residuals shown. How likely is each position relative to the fitted line?', outcomes, () => {
        const r = residuals[ri(0, residuals.length - 1)];
        return [r > 1, Math.abs(r) <= 1, r < -1];
      }, vis);
    },
  };
  const LIKELIHOOD_KEYS = Object.keys(LIKELIHOOD);
  const likelihoodMake = key => LIKELIHOOD[key || pick(LIKELIHOOD_KEYS)]();
  const likelihoodRun = n => Array.from({ length: n }, (_, i) => likelihoodMake(LIKELIHOOD_KEYS[i % LIKELIHOOD_KEYS.length]));

  g.OPT = { GOODS, board, check, obStats, obFill, obAddLimit, obMake, obScore, obRun, IV, IV_KEYS, ivMake, ivScore, ivRun, NL_FAMILIES, numberLogicMake, numberLogicRun, numberLogicScore, boMake, boRun, LIKELIHOOD_KEYS, likelihoodMake, likelihoodRun };
})(window);
