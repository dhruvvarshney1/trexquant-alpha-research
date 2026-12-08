import { broadcastTo, mapMat, mat, zip, type Matrix } from "./matrix";

export type OpCategory =
  | "T-RexSim · at_"
  | "T-RexSim · cs_"
  | "T-RexSim · ts_"
  | "Math"
  | "Logic"
  | "Cross-sectional"
  | "Time-series"
  | "Group"
  | "Data";

export type OpContext = {
  t: number;
  n: number;
  getVar: (name: string) => Matrix;
  /** keyword arguments, e.g. int_factors=[industry] */
  kw?: Record<string, Matrix>;
};

export type OpImpl = (args: Matrix[], ctx: OpContext) => Matrix;

export type OpDef = {
  name: string;
  aliases: string[];
  signature: string;
  category: OpCategory;
  description: string;
  example: string;
  minArgs: number;
  maxArgs: number;
  impl: OpImpl;
};

/* ───────────────────────── helpers ───────────────────────── */

const full = (m: Matrix, ctx: OpContext): Matrix =>
  m.t === ctx.t && m.n === ctx.n ? m : broadcastTo(m, ctx.t, ctx.n);

function scalarOf(m: Matrix, name: string): number {
  let v = m.data[0];
  for (let k = 1; k < Math.min(m.data.length, 64); k++) {
    if (m.data[k] !== v) throw new Error(`${name}: argument must be a constant number`);
  }
  if (!Number.isFinite(v)) throw new Error(`${name}: argument must be a finite number`);
  return v;
}

function windowOf(m: Matrix, name: string): number {
  const v = scalarOf(m, name);
  const w = Math.round(v);
  if (w < 1) throw new Error(`${name}: window must be >= 1 (got ${v})`);
  if (w > 1500) throw new Error(`${name}: window ${w} is too large (max 1500)`);
  return w;
}

const bin = (fn: (x: number, y: number) => number): OpImpl => (a, ctx) => {
  const [x, y] = a;
  return zip(x, y, fn);
};

const un = (fn: (x: number) => number): OpImpl => (a, ctx) => mapMat(a[0], fn);

const truthy = (x: number) => (Number.isFinite(x) && x !== 0 ? 1 : 0);
const logic = (x: number, y: number) => (Number.isFinite(x) && Number.isFinite(y) ? (x && y ? 1 : 0) : Number.NaN);

/** Row-wise (cross-sectional) transform over finite values only. */
function crossSectional(
  a: Matrix,
  ctx: OpContext,
  fn: (vals: number[], idx: number[], out: Float64Array) => void,
): Matrix {
  const x = full(a, ctx);
  const { t, n } = ctx;
  const out = mat(t, n);
  const row = new Float64Array(n);
  const vals: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i < t; i++) {
    vals.length = 0;
    idx.length = 0;
    const base = i * n;
    for (let j = 0; j < n; j++) {
      const v = x.data[base + j];
      if (Number.isFinite(v)) {
        vals.push(v);
        idx.push(j);
      }
    }
    if (!vals.length) continue;
    fn(vals, idx, row);
    for (let q = 0; q < idx.length; q++) out.data[base + idx[q]] = row[idx[q]];
  }
  return out;
}

function csMeanStd(vals: number[]): { mean: number; sd: number } {
  let s = 0;
  for (const v of vals) s += v;
  const mean = s / vals.length;
  let q = 0;
  for (const v of vals) q += (v - mean) ** 2;
  const sd = Math.sqrt(q / Math.max(1, vals.length - 1));
  return { mean, sd };
}

function rankRow(vals: number[], idx: number[], out: Float64Array): void {
  const order = vals.map((v, k) => k).sort((p, q) => vals[p] - vals[q]);
  const count = order.length;
  let k = 0;
  while (k < order.length) {
    let e = k;
    while (e + 1 < order.length && vals[order[e + 1]] === vals[order[k]]) e++;
    const r = (k + e) / 2; // average rank of the tie group
    for (let z = k; z <= e; z++) out[idx[order[z]]] = count > 1 ? (r + 0.5) / count : 0.5;
    k = e + 1;
  }
}

/* ───────────────────── time-series primitives ───────────────────── */

/** Running-sum based mean over `w` days (NaN aware). */
function tsMeanMat(x: Matrix, w: number, ctx: OpContext): Matrix {
  const { t, n } = ctx;
  const out = mat(t, n);
  for (let j = 0; j < n; j++) {
    let sum = 0;
    let cnt = 0;
    for (let i = 0; i < t; i++) {
      const v = x.data[i * n + j];
      if (Number.isFinite(v)) { sum += v; cnt++; }
      const oi = i - w;
      if (oi >= 0) {
        const o = x.data[oi * n + j];
        if (Number.isFinite(o)) { sum -= o; cnt--; }
      }
      out.data[i * n + j] = cnt > 0 ? sum / cnt : Number.NaN;
    }
  }
  return out;
}

function tsStdMat(x: Matrix, w: number, ctx: OpContext, sample = true): Matrix {
  const { t, n } = ctx;
  const out = mat(t, n);
  for (let j = 0; j < n; j++) {
    let s1 = 0;
    let s2 = 0;
    let cnt = 0;
    for (let i = 0; i < t; i++) {
      const v = x.data[i * n + j];
      if (Number.isFinite(v)) { s1 += v; s2 += v * v; cnt++; }
      const oi = i - w;
      if (oi >= 0) {
        const o = x.data[oi * n + j];
        if (Number.isFinite(o)) { s1 -= o; s2 -= o * o; cnt--; }
      }
      if (cnt > 1) {
        const mean = s1 / cnt;
        const denom = sample ? cnt - 1 : cnt;
        const variance = Math.max(0, (s2 - cnt * mean * mean) / denom);
        out.data[i * n + j] = Math.sqrt(variance);
      } else out.data[i * n + j] = Number.NaN;
    }
  }
  return out;
}

function tsSumMat(x: Matrix, w: number, ctx: OpContext): Matrix {
  const { t, n } = ctx;
  const out = mat(t, n);
  for (let j = 0; j < n; j++) {
    let sum = 0;
    let cnt = 0;
    for (let i = 0; i < t; i++) {
      const v = x.data[i * n + j];
      if (Number.isFinite(v)) { sum += v; cnt++; }
      const oi = i - w;
      if (oi >= 0) {
        const o = x.data[oi * n + j];
        if (Number.isFinite(o)) { sum -= o; cnt--; }
      }
      out.data[i * n + j] = cnt > 0 ? sum : Number.NaN;
    }
  }
  return out;
}

/** Generic window operator with a reusable scratch buffer. */
function rollingNaive(
  x: Matrix,
  w: number,
  ctx: OpContext,
  fn: (vals: Float64Array, cnt: number) => number,
): Matrix {
  const { t, n } = ctx;
  const out = mat(t, n);
  const scratch = new Float64Array(w);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < t; i++) {
      const start = Math.max(0, i - w + 1);
      let cnt = 0;
      for (let k = start; k <= i; k++) {
        const v = x.data[k * n + j];
        if (Number.isFinite(v)) scratch[cnt++] = v;
      }
      out.data[i * n + j] = cnt ? fn(scratch.subarray(0, cnt), cnt) : Number.NaN;
    }
  }
  return out;
}

