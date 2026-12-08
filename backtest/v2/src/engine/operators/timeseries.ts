import { EvalContext, OperatorSpec, Series, Value, minPeriods, nanSeries, toSeries } from "./types";

/**
 * Time-series operators.
 *
 * Conventions (apply to every ts_* operator):
 *  - Operate per security along the date axis in chronological order.
 *  - Window `d` at date t covers rows [t-d+1, t] — current row inclusive,
 *    strictly backward-looking (no future data is ever touched).
 *  - Warm-up: rows t < d-1 are NaN (the full window does not exist yet).
 *  - NaN cells inside the window are ignored; the result is NaN unless at
 *    least ceil(d/2) valid observations are present (≥2 for std/corr/cov).
 *  - Variance/covariance use the sample (ddof=1) estimator.
 */

const WIN = { name: "d", type: "window" as const, doc: "Lookback window in trading days (integer ≥ 1)." };

function win(v: Value): number {
  const d = typeof v === "number" ? v : NaN;
  if (!Number.isInteger(d) || d < 1) throw new Error("window must be a positive integer");
  return d;
}

/** Generic per-security rolling apply with the window values gathered into a buffer. */
function rollingApply(
  ctx: EvalContext,
  x: Series,
  d: number,
  fn: (vals: Float64Array, count: number, current: number, offsets: Int32Array) => number,
  minValid = minPeriods(d),
): Series {
  const { T, N } = ctx;
  const out = nanSeries(ctx);
  const buf = new Float64Array(d);
  const off = new Int32Array(d); // age of each valid obs (0 = today)
  for (let i = 0; i < N; i++) {
    for (let t = d - 1; t < T; t++) {
      let c = 0;
      for (let j = 0; j < d; j++) {
        const v = x[(t - j) * N + i];
        if (v === v) {
          buf[c] = v;
          off[c] = j;
          c++;
        }
      }
      if (c >= minValid) out[t * N + i] = fn(buf, c, x[t * N + i], off);
    }
  }
  return out;
}

function sumOf(b: Float64Array, c: number) {
  let s = 0;
  for (let k = 0; k < c; k++) s += b[k];
  return s;
}
function stdOf(b: Float64Array, c: number) {
  if (c < 2) return NaN;
  const m = sumOf(b, c) / c;
  let ss = 0;
  for (let k = 0; k < c; k++) ss += (b[k] - m) * (b[k] - m);
  return Math.sqrt(ss / (c - 1));
}

export const ts_mean: OperatorSpec = {
  name: "ts_mean",
  category: "time-series",
  args: [{ name: "x", type: "series" }, WIN],
  returns: "series",
  summary: "Rolling mean over the last d days.",
  semantics: "mean of valid values in [t-d+1, t]; NaN during warm-up or if fewer than ceil(d/2) valid obs.",
  example: "ts_mean(ret1, 5)",
  impl: (ctx, [x, d]) => rollingApply(ctx, toSeries(ctx, x), win(d), (b, c) => sumOf(b, c) / c),
};

export const ts_sum: OperatorSpec = {
  name: "ts_sum",
  category: "time-series",
  args: [{ name: "x", type: "series" }, WIN],
  returns: "series",
  summary: "Rolling sum over the last d days.",
  semantics: "sum of valid values in the window (NaNs skipped); NaN during warm-up or if fewer than ceil(d/2) valid obs.",
  impl: (ctx, [x, d]) => rollingApply(ctx, toSeries(ctx, x), win(d), (b, c) => sumOf(b, c)),
};

export const ts_std: OperatorSpec = {
  name: "ts_std",
  category: "time-series",
  args: [{ name: "x", type: "series" }, WIN],
  returns: "series",
  summary: "Rolling sample standard deviation (ddof=1).",
  semantics: "sqrt(sum((x-mean)^2)/(n-1)) over valid obs; NaN if n<2 or n<ceil(d/2).",
  impl: (ctx, [x, d]) => rollingApply(ctx, toSeries(ctx, x), win(d), (b, c) => stdOf(b, c), Math.max(2, minPeriods(win(d)))),
};

