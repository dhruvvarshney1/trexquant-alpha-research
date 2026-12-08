/**
 * Performance metrics. All functions take plain daily return arrays
 * (fraction units, e.g. 0.01 = 1%) and return numbers or null when the
 * statistic is undefined (insufficient data, zero volatility, ...).
 */

export function mean(x: ArrayLike<number>): number | null {
  let n = 0,
    s = 0;
  for (let i = 0; i < x.length; i++) {
    const v = x[i];
    if (v === v) {
      n++;
      s += v;
    }
  }
  return n ? s / n : null;
}

/** Sample standard deviation (ddof = 1). */
export function std(x: ArrayLike<number>): number | null {
  const m = mean(x);
  if (m === null) return null;
  let n = 0,
    ss = 0;
  for (let i = 0; i < x.length; i++) {
    const v = x[i];
    if (v === v) {
      n++;
      ss += (v - m) * (v - m);
    }
  }
  return n > 1 ? Math.sqrt(ss / (n - 1)) : null;
}

export function annualizedReturn(r: ArrayLike<number>, af: number, compounding: "compound" | "additive"): number | null {
  let n = 0;
  let growth = 1;
  let sum = 0;
  for (let i = 0; i < r.length; i++) {
    const v = r[i];
    if (v !== v) continue;
    n++;
    growth *= 1 + v;
    sum += v;
  }
  if (!n) return null;
  if (compounding === "additive") return (sum / n) * af;
  if (growth <= 0) return -1;
  return Math.pow(growth, af / n) - 1;
}

export function annualizedVol(r: ArrayLike<number>, af: number): number | null {
  const s = std(r);
  return s === null ? null : s * Math.sqrt(af);
}

/** mean(r - rf_daily)/std(r) * sqrt(af). Null when std is 0 or undefined. */
export function sharpe(r: ArrayLike<number>, af: number, riskFreeAnnual = 0): number | null {
  const m = mean(r);
  const s = std(r);
  if (m === null || s === null || !(s > 0)) return null;
  const rfDaily = riskFreeAnnual / af;
  return ((m - rfDaily) / s) * Math.sqrt(af);
}

/**
 * Information ratio = annualised mean active return / annualised tracking error,
 * where active_t = portfolio_t - benchmark_t. Both numerator and denominator
 * use daily data scaled by af and sqrt(af) respectively.
 */
export function informationRatio(active: ArrayLike<number>, af: number): number | null {
  const m = mean(active);
  const s = std(active);
  if (m === null || s === null || !(s > 0)) return null;
  return (m * af) / (s * Math.sqrt(af));
}

/** IR / sqrt(TVR). Returns null (not 0, not Inf) for invalid or non-positive TVR. */
export function irOverSqrtTvr(ir: number | null, tvr: number | null): number | null {
  if (ir === null || tvr === null || !Number.isFinite(tvr) || tvr <= 0) return null;
  return ir / Math.sqrt(tvr);
}

export interface DrawdownResult {
  series: Float64Array; // drawdown_t (≤ 0)
  equity: Float64Array; // equity curve starting at 1
  maxDrawdown: number; // most negative drawdown (≤ 0)
  peakIndex: number | null;
  troughIndex: number | null;
  recoveryIndex: number | null; // first index after trough where equity >= prior peak
  durationDays: number | null; // peak → trough
  recoveryDays: number | null; // trough → recovery (null if not yet recovered)
  currentDrawdown: number;
  longestUnderwaterDays: number;
}

/**
 * Drawdown from the equity curve.
 *  compound: E_t = Π(1+r_s), DD_t = E_t / max_{s≤t} E_s − 1
 *  additive: E_t = 1 + Σ r_s, DD_t = E_t − max_{s≤t} E_s
 */
export function drawdown(r: ArrayLike<number>, compounding: "compound" | "additive"): DrawdownResult {
  const n = r.length;
  const equity = new Float64Array(n);
  const series = new Float64Array(n);
  let e = 1;
  let peak = 1;
  let peakIdx = 0;
  let maxDD = 0;
  let mddPeak: number | null = null;
  let mddTrough: number | null = null;
  let underwaterStart = -1;
  let longest = 0;
  for (let t = 0; t < n; t++) {
    const v = r[t] === r[t] ? r[t] : 0;
    e = compounding === "compound" ? e * (1 + v) : e + v;
    equity[t] = e;
    if (e >= peak) {
      peak = e;
      peakIdx = t;
      if (underwaterStart >= 0) {
        longest = Math.max(longest, t - underwaterStart);
        underwaterStart = -1;
      }
    } else if (underwaterStart < 0) underwaterStart = peakIdx;
    const dd = compounding === "compound" ? (peak > 0 ? e / peak - 1 : -1) : e - peak;
    series[t] = dd;
    if (dd < maxDD) {
      maxDD = dd;
      mddPeak = peakIdx;
      mddTrough = t;
    }
  }
  if (underwaterStart >= 0) longest = Math.max(longest, n - 1 - underwaterStart);
  let recovery: number | null = null;
  if (mddTrough !== null && mddPeak !== null) {
    const peakVal = equity[mddPeak];
    for (let t = mddTrough + 1; t < n; t++) {
      if (equity[t] >= peakVal) {
        recovery = t;
        break;
      }
    }
  }
  return {
    series,
    equity,
    maxDrawdown: maxDD,
    peakIndex: mddPeak,
    troughIndex: mddTrough,
    recoveryIndex: recovery,
    durationDays: mddPeak !== null && mddTrough !== null ? mddTrough - mddPeak : null,
    recoveryDays: recovery !== null && mddTrough !== null ? recovery - mddTrough : null,
    currentDrawdown: n ? series[n - 1] : 0,
    longestUnderwaterDays: longest,
  };
}