function tsCorrMat(x: Matrix, y: Matrix, w: number, ctx: OpContext): Matrix {
  const { t, n } = ctx;
  const out = mat(t, n);
  for (let j = 0; j < n; j++) {
    let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, cnt = 0;
    for (let i = 0; i < t; i++) {
      const a = x.data[i * n + j];
      const b = y.data[i * n + j];
      const ok = Number.isFinite(a) && Number.isFinite(b);
      if (ok) { sx += a; sy += b; sxx += a * a; syy += b * b; sxy += a * b; cnt++; }
      const oi = i - w;
      if (oi >= 0) {
        const oa = x.data[oi * n + j];
        const ob = y.data[oi * n + j];
        if (Number.isFinite(oa) && Number.isFinite(ob)) {
          sx -= oa; sy -= ob; sxx -= oa * oa; syy -= ob * ob; sxy -= oa * ob; cnt--;
        }
      }
      if (cnt > 2) {
        const cov = sxy - (sx * sy) / cnt;
        const vx = sxx - (sx * sx) / cnt;
        const vy = syy - (sy * sy) / cnt;
        out.data[i * n + j] = vx > 0 && vy > 0 ? cov / Math.sqrt(vx * vy) : Number.NaN;
      } else out.data[i * n + j] = Number.NaN;
    }
  }
  return out;
}

function delayMat(x: Matrix, d: number, ctx: OpContext): Matrix {
  const { t, n } = ctx;
  const out = mat(t, n);
  for (let i = 0; i < t; i++) {
    const src = i - d;
    for (let j = 0; j < n; j++) out.data[i * n + j] = src >= 0 ? x.data[src * n + j] : Number.NaN;
  }
  return out;
}

/* ───────────────────────── registry ───────────────────────── */

function def(
  name: string,
  category: OpCategory,
  signature: string,
  description: string,
  minArgs: number,
  maxArgs: number,
  impl: OpImpl,
  aliases: string[] = [],
  example = "",
): void {
  OPS.push({ name, category, signature, description, minArgs, maxArgs, impl, aliases, example });
}

export const OPS: OpDef[] = [];

/* — Math — */
def("abs", "Math", "abs(x)", "Absolute value.", 1, 1, un(Math.abs), [], "abs(close - open)");
def("sign", "Math", "sign(x)", "-1, 0 or 1 depending on the sign of x.", 1, 1, un((x) => (x > 0 ? 1 : x < 0 ? -1 : 0)), ["sgn"], "sign(ret1)");
def("log", "Math", "log(x)", "Natural logarithm of |x| (NaN at 0).", 1, 1, un((x) => (Math.abs(x) > 1e-12 ? Math.log(Math.abs(x)) : Number.NaN)), ["ln"], "log(volume)");
def("signed_log", "Math", "signed_log(x)", "sign(x) * log(1 + |x|) — tames heavy tails.", 1, 1, un((x) => Math.sign(x) * Math.log1p(Math.abs(x))), [], "signed_log(net_income)");
def("exp", "Math", "exp(x)", "Exponential, clipped to avoid overflow.", 1, 1, un((x) => Math.exp(Math.max(-50, Math.min(50, x)))), [], "exp(-ts_zscore(ret1, 20))");
def("sqrt", "Math", "sqrt(x)", "Square root of |x|.", 1, 1, un((x) => Math.sqrt(Math.abs(x))), [], "sqrt(mktcap)");
def("power", "Math", "power(x, y)", "sign(x) * |x|^y (signed power).", 2, 2, bin((x, y) => Math.sign(x) * Math.pow(Math.abs(x), y)), ["signed_power", "pow"], "power(rank(ret5) - 0.5, 2)");
def("max", "Math", "max(x, y)", "Element-wise maximum.", 2, 2, bin(Math.max), [], "max(ret1, 0)");
def("min", "Math", "min(x, y)", "Element-wise minimum.", 2, 2, bin(Math.min), [], "min(debt_to_market_cap, 3)");
def("bound", "Math", "bound(x, lo, hi)", "Clip x into [lo, hi].", 3, 3, (a) => {
  const lo = a[1].data[0];
  const hi = a[2].data[0];
  return mapMat(a[0], (x) => (x < lo ? lo : x > hi ? hi : x));
}, ["clip", "truncate"], "bound(rank(ret5), 0.05, 0.95)");
def("floor", "Math", "floor(x)", "Round down.", 1, 1, un(Math.floor));
def("ceil", "Math", "ceil(x)", "Round up.", 1, 1, un(Math.ceil));
def("round", "Math", "round(x)", "Round to nearest integer.", 1, 1, un(Math.round));
def("add", "Math", "add(x, y)", "x + y.", 2, 2, bin((x, y) => x + y));
def("sub", "Math", "sub(x, y)", "x - y.", 2, 2, bin((x, y) => x - y));
def("mul", "Math", "mul(x, y)", "x * y.", 2, 2, bin((x, y) => x * y));
def("div", "Math", "div(x, y)", "x / y (NaN when y is 0).", 2, 2, bin((x, y) => (y === 0 ? Number.NaN : x / y)), ["divide"]);
def("mod", "Math", "mod(x, y)", "Floating point remainder.", 2, 2, bin((x, y) => x % y));

/* — Logic — */
def("gt", "Logic", "gt(x, y)", "1 when x > y else 0.", 2, 2, bin((x, y) => (x > y ? 1 : 0)));
def("gte", "Logic", "gte(x, y)", "1 when x >= y else 0.", 2, 2, bin((x, y) => (x >= y ? 1 : 0)), ["ge"]);
def("lt", "Logic", "lt(x, y)", "1 when x < y else 0.", 2, 2, bin((x, y) => (x < y ? 1 : 0)));
def("lte", "Logic", "lte(x, y)", "1 when x <= y else 0.", 2, 2, bin((x, y) => (x <= y ? 1 : 0)), ["le"]);
def("eq", "Logic", "eq(x, y)", "1 when x == y else 0.", 2, 2, bin((x, y) => (x === y ? 1 : 0)));
def("ne", "Logic", "ne(x, y)", "1 when x != y else 0.", 2, 2, bin((x, y) => (x !== y ? 1 : 0)));
def("and", "Logic", "and(x, y)", "Logical AND (also written && / and).", 2, 2, bin(logic));
def("or", "Logic", "or(x, y)", "Logical OR (also written || / or).", 2, 2, bin((x, y) => (Number.isFinite(x) && Number.isFinite(y) ? (x || y ? 1 : 0) : Number.NaN)));
def("not", "Logic", "not(x)", "Logical NOT (also written !).", 1, 1, un((x) => (Number.isFinite(x) ? (x ? 0 : 1) : Number.NaN)));
def("if", "Logic", "if(cond, a, b)", "a where cond is true, else b (also cond ? a : b).", 3, 3, (a, ctx) => {
  const c = full(a[0], ctx);
  const x = full(a[1], ctx);
  const y = full(a[2], ctx);
  const out = mat(ctx.t, ctx.n);
  for (let k = 0; k < out.data.length; k++) out.data[k] = truthy(c.data[k]) ? x.data[k] : y.data[k];
  return out;
}, ["iff", "cond"], "if(close_vix > 20, -rank(ret5), rank(ret20))");
def("trade_when", "Logic", "trade_when(cond, x, exit)", "Trade x while cond is true; hold the last value while false. exit < 0 goes flat instead.", 2, 3, (a, ctx) => {
  const c = full(a[0], ctx);
  const x = full(a[1], ctx);
  const exitFlat = a.length > 2 ? scalarOf(a[2], "trade_when") < 0 : false;
  const { t, n } = ctx;
  const out = mat(t, n);
  for (let j = 0; j < n; j++) {
    let held = Number.NaN;
    for (let i = 0; i < t; i++) {
      const k = i * n + j;
      if (truthy(c.data[k])) held = x.data[k];
      else if (exitFlat) held = Number.NaN;
      out.data[k] = held;
    }
  }
  return out;
}, [], "trade_when(ts_rank(volume, 20) > 1.8, -rank(ret5), -1)");

