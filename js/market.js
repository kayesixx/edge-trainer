'use strict';
// Market-making game engine (no UI). The hidden value is the sum of three dice.
// Each turn you quote a bid and an ask; one trader hits you; then one die is revealed.
// At the end your position settles at the true sum.
(function (g) {
  const P_INFORMED = 0.3;     // chance the trader knows the true sum
  const MAX_WIDTH = 4;        // widest market you are allowed to quote
  const TURNS = 3;

  const roll = () => 1 + Math.floor(Math.random() * 6);

  function newRound(dice) {
    dice = dice || [roll(), roll(), roll()];
    return { dice, total: dice[0] + dice[1] + dice[2], turn: 0, pos: 0, cash: 0, log: [] };
  }

  // Fair value after k dice are shown: the shown dice plus 3.5 for each hidden one.
  const fair = (dice, k) => dice.slice(0, k).reduce((a, b) => a + b, 0) + 3.5 * (TURNS - k);

  function validQuote(bid, ask) {
    if (!Number.isFinite(bid) || !Number.isFinite(ask)) return 'Type a number for both the bid and the ask.';
    if (ask <= bid) return 'The ask has to be above the bid.';
    if (ask - bid > MAX_WIDTH) return `Too wide: the most you can quote is ${MAX_WIDTH} wide.`;
    return '';
  }

  // How likely a noise trader is to deal: tight markets get more business.
  const noiseTradeChance = w => (w <= 1 ? 1 : w <= 2 ? 0.9 : w <= 3 ? 0.6 : 0.35);

  // Noise traders don't know the hidden dice but can see the shown ones, so they lean towards
  // buying a cheap market and selling a rich one (relative to public fair value).
  const noiseBuyChance = (mid, fv) => Math.min(0.9, Math.max(0.1, 0.5 - 0.2 * (mid - fv)));

  // Decide the counterparty. fv = public fair value. rnd lets tests force outcomes: () => number in [0,1).
  function counterparty(total, bid, ask, fv, rnd) {
    rnd = rnd || Math.random;
    if (rnd() < P_INFORMED) {
      if (ask < total) return { who: 'informed', side: 'buy', price: ask };
      if (bid > total) return { who: 'informed', side: 'sell', price: bid };
      return { who: 'informed', side: 'none' };
    }
    if (rnd() >= noiseTradeChance(ask - bid)) return { who: 'noise', side: 'none' };
    return rnd() < noiseBuyChance((bid + ask) / 2, fv) ? { who: 'noise', side: 'buy', price: ask } : { who: 'noise', side: 'sell', price: bid };
  }

  // Play one turn. The trader buying means you sell (position -1, cash +price).
  function quote(R, bid, ask, rnd) {
    const err = validQuote(bid, ask);
    if (err) return { err };
    const fv = fair(R.dice, R.turn), t = counterparty(R.total, bid, ask, fv, rnd);
    if (t.side === 'buy') { R.pos -= 1; R.cash += t.price; }
    if (t.side === 'sell') { R.pos += 1; R.cash -= t.price; }
    const entry = { turn: R.turn, bid, ask, fair: fv, mid: (bid + ask) / 2, trade: t, revealed: R.dice[R.turn] };
    R.log.push(entry);
    R.turn++;
    return { entry, done: R.turn >= TURNS };
  }

  const pnl = R => R.cash + R.pos * R.total;

  // Average distance of your mid from fair value: the skill the game is training.
  const quoteError = R => R.log.reduce((a, e) => a + Math.abs(e.mid - e.fair), 0) / Math.max(1, R.log.length);

  // One-line coaching note for a finished turn.
  function note(e) {
    const off = e.mid - e.fair, t = e.trade;
    let s = Math.abs(off) <= 0.5 ? `Mid ${e.mid} was on fair value (${e.fair}).`
      : `Mid ${e.mid} was ${Math.abs(off)} ${off > 0 ? 'above' : 'below'} fair value (${e.fair}).`;
    if (t.side === 'none') s += t.who === 'informed' ? ' An informed trader looked and passed: your market contained the true sum.' : ' The trader passed: wide markets get less business.';
    else s += ` A${t.who === 'informed' ? 'n informed' : ' noise'} trader ${t.side === 'buy' ? 'bought from you at ' + e.ask : 'sold to you at ' + e.bid}.`;
    if (t.who === 'informed' && t.side !== 'none') s += ' Informed traders only deal when your price is wrong, so being picked off is a signal.';
    else if (t.who === 'noise' && Math.abs(off) >= 1) s += ` Off-centre markets get traded one way: most traders ${off > 0 ? 'sell to you' : 'buy from you'}.`;
    return s;
  }

  g.MM = { P_INFORMED, MAX_WIDTH, TURNS, newRound, fair, validQuote, noiseTradeChance, noiseBuyChance, counterparty, quote, pnl, quoteError, note };
})(typeof window !== 'undefined' ? window : globalThis);