export const ts_min: OperatorSpec = {
  name: "ts_min",
  category: "time-series",
  args: [{ name: "x", type: "series" }, WIN],
  returns: "series",
  summary: "Rolling minimum.",
  semantics: "min over valid obs in the window; NaN during warm-up or if fewer than ceil(d/2) valid obs.",
  impl: (ctx, [x, d]) =>
    rollingApply(ctx, toSeries(ctx, x), win(d), (b, c) => {
      let m = Infinity;
      for (let k = 0; k < c; k++) if (b[k] < m) m = b[k];
      return m;
    }),
};

export const ts_max: OperatorSpec = {
  name: "ts_max",
  category: "time-series",
  args: [{ name: "x", type: "series" }, WIN],
  returns: "series",
  summary: "Rolling maximum.",
  semantics: "max over valid obs in the window; NaN during warm-up or if fewer than ceil(d/2) valid obs.",
  impl: (ctx, [x, d]) =>
    rollingApply(ctx, toSeries(ctx, x), win(d), (b, c) => {
      let m = -Infinity;
      for (let k = 0; k < c; k++) if (b[k] > m) m = b[k];
      return m;
    }),
};

export const ts_rank: OperatorSpec = {
  name: "ts_rank",
  category: "time-series",
  args: [{ name: "x", type: "series" }, WIN],
  returns: "series",
  summary: "Rank of today's value within its own trailing window, scaled to [0,1].",
  semantics: "(#window values < x_t + 0.5·#ties excluding self)/(n-1); NaN if x_t is NaN or n<2.",
  impl: (ctx, [x, d]) =>
    rollingApply(
      ctx,
      toSeries(ctx, x),
      win(d),
      (b, c, cur) => {
        if (cur !== cur || c < 2) return NaN;
        let less = 0;
        let ties = -1; // exclude self
        for (let k = 0; k < c; k++) {
          if (b[k] < cur) less++;
          else if (b[k] === cur) ties++;
        }
        return (less + 0.5 * ties) / (c - 1);
      },
      Math.max(2, minPeriods(win(d))),
    ),
};

export const ts_zscore: OperatorSpec = {
  name: "ts_zscore",
  category: "time-series",
  args: [{ name: "x", type: "series" }, WIN],
  returns: "series",
  summary: "(x - rolling mean) / rolling std.",
  semantics: "uses ts_mean and ts_std conventions; NaN when std is 0 or NaN.",
  impl: (ctx, [x, d]) =>
    rollingApply(
      ctx,
      toSeries(ctx, x),
      win(d),
      (b, c, cur) => {
        const s = stdOf(b, c);
        if (!(s > 0) || cur !== cur) return NaN;
        return (cur - sumOf(b, c) / c) / s;
      },
      Math.max(2, minPeriods(win(d))),
    ),
};

function pairwise(ctx: EvalContext, x: Series, y: Series, d: number, fn: (sxy: number, sxx: number, syy: number, n: number) => number): Series {
  const { T, N } = ctx;
  const out = nanSeries(ctx);
  const minValid = Math.max(2, minPeriods(d));
  for (let i = 0; i < N; i++) {
    for (let t = d - 1; t < T; t++) {
      let n = 0,
        sx = 0,
        sy = 0;
      for (let j = 0; j < d; j++) {
        const k = (t - j) * N + i;
        const a = x[k],
          b = y[k];
        if (a === a && b === b) {
          n++;
          sx += a;
          sy += b;
        }
      }
      if (n < minValid) continue;
      const mx = sx / n,
        my = sy / n;
      let sxy = 0,
        sxx = 0,
        syy = 0;
      for (let j = 0; j < d; j++) {
        const k = (t - j) * N + i;
        const a = x[k],
          b = y[k];
        if (a === a && b === b) {
          sxy += (a - mx) * (b - my);
          sxx += (a - mx) * (a - mx);
          syy += (b - my) * (b - my);
        }
      }
      out[t * N + i] = fn(sxy, sxx, syy, n);
    }
  }
  return out;
}