/* — Cross-sectional — */
def("rank", "Cross-sectional", "rank(x)", "Cross-sectional percentile rank in (0, 1); NaN where x is missing.", 1, 1, (a, ctx) =>
  crossSectional(a[0], ctx, rankRow), [], "rank(ret20)");
def("zscore", "Cross-sectional", "zscore(x)", "Cross-sectional standardisation (mean 0, sd 1).", 1, 1, (a, ctx) =>
  crossSectional(a[0], ctx, (vals, idx, out) => {
    const { mean, sd } = csMeanStd(vals);
    for (let q = 0; q < idx.length; q++) out[idx[q]] = sd > 0 ? (vals[q] - mean) / sd : 0;
  }), [], "zscore(earnings_yield)");
def("demean", "Cross-sectional", "demean(x)", "Subtract the cross-sectional mean.", 1, 1, (a, ctx) =>
  crossSectional(a[0], ctx, (vals, idx, out) => {
    const { mean } = csMeanStd(vals);
    for (let q = 0; q < idx.length; q++) out[idx[q]] = vals[q] - mean;
  }), ["cs_demean"]);
def("scale", "Cross-sectional", "scale(x, k = 1)", "Rescale so the sum of |weights| equals k.", 1, 2, (a, ctx) => {
  const k = a.length > 1 ? scalarOf(a[1], "scale") : 1;
  const x = full(a[0], ctx);
  const out = mat(ctx.t, ctx.n);
  for (let i = 0; i < ctx.t; i++) {
    let s = 0;
    for (let j = 0; j < ctx.n; j++) {
      const v = x.data[i * ctx.n + j];
      if (Number.isFinite(v)) s += Math.abs(v);
    }
    const f = s > 0 ? k / s : 0;
    for (let j = 0; j < ctx.n; j++) {
      const v = x.data[i * ctx.n + j];
      out.data[i * ctx.n + j] = Number.isFinite(v) ? v * f : Number.NaN;
    }
  }
  return out;
}, [], "scale(zscore(ret5))");
def("winsorize", "Cross-sectional", "winsorize(x, k = 3)", "Clip outliers at mean ± k standard deviations.", 1, 2, (a, ctx) => {
  const k = a.length > 1 ? scalarOf(a[1], "winsorize") : 3;
  return crossSectional(a[0], ctx, (vals, idx, out) => {
    const { mean, sd } = csMeanStd(vals);
    for (let q = 0; q < idx.length; q++) {
      const v = vals[q];
      out[idx[q]] = sd > 0 ? Math.max(mean - k * sd, Math.min(mean + k * sd, v)) : v;
    }
  });
}, [], "winsorize(rank(ret1) - 0.5, 2)");
def("bucket", "Cross-sectional", "bucket(x, b = 5)", "Cross-sectional bucket index 0 … b-1 by rank.", 1, 2, (a, ctx) => {
  const b = Math.max(2, Math.round(a.length > 1 ? scalarOf(a[1], "bucket") : 5));
  return crossSectional(a[0], ctx, (vals, idx, out) => {
    rankRow(vals, idx, out);
    for (let q = 0; q < idx.length; q++) out[idx[q]] = Math.min(b - 1, Math.floor(out[idx[q]] * b));
  });
}, ["cs_bucket"]);

/* — Group — */
function groupOp(
  a: Matrix[],
  ctx: OpContext,
  fn: (vals: number[], idx: number[], out: Float64Array) => void,
): Matrix {
  const x = full(a[0], ctx);
  const g = full(a[1], ctx);
  const { t, n } = ctx;
  const out = mat(t, n);
  const row = new Float64Array(n);
  const vals: number[] = [];
  const buckets = new Map<number, number[]>();
  const pool: number[][] = [];
  for (let i = 0; i < t; i++) {
    for (const arr of buckets.values()) { arr.length = 0; pool.push(arr); }
    buckets.clear();
    const base = i * n;
    for (let j = 0; j < n; j++) {
      const xv = x.data[base + j];
      const gv = g.data[base + j];
      if (!Number.isFinite(xv) || !Number.isFinite(gv)) continue;
      const key = Math.round(gv);
      let arr = buckets.get(key);
      if (!arr) { arr = pool.pop() ?? []; buckets.set(key, arr); }
      arr.push(j);
    }
    for (const members of buckets.values()) {
      // single-member groups are still valid: demeaning gives 0, ranking gives 0.5
      vals.length = 0;
      for (const j of members) vals.push(x.data[base + j]);
      fn(vals, members, row);
      for (const j of members) out.data[base + j] = row[j];
    }
  }
  return out;
}

def("neutralize", "Group", "neutralize(x, group)", "Remove the group mean (group = market, sector, industry, subindustry).", 2, 2, (a, ctx) =>
  groupOp(a, ctx, (vals, idx, out) => {
    const { mean } = csMeanStd(vals);
    for (let q = 0; q < idx.length; q++) out[idx[q]] = vals[q] - mean;
  }), ["group_neutralize", "group_vector_neut"], "neutralize(rank(ret5), subindustry)");
def("group_rank", "Group", "group_rank(x, group)", "Percentile rank inside each group.", 2, 2, (a, ctx) => groupOp(a, ctx, rankRow), [], "group_rank(mktcap, industry)");
def("group_zscore", "Group", "group_zscore(x, group)", "Standardise inside each group.", 2, 2, (a, ctx) =>
  groupOp(a, ctx, (vals, idx, out) => {
    const { mean, sd } = csMeanStd(vals);
    for (let q = 0; q < idx.length; q++) out[idx[q]] = sd > 0 ? (vals[q] - mean) / sd : 0;
  }));
def("group_demean", "Group", "group_demean(x, group)", "Alias of neutralize.", 2, 2, (a, ctx) =>
  groupOp(a, ctx, (vals, idx, out) => {
    const { mean } = csMeanStd(vals);
    for (let q = 0; q < idx.length; q++) out[idx[q]] = vals[q] - mean;
  }));

