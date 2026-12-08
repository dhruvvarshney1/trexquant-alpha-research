import { EvalContext, OperatorSpec, Series, nanSeries, toSeries } from "./types";

/**
 * Cross-sectional operators.
 *
 * Conventions: each operator processes one date (row of N securities) at a
 * time and only uses that row — never other dates. NaN inputs are excluded
 * from statistics and remain NaN in the output.
 */

/** Average-tie ranks scaled to [0,1] for one row. Writes into out. */
export function rankRow(x: Series, out: Series, start: number, N: number) {
  const idx: number[] = [];
  for (let i = 0; i < N; i++) if (x[start + i] === x[start + i]) idx.push(i);
  const n = idx.length;
  if (n < 2) {
    for (const i of idx) out[start + i] = NaN;
    return;
  }
  idx.sort((a, b) => x[start + a] - x[start + b]);
  let p = 0;
  while (p < n) {
    let q = p;
    while (q + 1 < n && x[start + idx[q + 1]] === x[start + idx[p]]) q++;
    const avg = (p + q) / 2; // 0-based average rank
    for (let r = p; r <= q; r++) out[start + idx[r]] = avg / (n - 1);
    p = q + 1;
  }
}

function perRow(ctx: EvalContext, x: Series, fn: (start: number, out: Series) => void): Series {
  const out = nanSeries(ctx);
  for (let t = 0; t < ctx.T; t++) fn(t * ctx.N, out);
  return out;
}

function rowMoments(x: Series, start: number, N: number) {
  let n = 0,
    s = 0;
  for (let i = 0; i < N; i++) {
    const v = x[start + i];
    if (v === v) {
      n++;
      s += v;
    }
  }
  const mean = n ? s / n : NaN;
  let ss = 0;
  for (let i = 0; i < N; i++) {
    const v = x[start + i];
    if (v === v) ss += (v - mean) * (v - mean);
  }
  const std = n > 1 ? Math.sqrt(ss / (n - 1)) : NaN;
  return { n, mean, std };
}

export const cs_rank: OperatorSpec = {
  name: "cs_rank",
  category: "cross-sectional",
  args: [{ name: "x", type: "series" }],
  returns: "series",
  summary: "Cross-sectional rank on each date, scaled to [0,1] (0 = smallest).",
  semantics: "average ranks for ties, (rank-1)/(n-1) with n = valid securities on the date; NaN if n<2.",
  example: "cs_rank(-ret5)",
  impl: (ctx, [xv]) => {
    const x = toSeries(ctx, xv);
    return perRow(ctx, x, (s, out) => rankRow(x, out, s, ctx.N));
  },
};

export const cs_zscore: OperatorSpec = {
  name: "cs_zscore",
  category: "cross-sectional",
  args: [{ name: "x", type: "series" }],
  returns: "series",
  summary: "Cross-sectional z-score: (x - mean)/std per date.",
  semantics: "sample std (ddof=1) over valid securities; NaN if n<2 or std==0.",
  impl: (ctx, [xv]) => {
    const x = toSeries(ctx, xv);
    return perRow(ctx, x, (s, out) => {
      const { n, mean, std } = rowMoments(x, s, ctx.N);
      if (n < 2 || !(std > 0)) return;
      for (let i = 0; i < ctx.N; i++) out[s + i] = (x[s + i] - mean) / std;
    });
  },
};

export const cs_demean: OperatorSpec = {
  name: "cs_demean",
  category: "cross-sectional",
  args: [{ name: "x", type: "series" }],
  returns: "series",
  summary: "Subtract the cross-sectional mean on each date.",
  semantics: "x - mean(valid x on date); NaN stays NaN.",
  impl: (ctx, [xv]) => {
    const x = toSeries(ctx, xv);
    return perRow(ctx, x, (s, out) => {
      const { n, mean } = rowMoments(x, s, ctx.N);
      if (!n) return;
      for (let i = 0; i < ctx.N; i++) out[s + i] = x[s + i] - mean;
    });
  },
};

export const cs_scale: OperatorSpec = {
  name: "cs_scale",
  category: "cross-sectional",
  args: [
    { name: "x", type: "series" },
    { name: "target", type: "scalar", optional: true, default: 1, doc: "Target gross: sum(|x|) after scaling." },
  ],
  returns: "series",
  summary: "Scale each date so that sum(|x|) = target (default 1).",
  semantics: "x * target / sum(|x|) over valid securities; NaN for the whole row if sum(|x|)==0.",
  example: "cs_scale(cs_indneut(reversal, industry))",
  impl: (ctx, [xv, tv]) => {
    const x = toSeries(ctx, xv);
    const target = typeof tv === "number" ? tv : 1;
    return perRow(ctx, x, (s, out) => {
      let g = 0;
      for (let i = 0; i < ctx.N; i++) {
        const v = x[s + i];
        if (v === v) g += Math.abs(v);
      }
      if (!(g > 0)) return;
      for (let i = 0; i < ctx.N; i++) out[s + i] = (x[s + i] * target) / g;
    });
  },
};