export const ts_corr: OperatorSpec = {
  name: "ts_corr",
  category: "time-series",
  args: [{ name: "x", type: "series" }, { name: "y", type: "series" }, WIN],
  returns: "series",
  summary: "Rolling Pearson correlation of x and y.",
  semantics: "computed over rows where both x and y are valid; NaN if n<2, n<ceil(d/2) or either variance is 0.",
  impl: (ctx, [x, y, d]) =>
    pairwise(ctx, toSeries(ctx, x), toSeries(ctx, y), win(d), (sxy, sxx, syy) => (sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : NaN)),
};

export const ts_covariance: OperatorSpec = {
  name: "ts_covariance",
  category: "time-series",
  args: [{ name: "x", type: "series" }, { name: "y", type: "series" }, WIN],
  returns: "series",
  summary: "Rolling sample covariance (ddof=1) of x and y.",
  semantics: "sum((x-mx)(y-my))/(n-1) over rows where both valid; NaN if n<2 or n<ceil(d/2).",
  impl: (ctx, [x, y, d]) => pairwise(ctx, toSeries(ctx, x), toSeries(ctx, y), win(d), (sxy, _a, _b, n) => sxy / (n - 1)),
};

export const ts_delay: OperatorSpec = {
  name: "ts_delay",
  category: "time-series",
  args: [{ name: "x", type: "series" }, WIN],
  returns: "series",
  summary: "Value d days ago: x[t-d].",
  semantics: "NaN for t<d. No NaN skipping — the exact row t-d is returned.",
  impl: (ctx, [xv, dv]) => {
    const x = toSeries(ctx, xv);
    const d = win(dv);
    const { T, N } = ctx;
    const out = nanSeries(ctx);
    if (d < T) out.set(x.subarray(0, (T - d) * N), d * N);
    return out;
  },
};

export const ts_delta: OperatorSpec = {
  name: "ts_delta",
  category: "time-series",
  args: [{ name: "x", type: "series" }, WIN],
  returns: "series",
  summary: "Change over d days: x[t] - x[t-d].",
  semantics: "NaN when either x[t] or x[t-d] is NaN or t<d.",
  impl: (ctx, [xv, dv]) => {
    const x = toSeries(ctx, xv);
    const d = win(dv);
    const { T, N } = ctx;
    const out = nanSeries(ctx);
    for (let k = d * N; k < T * N; k++) out[k] = x[k] - x[k - d * N];
    return out;
  },
};

export const ts_argmax: OperatorSpec = {
  name: "ts_argmax",
  category: "time-series",
  args: [{ name: "x", type: "series" }, WIN],
  returns: "series",
  summary: "Days since the window maximum (0 = today, d-1 = oldest row).",
  semantics: "age of the first (most recent) occurrence of the max among valid obs; NaN during warm-up or if fewer than ceil(d/2) valid obs.",
  impl: (ctx, [x, d]) =>
    rollingApply(ctx, toSeries(ctx, x), win(d), (b, c, _cur, off) => {
      let m = -Infinity,
        a = NaN;
      for (let k = 0; k < c; k++)
        if (b[k] > m) {
          m = b[k];
          a = off[k];
        }
      return a;
    }),
};

export const ts_argmin: OperatorSpec = {
  name: "ts_argmin",
  category: "time-series",
  args: [{ name: "x", type: "series" }, WIN],
  returns: "series",
  summary: "Days since the window minimum (0 = today, d-1 = oldest row).",
  semantics: "age of the most recent occurrence of the min among valid obs; NaN during warm-up or if fewer than ceil(d/2) valid obs.",
  impl: (ctx, [x, d]) =>
    rollingApply(ctx, toSeries(ctx, x), win(d), (b, c, _cur, off) => {
      let m = Infinity,
        a = NaN;
      for (let k = 0; k < c; k++)
        if (b[k] < m) {
          m = b[k];
          a = off[k];
        }
      return a;
    }),
};