/* — Time-series — */
def("ts_delay", "Time-series", "ts_delay(x, d)", "Value of x, d days ago.", 2, 2, (a, ctx) => delayMat(full(a[0], ctx), windowOf(a[1], "ts_delay"), ctx), ["delay", "lag"], "close - ts_delay(close, 5)");
def("ts_delta", "Time-series", "ts_delta(x, d)", "x - ts_delay(x, d).", 2, 2, (a, ctx) => {
  const x = full(a[0], ctx);
  const d = windowOf(a[1], "ts_delta");
  const dl = delayMat(x, d, ctx);
  return zip(x, dl, (p, q) => p - q);
}, ["delta", "change"], "ts_delta(close, 20)");
def("ts_sum", "Time-series", "ts_sum(x, d)", "Rolling sum of the last d days.", 2, 2, (a, ctx) => tsSumMat(full(a[0], ctx), windowOf(a[1], "ts_sum"), ctx), ["sum"], "ts_sum(cashdvd, 252)");
def("ts_mean", "Time-series", "ts_mean(x, d)", "Rolling average of the last d days.", 2, 2, (a, ctx) => tsMeanMat(full(a[0], ctx), windowOf(a[1], "ts_mean"), ctx), ["mean", "avg", "ts_avg"], "ts_mean(ret1, 20)");
def("ts_median", "Time-series", "ts_median(x, d)", "Rolling median of the last d days.", 2, 2, (a, ctx) => {
  const w = windowOf(a[1], "ts_median");
  return rollingNaive(full(a[0], ctx), w, ctx, (vals, cnt) => {
    const s = Float64Array.from(vals).sort();
    return cnt % 2 ? s[(cnt - 1) / 2] : (s[cnt / 2 - 1] + s[cnt / 2]) / 2;
  });
});
def("ts_std", "Time-series", "ts_std(x, d)", "Rolling sample standard deviation.", 2, 2, (a, ctx) => tsStdMat(full(a[0], ctx), windowOf(a[1], "ts_std"), ctx), ["stddev", "std_dev", "ts_std_dev"], "ts_std(ret1, 21)");
def("ts_var", "Time-series", "ts_var(x, d)", "Rolling variance.", 2, 2, (a, ctx) => {
  const s = tsStdMat(full(a[0], ctx), windowOf(a[1], "ts_var"), ctx);
  return mapMat(s, (x) => x * x);
});
def("ts_argmin", "Time-series", "ts_argmin(x, d)", "Days since the rolling minimum (0 = today).", 2, 2, (a, ctx) => {
  const w = windowOf(a[1], "ts_argmin");
  const x = full(a[0], ctx);
  const { t, n } = ctx;
  const out = mat(t, n);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < t; i++) {
      let best = Number.NaN;
      let arg = -1;
      for (let k = i; k > Math.max(-1, i - w); k--) {
        const v = x.data[k * n + j];
        if (!Number.isFinite(v)) continue;
        if (!Number.isFinite(best) || v <= best) { best = v; arg = i - k; }
      }
      out.data[i * n + j] = arg >= 0 ? arg : Number.NaN;
    }
  return out;
}, ["argmin"]);
def("ts_argmax", "Time-series", "ts_argmax(x, d)", "Days since the rolling maximum (0 = today).", 2, 2, (a, ctx) => {
  const w = windowOf(a[1], "ts_argmax");
  const x = full(a[0], ctx);
  const { t, n } = ctx;
  const out = mat(t, n);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < t; i++) {
      let best = Number.NaN;
      let arg = -1;
      for (let k = i; k > Math.max(-1, i - w); k--) {
        const v = x.data[k * n + j];
        if (!Number.isFinite(v)) continue;
        if (!Number.isFinite(best) || v >= best) { best = v; arg = i - k; }
      }
      out.data[i * n + j] = arg >= 0 ? arg : Number.NaN;
    }
  return out;
}, ["argmax"]);
def("ts_quantile", "Time-series", "ts_quantile(x, d, p)", "p-quantile of the trailing window.", 3, 3, (a, ctx) => {
  const w = windowOf(a[1], "ts_quantile");
  const p = Math.max(0, Math.min(1, scalarOf(a[2], "ts_quantile")));
  return rollingNaive(full(a[0], ctx), w, ctx, (vals, cnt) => {
    const s = Float64Array.from(vals).sort();
    const idx = Math.min(cnt - 1, Math.max(0, Math.round(p * (cnt - 1))));
    return s[idx];
  });
});
def("ts_zscore", "Time-series", "ts_zscore(x, d)", "(x - ts_mean(x, d)) / ts_std(x, d).", 2, 2, (a, ctx) => {
  const w = windowOf(a[1], "ts_zscore");
  const x = full(a[0], ctx);
  const m = tsMeanMat(x, w, ctx);
  const s = tsStdMat(x, w, ctx);
  const diff = zip(x, m, (p, q) => p - q);
  return zip(diff, s, (p, q) => (q > 0 ? p / q : Number.NaN));
});
def("ts_av_diff", "Time-series", "ts_av_diff(x, d)", "x - ts_mean(x, d).", 2, 2, (a, ctx) => {
  const w = windowOf(a[1], "ts_av_diff");
  const x = full(a[0], ctx);
  return zip(x, tsMeanMat(x, w, ctx), (p, q) => p - q);
});
def("ts_scale", "Time-series", "ts_scale(x, d)", "x / ts_sum(|x|, d).", 2, 2, (a, ctx) => {
  const w = windowOf(a[1], "ts_scale");
  const x = full(a[0], ctx);
  return zip(x, tsSumMat(mapMat(x, Math.abs), w, ctx), (p, q) => (q > 0 ? p / q : Number.NaN));
});
def("ts_product", "Time-series", "ts_product(x, d)", "Rolling product.", 2, 2, (a, ctx) => {
  const w = windowOf(a[1], "ts_product");
  return rollingNaive(full(a[0], ctx), w, ctx, (vals, cnt) => {
    let p = 1;
    for (let k = 0; k < cnt; k++) p *= vals[k];
    return p;
  });
});
def("ts_correlation", "Time-series", "ts_correlation(x, y, d)", "Rolling Pearson correlation.", 3, 3, (a, ctx) => tsCorrMat(full(a[0], ctx), full(a[1], ctx), windowOf(a[2], "ts_correlation"), ctx), ["correlation", "ts_corr", "ts_corr_binary"], "ts_correlation(close, volume, 20)");
def("ts_covariance", "Time-series", "ts_covariance(x, y, d)", "Rolling covariance.", 3, 3, (a, ctx) => {
  const w = windowOf(a[2], "ts_covariance");
  const x = full(a[0], ctx);
  const y = full(a[1], ctx);
  const c = tsCorrMat(x, y, w, ctx);
  const sx = tsStdMat(x, w, ctx);
  const sy = tsStdMat(y, w, ctx);
  return zip(c, zip(sx, sy, (p, q) => p * q), (p, q) => p * q);
}, ["covariance"]);
def("ts_skewness", "Time-series", "ts_skewness(x, d)", "Rolling skewness.", 2, 2, (a, ctx) => {
  const w = windowOf(a[1], "ts_skewness");
  return rollingNaive(full(a[0], ctx), w, ctx, (vals, cnt) => {
    if (cnt < 3) return Number.NaN;
    const { mean, sd } = csMeanStd(Array.from(vals.subarray(0, cnt)));
    if (!(sd > 0)) return Number.NaN;
    let s = 0;
    for (let k = 0; k < cnt; k++) s += ((vals[k] - mean) / sd) ** 3;
    return (cnt / ((cnt - 1) * (cnt - 2))) * s;
  });
});
def("ts_kurtosis", "Time-series", "ts_kurtosis(x, d)", "Rolling excess kurtosis.", 2, 2, (a, ctx) => {
  const w = windowOf(a[1], "ts_kurtosis");
  return rollingNaive(full(a[0], ctx), w, ctx, (vals, cnt) => {
    if (cnt < 4) return Number.NaN;
    const { mean, sd } = csMeanStd(Array.from(vals.subarray(0, cnt)));
    if (!(sd > 0)) return Number.NaN;
    let s = 0;
    for (let k = 0; k < cnt; k++) s += ((vals[k] - mean) / sd) ** 4;
    return s / cnt - 3;
  });
});
def("ts_regression", "Time-series", "ts_regression(y, x, d)", "Residual of a rolling OLS of y on x.", 3, 3, (a, ctx) => {
  const w = windowOf(a[2], "ts_regression");
  const y = full(a[0], ctx);
  const x = full(a[1], ctx);
  const { t, n } = ctx;
  const out = mat(t, n);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < t; i++) {
      const start = Math.max(0, i - w + 1);
      let sx = 0, sy = 0, sxx = 0, sxy = 0, cnt = 0;
      for (let k = start; k <= i; k++) {
        const xv = x.data[k * n + j];
        const yv = y.data[k * n + j];
        if (!Number.isFinite(xv) || !Number.isFinite(yv)) continue;
        sx += xv; sy += yv; sxx += xv * xv; sxy += xv * yv; cnt++;
      }
      if (cnt < 3) { out.data[i * n + j] = Number.NaN; continue; }
      const denom = cnt * sxx - sx * sx;
      const beta = denom !== 0 ? (cnt * sxy - sx * sy) / denom : 0;
      const alpha = (sy - beta * sx) / cnt;
      const yc = y.data[i * n + j];
      const xc = x.data[i * n + j];
      out.data[i * n + j] = Number.isFinite(yc) && Number.isFinite(xc) ? yc - (alpha + beta * xc) : Number.NaN;
    }
  return out;
}, ["regression"]);
def("decay_linear", "Time-series", "decay_linear(x, d)", "Linearly weighted moving average (most recent day gets the highest weight).", 2, 2, (a, ctx) => {
  const w = windowOf(a[1], "decay_linear");
  const x = full(a[0], ctx);
  const { t, n } = ctx;
  const out = mat(t, n);
  const weights = new Float64Array(w);
  let wsum = 0;
  for (let k = 0; k < w; k++) { weights[k] = k + 1; wsum += k + 1; }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < t; i++) {
      let acc = 0;
      let wacc = 0;
      for (let k = 0; k < w; k++) {
        const src = i - (w - 1 - k);
        if (src < 0) continue;
        const v = x.data[src * n + j];
        if (!Number.isFinite(v)) continue;
        acc += weights[k] * v;
        wacc += weights[k];
      }
      out.data[i * n + j] = wacc > 0 ? acc / wacc : Number.NaN;
    }
  return out;
}, ["decay"]);
def("ema", "Time-series", "ema(x, d)", "Exponential moving average with span d.", 2, 2, (a, ctx) => {
  const w = windowOf(a[1], "ema");
  const x = full(a[0], ctx);
  const alpha = 2 / (w + 1);
  const { t, n } = ctx;
  const out = mat(t, n);
  for (let j = 0; j < n; j++) {
    let prev = Number.NaN;
    for (let i = 0; i < t; i++) {
      const v = x.data[i * n + j];
      if (Number.isFinite(v)) prev = Number.isFinite(prev) ? alpha * v + (1 - alpha) * prev : v;
      out.data[i * n + j] = prev;
    }
  }
  return out;
});
def("count", "Time-series", "count(cond, d)", "Number of true days in the last d days.", 2, 2, (a, ctx) =>
  tsSumMat(mapMat(full(a[0], ctx), truthy), windowOf(a[1], "count"), ctx));
