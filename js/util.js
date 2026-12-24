'use strict';
// Shared helpers: exact fractions, random picks, answer formatting and marking.
(function (g) {
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const lcm = (a, b) => a / gcd(a, b) * b;

  class Frac {
    constructor(n, d = 1) {
      if (!Number.isInteger(n) || !Number.isInteger(d)) throw new Error('Frac needs integers: ' + n + '/' + d);
      if (d === 0) throw new Error('zero denominator');
      if (d < 0) { n = -n; d = -d; }
      const k = gcd(n, d) || 1;
      this.n = n / k; this.d = d / k;
    }
    add(o) { o = F(o); return new Frac(this.n * o.d + o.n * this.d, this.d * o.d); }
    sub(o) { o = F(o); return new Frac(this.n * o.d - o.n * this.d, this.d * o.d); }
    mul(o) { o = F(o); return new Frac(this.n * o.n, this.d * o.d); }
    div(o) { o = F(o); return new Frac(this.n * o.d, this.d * o.n); }
    pow(k) { let r = F(1); for (let i = 0; i < k; i++) r = r.mul(this); return r; }
    get v() { return this.n / this.d; }
    toString() { return this.d === 1 ? String(this.n) : `${this.n}/${this.d}`; }
  }
  function F(n, d) { if (n instanceof Frac) return n; return new Frac(n, d === undefined ? 1 : d); }
  const val = x => (x instanceof Frac ? x.v : x);

  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fact = n => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
  const C = (n, k) => { if (k < 0 || k > n) return 0; k = Math.min(k, n - k); let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
  const P = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r *= n - i; return r; };
  const die = (s = 6) => 1 + Math.floor(Math.random() * s);

  // Round to dp places and drop trailing zeros: 4.4720 -> "4.472".
  const dec = (x, dp = 3) => {
    const r = Math.round(x * 10 ** dp) / 10 ** dp;
    return String(Object.is(r, -0) ? 0 : r);
  };
  const money = x => (x < 0 ? '−£' : '£') + dec(Math.abs(x), 2);

  // How an answer is shown. kinds: int, frac, prob, num, money, choice.
  function fmt(x, kind, long) {
    const v = val(x);
    if (kind === 'money') return money(v);
    if (kind === 'int') return String(v);
    if (x instanceof Frac && (kind === 'frac' || kind === 'prob')) {
      if (x.d === 1 || !long) return x.toString();
      return `${x} ≈ ${dec(v, 4)}`;
    }
    if (kind === 'num' && x instanceof Frac && x.d !== 1 && long) {
      const s = dec(v, 4);
      return s.length > 7 || String(v) !== s ? `${x} ≈ ${s}` : s;
    }
    return dec(v, 4);
  }

  // Read what someone typed: 3/8, 0.375, 37.5%, £12, -4, 1,200
  function parse(str) {
    if (str == null) return NaN;
    // "2 1/4" is two and a quarter. Without this, dropping the space would read it as 21/4.
    const mixed = String(str).trim().replace(/^£/, '').replace(/[−–]/g, '-').match(/^(-?)£?(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
    if (mixed) return (mixed[1] ? -1 : 1) * (+mixed[2] + mixed[3] / mixed[4]);
    let s = String(str).trim().replace(/[£,\s]/g, '').replace(/[−–]/g, '-');
    if (!s) return NaN;
    let pct = false;
    if (s.endsWith('%')) { pct = true; s = s.slice(0, -1); }
    let v;
    const m = s.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
    if (m) v = parseFloat(m[1]) / parseFloat(m[2]);
    else if (/^-?(\d+\.?\d*|\.\d+)$/.test(s)) v = parseFloat(s);
    else return NaN;
    return pct ? v / 100 : v;
  }

  function tolFor(q) {
    if (q.tol != null) return q.tol;
    const t = Math.abs(val(q.ans));
    if (q.kind === 'int') return 1e-9;
    if (q.kind === 'prob') return Math.max(1e-9, Math.min(0.005, t * 0.02));
    return Math.max(0.005, t * 0.005);
  }

  // True if the typed answer (or chosen option index) is right.
  function check(q, input) {
    if (q.kind === 'choice') return Number(input) === q.ans;
    const v = parse(input);
    if (!Number.isFinite(v)) return false;
    return Math.abs(v - val(q.ans)) <= tolFor(q) + 1e-12;
  }

  // Multiple-choice options: the answer, the generator's common mistakes, then near misses.
  function options(q, n = 4) {
    if (q.kind === 'choice') return { list: q.options.slice(), correct: q.ans };
    const kind = q.kind, a = q.ans, av = val(a);
    const seen = new Set(), list = [];
    const ok = x => {
      const v = val(x);
      if (!Number.isFinite(v)) return false;
      if (kind === 'prob' && (v < 0 || v > 1)) return false;
      if (kind === 'int' && !Number.isInteger(v)) return false;
      if (av >= 0 && v < 0 && kind !== 'money') return false;
      if (list.length && Math.abs(v - av) <= tolFor(q) + 1e-12) return false;
      return true;
    };
    const add = x => {
      if (list.length >= n || !ok(x)) return;
      const s = fmt(x, kind);
      if (seen.has(s)) return;
      seen.add(s); list.push(s);
    };
    add(a);
    (q.wrong || []).forEach(add);
    const auto = [];
    if (a instanceof Frac && a.d !== 1) {
      const { n: p, d } = a;
      auto.push(F(1).sub(a), new Frac(p + 1, d), new Frac(p, d + 1), d > p + 1 ? new Frac(p, d - 1) : null, p > 1 ? new Frac(p - 1, d) : null, a.mul(2), a.div(2), new Frac(p, d * 2));
    } else {
      const step = Math.abs(av) >= 20 ? Math.max(1, Math.round(Math.abs(av) * 0.1)) : (Number.isInteger(av) ? 1 : (Math.abs(av) < 1 ? 0.05 : 0.5));
      auto.push(av + step, av - step, av * 2, av + 2 * step, av - 2 * step, Math.round(av / 2), av + 3 * step);
    }
    auto.filter(x => x !== null).forEach(x => add(x instanceof Frac ? x : Math.round(x * 1e6) / 1e6));
    for (let k = 4; list.length < n && k < 40; k++) add(Math.round((av + k * (av ? Math.abs(av) * 0.07 : 1)) * 1000) / 1000);
    const order = shuffle(list.map((s, i) => i));
    return { list: order.map(i => list[i]), correct: order.indexOf(0) };
  }

  const pad = n => String(n).padStart(2, '0');
  const dateStr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => dateStr(new Date());
  const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);

  g.U = { gcd, lcm, Frac, F, val, ri, pick, shuffle, fact, C, P, die, dec, money, fmt, parse, tolFor, check, options, today, dateStr, daysBetween };
})(typeof window !== 'undefined' ? window : globalThis);