export const ts_norm: OperatorSpec = {
  name: "ts_norm",
  category: "time-series",
  args: [{ name: "x", type: "series" }, WIN],
  returns: "series",
  summary: "Min-max normalisation of today's value within its trailing window → [0,1].",
  semantics: "(x_t - min)/(max - min) over valid window obs; NaN when max==min, x_t is NaN, or warm-up. (Assumption: TREXSIM ts_norm semantics not independently verified.)",
  impl: (ctx, [x, d]) =>
    rollingApply(ctx, toSeries(ctx, x), win(d), (b, c, cur) => {
      if (cur !== cur) return NaN;
      let lo = Infinity,
        hi = -Infinity;
      for (let k = 0; k < c; k++) {
        if (b[k] < lo) lo = b[k];
        if (b[k] > hi) hi = b[k];
      }
      return hi > lo ? (cur - lo) / (hi - lo) : NaN;
    }),
};

export const ts_fill: OperatorSpec = {
  name: "ts_fill",
  category: "time-series",
  args: [{ name: "x", type: "series" }, { ...WIN, doc: "Maximum number of days a value may be carried forward." }],
  returns: "series",
  summary: "Forward-fill missing values using the last valid observation (at most d days old).",
  semantics: "if x_t is NaN, use the most recent valid x_{t-j} with 1≤j≤d; otherwise NaN. Never uses future rows.",
  impl: (ctx, [xv, dv]) => {
    const x = toSeries(ctx, xv);
    const d = win(dv);
    const { T, N } = ctx;
    const out = new Float64Array(x);
    for (let i = 0; i < N; i++) {
      let lastT = -Infinity;
      let lastV = NaN;
      for (let t = 0; t < T; t++) {
        const k = t * N + i;
        if (x[k] === x[k]) {
          lastT = t;
          lastV = x[k];
        } else if (t - lastT <= d) out[k] = lastV;
      }
    }
    return out;
  },
};

export const ts_decay_linear: OperatorSpec = {
  name: "ts_decay_linear",
  category: "time-series",
  args: [{ name: "x", type: "series" }, WIN],
  returns: "series",
  summary: "Linearly-decayed weighted average, weights d, d-1, …, 1 (today heaviest).",
  semantics: "sum(w_j x_{t-j})/sum(w_j) over valid obs with w_j = d-j; NaN during warm-up or if fewer than ceil(d/2) valid obs.",
  impl: (ctx, [x, dv]) => {
    const d = win(dv);
    return rollingApply(ctx, toSeries(ctx, x), d, (b, c, _cur, off) => {
      let num = 0,
        den = 0;
      for (let k = 0; k < c; k++) {
        const w = d - off[k];
        num += w * b[k];
        den += w;
      }
      return den > 0 ? num / den : NaN;
    });
  },
};

export const ts_mean_exp: OperatorSpec = {
  name: "ts_mean_exp",
  category: "time-series",
  args: [{ name: "x", type: "series" }, WIN, { name: "halflife", type: "scalar", optional: true, doc: "Half-life in days (default d/2)." }],
  returns: "series",
  summary: "Exponentially-weighted mean over a trailing window of d days.",
  semantics: "weights w_j = 0.5^(j/halflife), j = age in days, normalised over valid obs in the window; NaN during warm-up or if fewer than ceil(d/2) valid obs.",
  impl: (ctx, [x, dv, hl]) => {
    const d = win(dv);
    const halflife = typeof hl === "number" && hl > 0 ? hl : d / 2;
    return rollingApply(ctx, toSeries(ctx, x), d, (b, c, _cur, off) => {
      let num = 0,
        den = 0;
      for (let k = 0; k < c; k++) {
        const w = Math.pow(0.5, off[k] / halflife);
        num += w * b[k];
        den += w;
      }
      return den > 0 ? num / den : NaN;
    });
  },
};

export const TS_OPERATORS: OperatorSpec[] = [
  ts_mean,
  ts_std,
  ts_sum,
  ts_min,
  ts_max,
  ts_rank,
  ts_zscore,
  ts_corr,
  ts_covariance,
  ts_delta,
  ts_delay,
  ts_argmax,
  ts_argmin,
  ts_norm,
  ts_fill,
  ts_decay_linear,
  ts_mean_exp,
];