def("ts_backfill", "Time-series", "ts_backfill(x, d)", "Forward-fill missing values using data no older than d days.", 2, 2, (a, ctx) => {
  const w = windowOf(a[1], "ts_backfill");
  const x = full(a[0], ctx);
  const { t, n } = ctx;
  const out = mat(t, n);
  for (let j = 0; j < n; j++) {
    let last = Number.NaN;
    let age = Infinity;
    for (let i = 0; i < t; i++) {
      const v = x.data[i * n + j];
      if (Number.isFinite(v)) { last = v; age = 0; } else age++;
      out.data[i * n + j] = age <= w ? last : Number.NaN;
    }
  }
  return out;
}, ["backfill", "last_diff_value"]);

/* ═══════════════════════ T-RexSim built-in operators ═══════════════════════ */
const AT = "T-RexSim · at_" as const;
const CS = "T-RexSim · cs_" as const;
const TSX = "T-RexSim · ts_" as const;

const clamp01 = (x: number, hi = 1) => Math.max(0, Math.min(hi, x));

/* — at_ : element-wise transforms — */
def("at_nan2zero", AT, "at_nan2zero(A)", "Replace non-finite values (NaN, ±inf) with zeros.", 1, 1, un((x) => (Number.isFinite(x) ? x : 0)), [], "at_nan2zero(cs_zscore(ret5))");
def("at_signlog", AT, "at_signlog(A)", "Sign-preserving log1p transformation: sign(x)·log(1+|x|).", 1, 1, un((x) => Math.sign(x) * Math.log1p(Math.abs(x))), [], "at_signlog(net_income)");
def("at_signsqrt", AT, "at_signsqrt(A)", "Sign-preserving sqrt transformation: sign(x)·√|x|.", 1, 1, un((x) => Math.sign(x) * Math.sqrt(Math.abs(x))), [], "at_signsqrt(return_last_hour)");
def("at_zero2nan", AT, "at_zero2nan(A)", "Replace zeros with NaN (safe denominators).", 1, 1, un((x) => (x === 0 ? Number.NaN : x)), [], "(high - low) / at_zero2nan(close)");

/* — cs_ : cross-sectional (each day independently) — */
def("cs_rank", CS, "cs_rank(A)", "Cross-sectional rank every day, scaled to [1, 2] (ties share the average rank). NaN stays NaN.", 1, 1, (a, ctx) =>
  crossSectional(a[0], ctx, (vals, idx, out) => {
    rankRow(vals, idx, out);
    for (let q = 0; q < idx.length; q++) out[idx[q]] += 1;
  }), [], "cs_rank(ts_std(ret1, 10)) <= 1.5");
