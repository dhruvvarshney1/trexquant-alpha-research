import { Panel, slicePanel } from "../data/panel";
import { BacktestConfig } from "./config";
import { constructWeights } from "../portfolio/construct";
import { rankRow } from "../operators/crosssection";
import {
  annualizedReturn,
  annualizedVol,
  correlation,
  drawdown,
  histogram,
  informationRatio,
  irOverSqrtTvr,
  kurtosis,
  mean,
  rolling,
  sharpe,
  skewness,
  std,
  winRate,
} from "../metrics/metrics";
import { signalStats } from "../parser/evaluator";

export interface BacktestResult {
  dates: string[]; // evaluation dates (return dates)
  series: {
    gross: number[];
    net: number[];
    cost: number[];
    long: number[];
    short: number[];
    benchmark: number[] | null;
    active: number[] | null;
    turnover: number[]; // traded notional per config convention, on return dates
    equity: number[];
    drawdown: number[];
    cumGross: number[];
    cumNet: number[];
    cumBenchmark: number[] | null;
    rollingSharpe: number[];
    rollingIr: number[];
    nLong: number[];
    nShort: number[];
    grossExposure: number[];
    netExposure: number[];
  };
  metrics: Record<string, number | null>;
  metricNotes: Record<string, string>;
  diagnostics: {
    signal: ReturnType<typeof signalStats>;
    signalHistogram: { edges: number[]; counts: number[] };
    rankHistogram: { edges: number[]; counts: number[] };
    returnHistogram: { edges: number[]; counts: number[] };
    quantiles: { label: string; annualizedReturn: number | null; sharpe: number | null; cum: number[] }[];
    groupExposure: { field: string; rows: { group: string; avgLong: number; avgShort: number; avgNet: number; avgGross: number }[] } | null;
    skippedDates: number;
    rebalances: number;
    rankAutocorrelation: number | null;
    missingReturnsOnHeld: number;
  };
  convention: Record<string, string>;
}

function broadcastRow(panel: Panel, field: string, t: number): number {
  const arr = panel.fields.get(field);
  if (!arr) return NaN;
  for (let i = 0; i < panel.N; i++) {
    const v = arr[t * panel.N + i];
    if (v === v) return v;
  }
  return NaN;
}