export const cs_winsor: OperatorSpec = {
  name: "cs_winsor",
  category: "cross-sectional",
  args: [
    { name: "x", type: "series" },
    { name: "k", type: "scalar", optional: true, default: 3, doc: "Clip at mean ± k·std (default 3)." },
  ],
  returns: "series",
  summary: "Winsorise each date at mean ± k standard deviations.",
  semantics: "clip(x, mean-k·std, mean+k·std) with sample std; rows with n<2 or std==0 pass through unchanged.",
  impl: (ctx, [xv, kv]) => {
    const x = toSeries(ctx, xv);
    const k = typeof kv === "number" ? kv : 3;
    return perRow(ctx, x, (s, out) => {
      const { n, mean, std } = rowMoments(x, s, ctx.N);
      if (n < 2 || !(std > 0)) {
        for (let i = 0; i < ctx.N; i++) out[s + i] = x[s + i];
        return;
      }
      const lo = mean - k * std,
        hi = mean + k * std;
      for (let i = 0; i < ctx.N; i++) {
        const v = x[s + i];
        out[s + i] = v < lo ? lo : v > hi ? hi : v;
      }
    });
  },
};

export const cs_indneut: OperatorSpec = {
  name: "cs_indneut",
  category: "cross-sectional",
  args: [
    { name: "x", type: "series" },
    { name: "group", type: "group", doc: "Classification series, e.g. sector / industry / subindustry." },
  ],
  returns: "series",
  summary: "Group-neutralise: subtract the group mean of x on each date.",
  semantics: "x - mean(x | group) per date using valid x with valid group codes; NaN when x or group is NaN.",
  example: "cs_indneut(reversal, industry)",
  impl: (ctx, [xv, gv]) => {
    const x = toSeries(ctx, xv);
    const g = toSeries(ctx, gv);
    const sums = new Map<number, { s: number; n: number }>();
    return perRow(ctx, x, (s, out) => {
      sums.clear();
      for (let i = 0; i < ctx.N; i++) {
        const v = x[s + i],
          gg = g[s + i];
        if (v === v && gg === gg) {
          const e = sums.get(gg);
          if (e) {
            e.s += v;
            e.n++;
          } else sums.set(gg, { s: v, n: 1 });
        }
      }
      for (let i = 0; i < ctx.N; i++) {
        const v = x[s + i],
          gg = g[s + i];
        if (v === v && gg === gg) out[s + i] = v - sums.get(gg)!.s / sums.get(gg)!.n;
      }
    });
  },
};

export const cs_factorneut: OperatorSpec = {
  name: "cs_factorneut",
  category: "cross-sectional",
  args: [
    { name: "x", type: "series" },
    { name: "factor", type: "series", doc: "Continuous exposure to neutralise against, e.g. log(mktcap)." },
  ],
  returns: "series",
  summary: "Residual of the per-date OLS regression of x on [1, factor].",
  semantics: "x - (a + b·factor), fitted each date on securities with both valid; NaN if n<3 or var(factor)==0.",
  example: "cs_factorneut(alpha, log(mktcap))",
  impl: (ctx, [xv, fv]) => {
    const x = toSeries(ctx, xv);
    const f = toSeries(ctx, fv);
    return perRow(ctx, x, (s, out) => {
      let n = 0,
        sx = 0,
        sf = 0;
      for (let i = 0; i < ctx.N; i++) {
        const a = x[s + i],
          b = f[s + i];
        if (a === a && b === b) {
          n++;
          sx += a;
          sf += b;
        }
      }
      if (n < 3) return;
      const mx = sx / n,
        mf = sf / n;
      let sxf = 0,
        sff = 0;
      for (let i = 0; i < ctx.N; i++) {
        const a = x[s + i],
          b = f[s + i];
        if (a === a && b === b) {
          sxf += (a - mx) * (b - mf);
          sff += (b - mf) * (b - mf);
        }
      }
      if (!(sff > 0)) return;
      const beta = sxf / sff;
      const alpha = mx - beta * mf;
      for (let i = 0; i < ctx.N; i++) {
        const a = x[s + i],
          b = f[s + i];
        if (a === a && b === b) out[s + i] = a - (alpha + beta * b);
      }
    });
  },
};

export const CS_OPERATORS: OperatorSpec[] = [cs_rank, cs_zscore, cs_demean, cs_scale, cs_winsor, cs_indneut, cs_factorneut];