def("cs_zscore", CS, "cs_zscore(A)", "Center to mean 0 and standardise to sd 1 across stocks, every day.", 1, 1, (a, ctx) =>
  crossSectional(a[0], ctx, (vals, idx, out) => {
    const { mean, sd } = csMeanStd(vals);
    for (let q = 0; q < idx.length; q++) out[idx[q]] = sd > 0 ? (vals[q] - mean) / sd : 0;
  }), [], "cs_zscore(r_lev)");
def("cs_scale", CS, "cs_scale(A)", "Min-max scale the cross-section into [1, 2] every day.", 1, 1, (a, ctx) =>
  crossSectional(a[0], ctx, (vals, idx, out) => {
    let lo = Infinity;
    let hi = -Infinity;
    for (const v of vals) {
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
    const span = hi - lo;
    for (let q = 0; q < idx.length; q++) out[idx[q]] = span > 0 ? 1 + (vals[q] - lo) / span : 1.5;
  }), [], "cs_scale(cs_indneut(c_lev, industry))");
def("cs_winsor", CS, "cs_winsor(A, filter_percentile, remove_extreme)", "Clip values outside the [p, 1-p] percentiles to those percentiles; with remove_extreme=True they are set to NaN instead.", 2, 3, (a, ctx) => {
  const p = clamp01(scalarOf(a[1], "cs_winsor"), 0.49);
  const remove = a.length > 2 ? scalarOf(a[2], "cs_winsor") !== 0 : false;
  return crossSectional(a[0], ctx, (vals, idx, out) => {
    const sorted = Float64Array.from(vals).sort();
    const m = sorted.length;
    const lo = sorted[Math.floor(p * (m - 1))];
    const hi = sorted[Math.ceil((1 - p) * (m - 1))];
    for (let q = 0; q < idx.length; q++) {
      const v = vals[q];
      out[idx[q]] = v < lo ? (remove ? Number.NaN : lo) : v > hi ? (remove ? Number.NaN : hi) : v;
    }
  });
}, [], "cs_winsor(r_fh_corr, 0.02, False)");
def("cs_remove_middle", CS, "cs_remove_middle(A, filter_percentile)", "Keep only the extreme values: the middle `filter_percentile` share of the cross-section is set to NaN (0.5 keeps the top and bottom quartiles).", 2, 2, (a, ctx) => {
  const p = clamp01(scalarOf(a[1], "cs_remove_middle"));
  const lowCut = (1 - p) / 2;
  const highCut = 1 - lowCut;
  return crossSectional(a[0], ctx, (vals, idx, out) => {
    rankRow(vals, idx, out);
    for (let q = 0; q < idx.length; q++) {
      const r = out[idx[q]];
      out[idx[q]] = r <= lowCut || r >= highCut ? vals[q] : Number.NaN;
    }
  });
}, [], "cs_remove_middle(ret20, 0.6)");
def("cs_harmonic_mean", CS, "cs_harmonic_mean(A)", "Harmonic mean across all stocks every day (broadcast to every stock).", 1, 1, (a, ctx) => {
  const x = full(a[0], ctx);
  const out = mat(ctx.t, ctx.n);
  for (let i = 0; i < ctx.t; i++) {
    let s = 0;
    let c = 0;
    for (let j = 0; j < ctx.n; j++) {
      const v = x.data[i * ctx.n + j];
      if (Number.isFinite(v) && v !== 0) { s += 1 / v; c++; }
    }
    const hm = c > 0 && s !== 0 ? c / s : Number.NaN;
    for (let j = 0; j < ctx.n; j++) out.data[i * ctx.n + j] = hm;
  }
  return out;
}, [], "cs_harmonic_mean(price_to_book_ratio)");
def("cs_indneut", CS, "cs_indneut(input, grouping)", "Neutralise input against a grouping variable (industry, sector, subindustry, market): subtract each group's daily mean.", 2, 2, (a, ctx) =>
  groupOp(a, ctx, (vals, idx, out) => {
    const { mean } = csMeanStd(vals);
    for (let q = 0; q < idx.length; q++) out[idx[q]] = vals[q] - mean;
  }), [], "cs_indneut(cs_rank(r_lev), industry)");

/** Apply a per-row transform over the finite values, giving the row's long and short index sets. */
function bookRows(a: Matrix, ctx: OpContext, fn: (w: Float64Array, longs: number[], shorts: number[]) => void): Matrix {
  const x = full(a, ctx);
  const { t, n } = ctx;
  const out = mat(t, n);
  const w = new Float64Array(n);
  const longs: number[] = [];
  const shorts: number[] = [];
  for (let i = 0; i < t; i++) {
    longs.length = 0;
    shorts.length = 0;
    const base = i * n;
    for (let j = 0; j < n; j++) {
      const v = x.data[base + j];
      w[j] = v;
      if (!Number.isFinite(v)) continue;
      if (v > 0) longs.push(j);
      else if (v < 0) shorts.push(j);
    }
    fn(w, longs, shorts);
    for (let j = 0; j < n; j++) out.data[base + j] = Number.isFinite(x.data[base + j]) ? w[j] : Number.NaN;
  }
  return out;
}

const sumOver = (w: Float64Array, idx: number[]) => {
  let s = 0;
  for (const j of idx) s += Math.abs(w[j]);
  return s;
};

def("cs_booksize", CS, "cs_booksize(input, booksize)", "Scale each day so the long positions sum to +booksize and the short positions to −booksize (a booksize × booksize book).", 2, 2, (a, ctx) => {
  const size = scalarOf(a[1], "cs_booksize");
  return bookRows(a[0], ctx, (w, longs, shorts) => {
    const P = sumOver(w, longs);
    const N = sumOver(w, shorts);
    for (const j of longs) w[j] = P > 0 ? (w[j] / P) * size : 0;
    for (const j of shorts) w[j] = N > 0 ? (w[j] / N) * size : 0;
  });
}, [], "cs_booksize(alpha, 1)");
def("cs_shrink_balance", CS, "cs_shrink_balance(input)", "Compare Σ long to Σ |short| each day and shrink the larger book so both sides are equal.", 1, 1, (a, ctx) =>
  bookRows(a[0], ctx, (w, longs, shorts) => {
    const P = sumOver(w, longs);
    const N = sumOver(w, shorts);
    if (P > N && P > 0) for (const j of longs) w[j] *= N / P;
    else if (N > P && N > 0) for (const j of shorts) w[j] *= P / N;
  }), [], "cs_shrink_balance(alpha)");

/** Cap |w| ≤ limit on one side whose magnitudes sum to 1, redistributing the excess to uncapped names. */
function capSide(w: Float64Array, idx: number[], limit: number): void {
  const m = idx.length;
  if (!m) return;
  if (limit * m <= 1 + 1e-12) {
    for (const j of idx) w[j] = 1 / m;
    return;
  }
  const capped = new Set<number>();
  for (let iter = 0; iter < 60; iter++) {
    let free = 0;
    for (const j of idx) if (!capped.has(j)) free += w[j];
    if (free <= 0) break;
    const scale = (1 - limit * capped.size) / free;
    let again = false;
    for (const j of idx) {
      if (capped.has(j)) continue;
      w[j] *= scale;
      if (w[j] > limit + 1e-12) { capped.add(j); again = true; }
    }
    for (const j of capped) w[j] = limit;
    if (!again) break;
  }
}

def("cs_poslimit", CS, "cs_poslimit(input, pos_limit)", "Upper-bound the allocation to any single stock: each side is normalised to 1 and no |weight| may exceed pos_limit (excess is redistributed).", 2, 2, (a, ctx) => {
  const limit = scalarOf(a[1], "cs_poslimit");
  return bookRows(a[0], ctx, (w, longs, shorts) => {
    const P = sumOver(w, longs);
    const N = sumOver(w, shorts);
    for (const j of longs) w[j] = P > 0 ? w[j] / P : 0;
    for (const j of shorts) w[j] = N > 0 ? -w[j] / N : 0;
    capSide(w, longs, limit);
    // shorts are stored as magnitudes while capping, then re-signed
    const mags = new Float64Array(w.length);
    for (const j of shorts) mags[j] = w[j];
    capSide(mags, shorts, limit);
    for (const j of shorts) w[j] = -mags[j];
  });
}, [], "cs_poslimit(alpha, 0.01)");

def("cs_factorneut", CS, "cs_factorneut(input, [f1, f2], int_factors=[g1])", "Residual of a daily cross-sectional regression of input on style factors. `int_factors` are categorical (integer) factors removed by group-demeaning first.", 2, 2, (a, ctx) => {
  const y = full(a[0], ctx);
  const fac = (a[1].list ?? [a[1]]).map((m) => full(m, ctx));
  const kwi = ctx.kw?.int_factors;
  const ints = kwi ? (kwi.list ?? [kwi]).map((m) => full(m, ctx)) : [];
  const { t, n } = ctx;
  const K = fac.length;
  const out = mat(t, n);
  const idx: number[] = [];
  const yv = new Float64Array(n);
  const X = fac.map(() => new Float64Array(n));
  const demean = (arr: Float64Array) => {
    let s = 0;
    for (const j of idx) s += arr[j];
    const mean = s / idx.length;
    for (const j of idx) arr[j] -= mean;
  };
  const groupDemean = (arr: Float64Array, g: Matrix, base: number) => {
    const sums = new Map<number, [number, number]>();
    for (const j of idx) {
      const key = Math.round(g.data[base + j]);
      const cur = sums.get(key);
      if (cur) { cur[0] += arr[j]; cur[1]++; } else sums.set(key, [arr[j], 1]);
    }
    for (const j of idx) {
      const cur = sums.get(Math.round(g.data[base + j]))!;
      arr[j] -= cur[0] / cur[1];
    }
  };
  for (let i = 0; i < t; i++) {
    const base = i * n;
    idx.length = 0;
    for (let j = 0; j < n; j++) {
      if (!Number.isFinite(y.data[base + j])) continue;
      if (ints.some((g) => !Number.isFinite(g.data[base + j]))) continue;
      idx.push(j);
    }
    if (idx.length < K + 5) continue;
    for (const j of idx) yv[j] = y.data[base + j];
    const keep: number[] = [];
    for (let k = 0; k < K; k++) {
      let s = 0;
      let c = 0;
      for (const j of idx) {
        const v = fac[k].data[base + j];
        if (Number.isFinite(v)) { s += v; c++; }
      }
      if (c < Math.max(5, idx.length * 0.2)) continue; // factor not observed today → drop
      const mean = s / c;
      for (const j of idx) {
        const v = fac[k].data[base + j];
        X[k][j] = Number.isFinite(v) ? v : mean; // unknown exposure → average exposure
      }
      keep.push(k);
    }
    demean(yv);
    for (const g of ints) groupDemean(yv, g, base);
    const cols: Float64Array[] = [];
    for (const k of keep) {
      demean(X[k]);
      for (const g of ints) groupDemean(X[k], g, base);
      let ss = 0;
      for (const j of idx) ss += X[k][j] * X[k][j];
      const sd = Math.sqrt(ss / idx.length);
      if (!(sd > 1e-12)) continue;
      for (const j of idx) X[k][j] /= sd;
      cols.push(X[k]);
    }
    const m = cols.length;
    const beta = new Float64Array(m);
    if (m > 0) {
      const A: number[][] = Array.from({ length: m }, () => new Array(m + 1).fill(0));
      for (let p = 0; p < m; p++) {
        for (let q = p; q < m; q++) {
          let s = 0;
          for (const j of idx) s += cols[p][j] * cols[q][j];
          A[p][q] = s;
          A[q][p] = s;
        }
        let s = 0;
        for (const j of idx) s += cols[p][j] * yv[j];
        A[p][m] = s;
        A[p][p] += 1e-9 * idx.length;
      }
      for (let c = 0; c < m; c++) {
        let piv = c;
        for (let r = c + 1; r < m; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
        [A[c], A[piv]] = [A[piv], A[c]];
        const d = A[c][c] || 1e-12;
        for (let r = c + 1; r < m; r++) {
          const f = A[r][c] / d;
          if (f !== 0) for (let q = c; q <= m; q++) A[r][q] -= f * A[c][q];
        }
      }
      for (let r = m - 1; r >= 0; r--) {
        let s = A[r][m];
        for (let q = r + 1; q < m; q++) s -= A[r][q] * beta[q];
        beta[r] = s / (A[r][r] || 1e-12);
      }
    }
    for (const j of idx) {
      let fit = 0;
      for (let p = 0; p < m; p++) fit += beta[p] * cols[p][j];
      out.data[base + j] = yv[j] - fit;
    }
  }
  return out;
}, [], "cs_factorneut(core, [x_cg_debt, x_fh_mom], int_factors=[industry])");

/* — ts_ : per-stock time-series — */
function tsExtreme(x: Matrix, w: number, ctx: OpContext, isMax: boolean): Matrix {
  const { t, n } = ctx;
  const out = mat(t, n);
  const dq = new Int32Array(t);
  for (let j = 0; j < n; j++) {
    let head = 0;
    let tail = 0;
    for (let i = 0; i < t; i++) {
      const v = x.data[i * n + j];
      if (Number.isFinite(v)) {
        while (tail > head) {
          const last = x.data[dq[tail - 1] * n + j];
          if (isMax ? last <= v : last >= v) tail--;
          else break;
        }
        dq[tail++] = i;
      }
      while (tail > head && dq[head] <= i - w) head++;
      out.data[i * n + j] = tail > head ? x.data[dq[head] * n + j] : Number.NaN;
    }
  }
  return out;
}

def("ts_max", TSX, "ts_max(A, days)", "Maximum over the past `days` (NaN-skipping).", 2, 2, (a, ctx) => tsExtreme(full(a[0], ctx), windowOf(a[1], "ts_max"), ctx, true), [], "ts_max(r_ret1, 250)");
def("ts_min", TSX, "ts_min(A, days)", "Minimum over the past `days` (NaN-skipping).", 2, 2, (a, ctx) => tsExtreme(full(a[0], ctx), windowOf(a[1], "ts_min"), ctx, false), [], "ts_min(low, 22)");
def("ts_rank", TSX, "ts_rank(A, days)", "Rank of today's value among the past `days` values, scaled to [1, 2] like cs_rank.", 2, 2, (a, ctx) => {
  const w = windowOf(a[1], "ts_rank");
  const out = rollingNaive(full(a[0], ctx), w, ctx, (vals, cnt) => {
    const last = vals[cnt - 1];
    let below = 0;
    let equal = 0;
    for (let k = 0; k < cnt; k++) {
      if (vals[k] < last) below++;
      else if (vals[k] === last) equal++;
    }
    return 1 + (cnt > 1 ? (below + 0.5 * equal) / cnt : 0.5);
  });
  // rollingNaive gathers finite values only, so today's value is last only when it is finite
  const x = full(a[0], ctx);
  for (let k = 0; k < out.data.length; k++) if (!Number.isFinite(x.data[k])) out.data[k] = Number.NaN;
  return out;
}, [], "ts_rank(cash_from_operations / mktcap, 30)");
def("ts_fill", TSX, "ts_fill(A)", "Forward-fill missing values with the last observation (no limit).", 1, 1, (a, ctx) => {
  const x = full(a[0], ctx);
  const { t, n } = ctx;
  const out = mat(t, n);
  for (let j = 0; j < n; j++) {
    let last = Number.NaN;
    for (let i = 0; i < t; i++) {
      const v = x.data[i * n + j];
      if (Number.isFinite(v)) last = v;
      out.data[i * n + j] = last;
    }
  }
  return out;
}, [], "ts_fill(total_debt)");
def("ts_diff", TSX, "ts_diff(A, n)", "n-th discrete difference along time (n = 1 → x[t] − x[t−1]; n = 2 → the difference of that, …).", 2, 2, (a, ctx) => {
  const order = Math.min(10, windowOf(a[1], "ts_diff"));
  let cur = full(a[0], ctx);
  const { t, n } = ctx;
  for (let k = 0; k < order; k++) {
    const next = mat(t, n);
    for (let i = 1; i < t; i++) for (let j = 0; j < n; j++) next.data[i * n + j] = cur.data[i * n + j] - cur.data[(i - 1) * n + j];
    cur = next;
  }
  return cur;
}, [], "ts_diff(volume_first_hour, 1)");
def("ts_norm", TSX, "ts_norm(A, days)", "Center data on its average over the past `days`: A − ts_mean(A, days).", 2, 2, (a, ctx) => {
  const x = full(a[0], ctx);
  return zip(x, tsMeanMat(x, windowOf(a[1], "ts_norm"), ctx), (p, q) => p - q);
}, [], "ts_norm(ts_fill(asset_to_equity_ratio), 250)");
def("ts_std_normalized", TSX, "ts_std_normalized(A, days)", "Standardise today's value by its past-`days` standard deviation: A / ts_std(A, days).", 2, 2, (a, ctx) => {
  const x = full(a[0], ctx);
  return zip(x, tsStdMat(x, windowOf(a[1], "ts_std_normalized"), ctx), (p, q) => (q > 0 ? p / q : Number.NaN));
}, [], "ts_std_normalized(volume, 63)");
def("ts_mean_exp", TSX, "ts_mean_exp(A, days, exp_factor)", "Exponentially weighted average over the past `days`: weights (1 − exp_factor)^k for k days ago, NaN-aware.", 3, 3, (a, ctx) => {
  const w = windowOf(a[1], "ts_mean_exp");
  const f = scalarOf(a[2], "ts_mean_exp");
  const decay = Math.max(0, 1 - f);
  const x = full(a[0], ctx);
  const { t, n } = ctx;
  const out = mat(t, n);
  const wt = new Float64Array(w);
  for (let k = 0; k < w; k++) wt[k] = Math.pow(decay, k);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < t; i++) {
      let acc = 0;
      let wacc = 0;
      const lim = Math.min(w - 1, i);
      for (let k = 0; k <= lim; k++) {
        const v = x.data[(i - k) * n + j];
        if (Number.isFinite(v)) { acc += wt[k] * v; wacc += wt[k]; }
      }
      out.data[i * n + j] = wacc > 0 ? acc / wacc : Number.NaN;
    }
  }
  return out;
}, [], "ts_mean_exp(r_ff, 3, 0.50)");
def("ts_harmonic_mean", TSX, "ts_harmonic_mean(A, days)", "Harmonic mean of the finite, non-zero values in the past `days`.", 2, 2, (a, ctx) => {
  const w = windowOf(a[1], "ts_harmonic_mean");
  const x = full(a[0], ctx);
  const inv = mapMat(x, (v) => (Number.isFinite(v) && v !== 0 ? 1 / v : Number.NaN));
  const sumInv = tsSumMat(inv, w, ctx);
  const cnt = tsSumMat(mapMat(inv, (v) => (Number.isFinite(v) ? 1 : 0)), w, ctx);
  return zip(cnt, sumInv, (c, s) => (c > 0 && Number.isFinite(s) && s !== 0 ? c / s : Number.NaN));
}, [], "ts_harmonic_mean(price_to_sales_ratio, 21)");