export function winRate(r: ArrayLike<number>): number | null {
  let up = 0,
    nz = 0;
  for (let i = 0; i < r.length; i++) {
    const v = r[i];
    if (v !== v || v === 0) continue;
    nz++;
    if (v > 0) up++;
  }
  return nz ? up / nz : null;
}

export function rolling(x: ArrayLike<number>, window: number, fn: (slice: Float64Array) => number | null): Float64Array {
  const out = new Float64Array(x.length).fill(NaN);
  const buf = new Float64Array(window);
  for (let t = window - 1; t < x.length; t++) {
    for (let j = 0; j < window; j++) buf[j] = x[t - window + 1 + j];
    const v = fn(buf);
    out[t] = v === null ? NaN : v;
  }
  return out;
}

export function histogram(values: ArrayLike<number>, bins = 40, clipSigma = 4): { edges: number[]; counts: number[] } {
  const m = mean(values) ?? 0;
  const s = std(values) ?? 1;
  let lo = Infinity,
    hi = -Infinity;
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (v === v) {
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
  }
  if (!(hi > lo)) return { edges: [lo, hi], counts: [values.length] };
  if (s > 0) {
    lo = Math.max(lo, m - clipSigma * s);
    hi = Math.min(hi, m + clipSigma * s);
  }
  const edges: number[] = [];
  for (let b = 0; b <= bins; b++) edges.push(lo + ((hi - lo) * b) / bins);
  const counts = new Array(bins).fill(0);
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (v !== v) continue;
    let b = Math.floor(((v - lo) / (hi - lo)) * bins);
    if (b < 0) b = 0;
    if (b >= bins) b = bins - 1;
    counts[b]++;
  }
  return { edges, counts };
}

export function skewness(x: ArrayLike<number>): number | null {
  const m = mean(x);
  const s = std(x);
  if (m === null || s === null || !(s > 0)) return null;
  let n = 0,
    acc = 0;
  for (let i = 0; i < x.length; i++) if (x[i] === x[i]) (n++, (acc += Math.pow((x[i] - m) / s, 3)));
  return n ? acc / n : null;
}

export function kurtosis(x: ArrayLike<number>): number | null {
  const m = mean(x);
  const s = std(x);
  if (m === null || s === null || !(s > 0)) return null;
  let n = 0,
    acc = 0;
  for (let i = 0; i < x.length; i++) if (x[i] === x[i]) (n++, (acc += Math.pow((x[i] - m) / s, 4)));
  return n ? acc / n - 3 : null;
}

export function correlation(a: ArrayLike<number>, b: ArrayLike<number>): number | null {
  const n = Math.min(a.length, b.length);
  let c = 0,
    sa = 0,
    sb = 0;
  for (let i = 0; i < n; i++) if (a[i] === a[i] && b[i] === b[i]) (c++, (sa += a[i]), (sb += b[i]));
  if (c < 3) return null;
  const ma = sa / c,
    mb = sb / c;
  let sab = 0,
    saa = 0,
    sbb = 0;
  for (let i = 0; i < n; i++)
    if (a[i] === a[i] && b[i] === b[i]) {
      sab += (a[i] - ma) * (b[i] - mb);
      saa += (a[i] - ma) ** 2;
      sbb += (b[i] - mb) ** 2;
    }
  return saa > 0 && sbb > 0 ? sab / Math.sqrt(saa * sbb) : null;
}

/** Human-readable definitions shown in the UI. */
export const METRIC_DEFINITIONS: Record<string, { label: string; unit: string; definition: string }> = {
  ir: { label: "Information Ratio", unit: "annualised", definition: "mean(active_t)·AF / (std(active_t)·√AF), active = net − benchmark. Without a benchmark the same statistic on net returns is reported and labelled 'mean/vol (no benchmark)'." },
  irOverSqrtTvr: { label: "IR / √TVR", unit: "annualised / √turnover", definition: "IR divided by the square root of turnover (TVR). TVR convention = daily mean one-sided turnover (sum|Δw|/2) unless configured otherwise. Null when TVR ≤ 0." },
  tvr: { label: "Turnover (TVR)", unit: "fraction of book per day", definition: "Average over all trading days of the traded notional at rebalances; one_sided = Σ|Δw|/2, two_sided = Σ|Δw|. Non-rebalance days contribute 0." },
  annualizedTurnover: { label: "Annualised turnover", unit: "× book / year", definition: "TVR × AF." },
  maxDrawdown: { label: "Max drawdown", unit: "fraction", definition: "min_t (E_t / max_{s≤t} E_s − 1) with E the net equity curve (compound) or E_t − max E_s (additive)." },
  sharpe: { label: "Sharpe ratio", unit: "annualised", definition: "(mean(net_t) − rf/AF) / std(net_t) · √AF." },
  annualizedReturn: { label: "Annualised return", unit: "fraction", definition: "compound: (Π(1+net_t))^(AF/n) − 1; additive: mean(net_t)·AF." },
  annualizedVol: { label: "Annualised volatility", unit: "fraction", definition: "std(net_t, ddof=1) · √AF." },
  trackingError: { label: "Tracking error", unit: "annualised", definition: "std(active_t)·√AF." },
  winRate: { label: "Win rate", unit: "fraction of non-zero days", definition: "#(net_t > 0) / #(net_t ≠ 0)." },
  totalCosts: { label: "Total transaction costs", unit: "fraction of book", definition: "Σ_t traded notional_t × (cost_bps + slippage_bps)/1e4, charged on the first return date of the new positions." },
  grossAnnualizedReturn: { label: "Gross annualised return", unit: "fraction", definition: "Annualised return before transaction costs." },
  netTotalReturn: { label: "Net total return", unit: "fraction", definition: "E_T − 1 of the net equity curve." },
};