export function runBacktest(fullPanel: Panel, fullSignal: Float64Array, config: BacktestConfig): BacktestResult {
  // Slice to the evaluation window; the signal was computed on the full
  // history so warm-up before startDate is already "paid for".
  let panel = fullPanel;
  let signal = fullSignal;
  if (config.startDate || config.endDate) {
    panel = slicePanel(fullPanel, config.startDate, config.endDate);
    const t0 = fullPanel.dates.indexOf(panel.dates[0]);
    signal = fullSignal.slice(t0 * fullPanel.N, (t0 + panel.T) * fullPanel.N);
  }
  const { T, N } = panel;
  const ret = panel.fields.get("ret1");
  if (!ret) throw new Error("Dataset has no 'ret1' (or 'close' to derive it)");
  const group = config.neutralizeBy !== "none" ? (panel.fields.get(config.neutralizeBy) ?? null) : null;
  if (config.neutralizeBy !== "none" && !group) throw new Error(`Neutrality field '${config.neutralizeBy}' is not in the dataset`);
  const L = config.signalLag;
  const costRate = (config.transactionCostBps + config.slippageBps) / 1e4;

  const dates: string[] = [];
  const gross: number[] = [],
    net: number[] = [],
    cost: number[] = [],
    longR: number[] = [],
    shortR: number[] = [],
    turnover: number[] = [],
    nLongS: number[] = [],
    nShortS: number[] = [],
    grossExp: number[] = [],
    netExp: number[] = [];
  const bench: number[] = [];
  const hasBench = config.benchmark !== "none" && panel.fields.has(config.benchmark);

  let prevW: Float64Array = new Float64Array(N);
  let heldW: Float64Array = new Float64Array(N); // weights currently held (set at rebalance)
  let skipped = 0;
  let rebalances = 0;
  let missingHeld = 0;
  let sinceRebalance = Infinity;
  let nLong = 0,
    nShort = 0;
  // weights decided at signal date t apply to return date t+L. We iterate
  // over signal dates and record outcomes at the return date.
  const pendingCost: number[] = new Array(T).fill(0); // cost charged at return date
  const pendingTurn: number[] = new Array(T).fill(0);
  const weightsAt: (Float64Array | null)[] = new Array(T).fill(null); // weights earning return at date t
  const nLongAt = new Array(T).fill(0),
    nShortAt = new Array(T).fill(0);

  // group exposure accumulators
  const expField = ["sector", "industry", "subindustry"].find((f) => panel.fields.has(f)) ?? null;
  const expAcc = new Map<number, { long: number; short: number; n: number }>();
  const expArr = expField ? panel.fields.get(expField)! : null;

  const rankPrev = new Float64Array(N).fill(NaN);
  let rankAcSum = 0,
    rankAcN = 0;

  for (let t = 0; t + L < T; t++) {
    // Is today a rebalance date? First date with valid signal starts the schedule.
    const due = sinceRebalance >= config.rebalanceEvery;
    if (due) {
      const out = constructWeights({ signal, group, t, N, config });
      if (out.skipped) {
        skipped++;
        // Keep holding previous positions if universe temporarily too small? No: go flat (transparent).
        heldW = new Float64Array(N);
        nLong = 0;
        nShort = 0;
      } else {
        heldW = out.weights;
        nLong = out.nLong;
        nShort = out.nShort;
      }
      let traded = 0;
      for (let i = 0; i < N; i++) traded += Math.abs(heldW[i] - prevW[i]);
      if (traded > 0 || !out.skipped) rebalances++;
      pendingCost[t + L] = traded * costRate;
      pendingTurn[t + L] = config.turnoverConvention === "one_sided" ? traded / 2 : traded;
      prevW = heldW;
      sinceRebalance = out.skipped ? Infinity : 1; // skipped → retry next day
    } else sinceRebalance++;
    weightsAt[t + L] = heldW;
    nLongAt[t + L] = nLong;
    nShortAt[t + L] = nShort;

    // rank autocorrelation (signal stability) between consecutive signal dates
    if (t > 0) {
      const c = correlation(rankPrev, rankCurFromSignal(signal, t, N));
      if (c !== null) {
        rankAcSum += c;
        rankAcN++;
      }
    }
    rankPrev.set(rankCurFromSignal(signal, t, N));
  }

  for (let t = L; t < T; t++) {
    const w = weightsAt[t];
    if (!w) continue;
    let g = 0,
      lr = 0,
      sr = 0,
      ge = 0,
      ne = 0;
    for (let i = 0; i < N; i++) {
      const wi = w[i];
      if (wi === 0) continue;
      let r = ret[t * N + i];
      if (r !== r) {
        missingHeld++;
        r = 0; // missing return on a held position → 0 contribution (documented)
      }
      const c = wi * r;
      g += c;
      if (wi > 0) lr += c;
      else sr += c;
      ge += Math.abs(wi);
      ne += wi;
      if (expArr) {
        const gcode = expArr[t * N + i];
        if (gcode === gcode) {
          const e = expAcc.get(gcode) ?? { long: 0, short: 0, n: 0 };
          if (wi > 0) e.long += wi;
          else e.short += wi;
          expAcc.set(gcode, e);
        }
      }
    }
    dates.push(panel.dates[t]);
    gross.push(g);
    cost.push(pendingCost[t]);
    net.push(g - pendingCost[t]);
    longR.push(lr);
    shortR.push(sr);
    turnover.push(pendingTurn[t]);
    nLongS.push(nLongAt[t]);
    nShortS.push(nShortAt[t]);
    grossExp.push(ge);
    netExp.push(ne);
    if (hasBench) bench.push(broadcastRow(panel, config.benchmark, t));
  }

  const n = net.length;
  const af = config.annualizationFactor;
  const active = hasBench ? net.map((v, i) => (bench[i] === bench[i] ? v - bench[i] : NaN)) : null;
  const dd = drawdown(net, config.compounding);
  const tvrDaily = mean(turnover);
  const tvr = config.tvrBasis === "annualized" ? (tvrDaily === null ? null : tvrDaily * af) : tvrDaily;
  const irSeriesBase = active ?? net;
  const ir = informationRatio(irSeriesBase, af);
  const metricNotes: Record<string, string> = {};
  if (!hasBench) metricNotes.ir = config.benchmark === "none" ? "No benchmark configured: IR reported as mean/vol of net returns (identical to Sharpe with rf=0)." : `Benchmark field '${config.benchmark}' not found in dataset; IR reported as mean/vol of net returns.`;
  if (tvr === null || !(tvr > 0)) metricNotes.irOverSqrtTvr = "Turnover is zero or undefined; IR/√TVR is not reported.";
  metricNotes.tvr = `${config.turnoverConvention} turnover, ${config.tvrBasis === "annualized" ? "annualised" : "daily mean"} basis.`;

  const cumFrom = (r: number[]) => {
    const out: number[] = [];
    let e = config.compounding === "compound" ? 1 : 0;
    for (const v of r) {
      const x = v === v ? v : 0;
      e = config.compounding === "compound" ? e * (1 + x) : e + x;
      out.push(config.compounding === "compound" ? e - 1 : e);
    }
    return out;
  };

  const metrics: Record<string, number | null> = {
    ir,
    irIsMeanToVol: hasBench ? 0 : 1,
    tvr,
    tvrDaily,
    annualizedTurnover: tvrDaily === null ? null : tvrDaily * af,
    irOverSqrtTvr: irOverSqrtTvr(ir, tvr),
    maxDrawdown: dd.maxDrawdown,
    currentDrawdown: dd.currentDrawdown,
    drawdownDurationDays: dd.durationDays,
    drawdownRecoveryDays: dd.recoveryDays,
    longestUnderwaterDays: dd.longestUnderwaterDays,
    sharpe: sharpe(net, af, config.riskFreeRate),
    grossSharpe: sharpe(gross, af, config.riskFreeRate),
    annualizedReturn: annualizedReturn(net, af, config.compounding),
    grossAnnualizedReturn: annualizedReturn(gross, af, config.compounding),
    annualizedVol: annualizedVol(net, af),
    avgDailyReturn: mean(net),
    avgDailyGrossReturn: mean(gross),
    dailyStd: std(net),
    winRate: winRate(net),
    netTotalReturn: n ? (config.compounding === "compound" ? dd.equity[n - 1] - 1 : dd.equity[n - 1] - 1) : null,
    grossTotalReturn: n ? cumFrom(gross)[n - 1] : null,
    totalCosts: cost.reduce((a, b) => a + b, 0),
    avgDailyCost: mean(cost),
    trackingError: active ? annualizedVol(active, af) : null,
    benchmarkAnnualizedReturn: hasBench ? annualizedReturn(bench, af, config.compounding) : null,
    activeAnnualizedReturn: active ? annualizedReturn(active, af, "additive") : null,
    benchmarkCorrelation: hasBench ? correlation(net, bench) : null,
    longAnnualizedReturn: annualizedReturn(longR, af, "additive"),
    shortAnnualizedReturn: annualizedReturn(shortR, af, "additive"),
    longSharpe: sharpe(longR, af),
    shortSharpe: sharpe(shortR, af),
    skewness: skewness(net),
    excessKurtosis: kurtosis(net),
    bestDay: n ? Math.max(...net) : null,
    worstDay: n ? Math.min(...net) : null,
    numDays: n,
    avgLongPositions: mean(nLongS),
    avgShortPositions: mean(nShortS),
    avgGrossExposure: mean(grossExp),
    avgNetExposure: mean(netExp),
    skippedDates: skipped,
    rebalances,
  };

  // Rolling stats
  const w = Math.min(config.rollingWindow, Math.max(5, n));
  const rollingSharpe = Array.from(rolling(net, w, (s) => sharpe(s, af, config.riskFreeRate)));
  const rollingIr = Array.from(rolling(irSeriesBase, w, (s) => informationRatio(s, af)));

  // Quantile portfolios (equal-weighted buckets by cross-sectional rank, lag L)
  const Q = config.numQuantiles;
  const qRet: number[][] = Array.from({ length: Q }, () => []);
  for (let t = 0; t + L < T; t++) {
    const rk = rankCurFromSignal(signal, t, N);
    const sums = new Array(Q).fill(0),
      cnt = new Array(Q).fill(0);
    for (let i = 0; i < N; i++) {
      const r = rk[i];
      const rr = ret[(t + L) * N + i];
      if (r !== r || rr !== rr) continue;
      let q = Math.min(Q - 1, Math.floor(r * Q));
      if (r >= 1) q = Q - 1;
      sums[q] += rr;
      cnt[q]++;
    }
    for (let q = 0; q < Q; q++) qRet[q].push(cnt[q] ? sums[q] / cnt[q] : NaN);
  }
  const quantiles = qRet.map((r, q) => ({
    label: `Q${q + 1}${q === 0 ? " (low)" : q === Q - 1 ? " (high)" : ""}`,
    annualizedReturn: annualizedReturn(r, af, config.compounding),
    sharpe: sharpe(r, af),
    cum: cumFrom(r),
  }));

  // Group exposure table
  let groupExposure: BacktestResult["diagnostics"]["groupExposure"] = null;
  if (expField && n) {
    const rows = Array.from(expAcc.entries())
      .map(([g, e]) => ({ group: String(g), avgLong: e.long / n, avgShort: e.short / n, avgNet: (e.long + e.short) / n, avgGross: (e.long - e.short) / n }))
      .sort((a, b) => Number(a.group) - Number(b.group));
    groupExposure = { field: expField, rows };
  }

  // Signal diagnostics on evaluation window
  const sig = signalStats(signal, panel);
  const sample = sampleValid(signal, 60000);
  const rankSample: number[] = [];
  for (let t = 0; t < T; t += Math.max(1, Math.floor(T / 200))) {
    const rk = rankCurFromSignal(signal, t, N);
    for (let i = 0; i < N; i++) if (rk[i] === rk[i]) rankSample.push(rk[i]);
  }

  const convention: Record<string, string> = {
    signalTimestamp: "Signal s_t uses data through the close of date t (all ts_* operators are strictly backward-looking).",
    positionTimestamp: `Weights w_t are formed from s_t and held from the close of t; first return earned is ret1 at t+${L} (close_{t+${L - 1}} → close_{t+${L}}).`,
    returnInterval: "ret1_t = close_t / close_{t-1} − 1 (adjusted close). Daily portfolio return = Σ_i w_i · ret1_{t,i}.",
    rebalancing: `Every ${config.rebalanceEvery} trading day(s); weights are held constant between rebalances (no drift). Dates with < ${config.minUniverseSize} valid signals go flat and are retried the next day.`,
    costs: `Traded notional Σ|Δw| × (${config.transactionCostBps} + ${config.slippageBps}) bps, charged on the first return date of the new positions.`,
    turnover: `${config.turnoverConvention === "one_sided" ? "One-sided (Σ|Δw|/2)" : "Two-sided (Σ|Δw|)"}; TVR = ${config.tvrBasis === "annualized" ? "annualised" : "daily mean over all days (0 on non-rebalance days)"}.`,
    weights: `${config.portfolioType}, ${config.weighting} weighting, gross = ${config.grossLeverage}${config.portfolioType === "long_short" ? " (long +G/2, short −G/2)" : ""}${config.neutralizeBy !== "none" ? `, ${config.neutralizeBy}-neutral` : ""}.`,
    missingReturns: "A held position with a missing return contributes 0 on that day (count reported as missingReturnsOnHeld).",
    annualization: `AF = ${config.annualizationFactor}; compounding = ${config.compounding}; risk-free = ${config.riskFreeRate}.`,
  };

  return {
    dates,
    series: {
      gross,
      net,
      cost,
      long: longR,
      short: shortR,
      benchmark: hasBench ? bench : null,
      active,
      turnover,
      equity: Array.from(dd.equity),
      drawdown: Array.from(dd.series),
      cumGross: cumFrom(gross),
      cumNet: cumFrom(net),
      cumBenchmark: hasBench ? cumFrom(bench) : null,
      rollingSharpe,
      rollingIr,
      nLong: nLongS,
      nShort: nShortS,
      grossExposure: grossExp,
      netExposure: netExp,
    },
    metrics,
    metricNotes,
    diagnostics: {
      signal: { ...sig, perDateCount: sig.perDateCount },
      signalHistogram: histogram(sample, 40),
      rankHistogram: histogram(rankSample, 20, 100),
      returnHistogram: histogram(net, 40),
      quantiles,
      groupExposure,
      skippedDates: skipped,
      rebalances,
      rankAutocorrelation: rankAcN ? rankAcSum / rankAcN : null,
      missingReturnsOnHeld: missingHeld,
    },
    convention,
  };
}

/** Cross-sectional ranks of signal row t as a fresh length-N array. */
function rankCurFromSignal(signal: Float64Array, t: number, N: number): Float64Array {
  const row = signal.subarray(t * N, (t + 1) * N);
  const out = new Float64Array(N).fill(NaN);
  rankRow(row, out, 0, N);
  return out;
}

function sampleValid(x: Float64Array, maxCount: number): number[] {
  const step = Math.max(1, Math.floor(x.length / maxCount));
  const out: number[] = [];
  for (let k = 0; k < x.length; k += step) if (x[k] === x[k]) out.push(x[k]);
  return out;
}