// aliases / category relabelling so the docs group every T-RexSim built-in together
OPS.find((o) => o.name === "ts_skewness")!.aliases.push("ts_skew");
const TREX_TS = new Set(["ts_delay", "ts_mean", "ts_median", "ts_std", "ts_sum", "ts_zscore", "ts_skewness", "ts_correlation"]);
for (const op of OPS) if (TREX_TS.has(op.name)) op.category = TSX;

/* — Data conveniences — */
def("adv", "Data", "adv(d)", "Average daily volume over the last d days.", 1, 1, (a, ctx) =>
  tsMeanMat(full(ctx.getVar("volume"), ctx), windowOf(a[0], "adv"), ctx), [], "volume / adv(20)");
def("cap", "Data", "cap()", "Market capitalisation (alias of mktcap).", 0, 0, (_a, ctx) => full(ctx.getVar("mktcap"), ctx));
def("returns", "Data", "returns()", "One-day returns (alias of ret1).", 0, 0, (_a, ctx) => full(ctx.getVar("ret1"), ctx));
def("constant", "Data", "constant(x)", "Materialise a scalar across the whole panel.", 1, 1, (a, ctx) => full(a[0], ctx));

export const OPERATORS: OpDef[] = OPS;

export const OP_BY_NAME: Map<string, OpDef> = (() => {
  const m = new Map<string, OpDef>();
  for (const op of OPS) {
    m.set(op.name, op);
    for (const alias of op.aliases) if (!m.has(alias)) m.set(alias, op);
  }
  return m;
})();

export const FUNCTION_NAMES: Set<string> = new Set(OP_BY_NAME.keys());

export const OP_CATEGORIES: OpCategory[] = ["T-RexSim · at_", "T-RexSim · cs_", "T-RexSim · ts_", "Math", "Logic", "Cross-sectional", "Time-series", "Group", "Data"];
