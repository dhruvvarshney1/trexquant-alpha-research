import { broadcastTo, mat, scalarMat, type Matrix } from "./matrix";
import { OP_BY_NAME } from "./operators";
import { ExpressionError } from "./parser";
import { getVariable } from "./panel";
import { evaluateExpression } from "./evaluator";
import { provenanceOf, type ProvenanceRow } from "./provenance";

export type Neutralization = "none" | "market" | "sector" | "industry" | "subindustry";
export type PortfolioMode = "trex_booksize" | "quantile_spread" | "long_short_zscore" | "long_only" | "short_only";

export type BacktestConfig = {
  seed: number;
  stocks: number;
  days: number;
  quantiles: number;
  rebalance: number;
  decay: number;
  neutralization: Neutralization;
  truncation: number;
  portfolio: PortfolioMode;
  costBps: number;
};

export const DEFAULT_CONFIG: BacktestConfig = {
  seed: 20260101,
  stocks: 1000,
  days: 1250,
  quantiles: 5,
  rebalance: 1,
  decay: 0,
  neutralization: "industry",
  truncation: 0,
  portfolio: "trex_booksize",
  costBps: 0,
};

export const CONFIG_LIMITS = {
  stocks: [100, 200, 300, 400, 500, 600, 640],
  days: [250, 500, 750, 1000, 1250, 1500, 1875],
  quantiles: [2, 3, 4, 5, 10, 20],
  rebalance: [1, 2, 3, 5, 10, 21, 63],
  decay: [0, 1, 2, 3, 5, 8, 12, 20],
  truncation: [0, 0.01, 0.02, 0.05, 0.1, 0.2],
  costBps: [0, 2, 5, 8, 10, 15, 25, 50],
};

const clampNum = (v: unknown, lo: number, hi: number, fallback: number) => {
  const x = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(x)) return fallback;
  return Math.max(lo, Math.min(hi, x));
};

export function normalizeConfig(input: Partial<BacktestConfig> | null | undefined): BacktestConfig {
  const c = { ...DEFAULT_CONFIG, ...(input ?? {}) };
  return {
    seed: Math.round(clampNum(c.seed, 1, 999_999_999, DEFAULT_CONFIG.seed)),
    stocks: Math.round(clampNum(c.stocks, 50, 1500, DEFAULT_CONFIG.stocks)),
    days: Math.round(clampNum(c.days, 60, 2500, DEFAULT_CONFIG.days)),
    quantiles: Math.round(clampNum(c.quantiles, 2, 20, DEFAULT_CONFIG.quantiles)),
    rebalance: Math.round(clampNum(c.rebalance, 1, 63, DEFAULT_CONFIG.rebalance)),
    decay: Math.round(clampNum(c.decay, 0, 60, DEFAULT_CONFIG.decay)),
    neutralization: (["none", "market", "sector", "industry", "subindustry"] as Neutralization[]).includes(c.neutralization)
      ? c.neutralization
      : DEFAULT_CONFIG.neutralization,
    truncation: clampNum(c.truncation, 0, 1, DEFAULT_CONFIG.truncation),
    portfolio: (["trex_booksize", "quantile_spread", "long_short_zscore", "long_only", "short_only"] as PortfolioMode[]).includes(c.portfolio)
      ? c.portfolio
      : DEFAULT_CONFIG.portfolio,
    costBps: clampNum(c.costBps, 0, 200, DEFAULT_CONFIG.costBps),
  };
}

export type Metrics = {
  totalReturn: number;
  cagr: number;
  volatility: number;
  sharpe: number;
  /** T-RexSim convention: daily information ratio of the book's PnL (mean / std of daily PnL, not annualised). */
  ir: number;
  /** the same ratio annualised (× √252) */
  irAnn: number;
  /** annualised mean daily PnL per unit of one-side book (e.g. 0.07 = 7%) */
  ret: number;
  /** average one-way daily turnover as a fraction of the book (0.30 = 30%) */
  tvr: number;
  longBook: number;
  shortBook: number;
  longCount: number;
  shortCount: number;
  /** Annualised standard deviation of the active (strategy − equal-weight universe) return, in %. */
  trackingError: number;
  /** IR / √TVR with TVR as a fraction — information gained per unit of trading. */
  irPerSqrtTvr: number;
  sortino: number;
  maxDrawdown: number;
  calmar: number;
  fitness: number;
  margin: number;
  turnoverDaily: number;
  turnoverAnnual: number;
  costDrag: number;
  icMean: number;
  icStd: number;
  icIr: number;
  icTStat: number;
  icPositivePct: number;
  rankIcMean: number;
  rankIcIr: number;
  longShortSpread: number;
  avgDailyPnl: number;
  bestDay: number;
  worstDay: number;
  hitRate: number;
  skew: number;
  kurtosis: number;
  tradingDays: number;
  avgPositions: number;
  signalCoverage: number;
  benchmarkReturn: number;
  alphaVsBenchmark: number;
};

export type PositionRow = { ticker: string; weight: number; signal: number; sector: number; industry: number; ret1: number; close: number };

export type BacktestResult = {
  ok: boolean;
  error?: { message: string; pos: number; snippet: string };
  expression: string;
  config: BacktestConfig;
  variablesUsed: string[];
  metrics: Metrics;
  curves: { dates: string[]; equity: number[]; drawdown: number[]; benchmark: number[]; gross: number[] };
  quantileReturns: { labels: string[]; values: number[]; counts: number[] };
  icSeries: { dates: string[]; ic: number[]; rankIc: number[]; cumulative: number[] };
  monthlyReturns: { years: number[]; values: (number | null)[][] };
  positions: { date: string; long: PositionRow[]; short: PositionRow[] };
  signal: { min: number; max: number; mean: number; coverage: number };
  durationMs: number;
  dataMode?: "real" | "synthetic";
  dataQuality?: ProvenanceRow[];
  usedAlphaVariable?: boolean;
  universe?: { names: number; start: string; end: string };
};

const r6 = (x: number) => (Number.isFinite(x) ? Math.round(x * 1e6) / 1e6 : 0);
const r4 = (x: number) => (Number.isFinite(x) ? Math.round(x * 1e4) / 1e4 : 0);

function fail(expression: string, config: BacktestConfig, err: unknown, start: number): BacktestResult {
  const e =
    err instanceof ExpressionError
      ? { message: err.message, pos: err.pos, snippet: err.snippet }
      : { message: err instanceof Error ? err.message : String(err), pos: 0, snippet: expression.slice(0, 64) };
  return emptyResult(expression, config, e, Date.now() - start);
}

function emptyResult(
  expression: string,
  config: BacktestConfig,
  error: { message: string; pos: number; snippet: string },
  durationMs: number,
): BacktestResult {
  const zeros = (): Metrics => ({
    totalReturn: 0, cagr: 0, volatility: 0, sharpe: 0, ir: 0, irAnn: 0, ret: 0, tvr: 0, longBook: 0, shortBook: 0, longCount: 0, shortCount: 0,
    trackingError: 0, irPerSqrtTvr: 0,
    sortino: 0, maxDrawdown: 0, calmar: 0,
    fitness: 0, margin: 0, turnoverDaily: 0, turnoverAnnual: 0, costDrag: 0, icMean: 0, icStd: 0,
    icIr: 0, icTStat: 0, icPositivePct: 0, rankIcMean: 0, rankIcIr: 0, longShortSpread: 0,
    avgDailyPnl: 0, bestDay: 0, worstDay: 0, hitRate: 0, skew: 0, kurtosis: 0, tradingDays: 0,
    avgPositions: 0, signalCoverage: 0, benchmarkReturn: 0, alphaVsBenchmark: 0,
  });
  return {
    ok: false,
    error,
    expression,
    config,
    variablesUsed: [],
    metrics: zeros(),
    curves: { dates: [], equity: [], drawdown: [], benchmark: [], gross: [] },
    quantileReturns: { labels: [], values: [], counts: [] },
    icSeries: { dates: [], ic: [], rankIc: [], cumulative: [] },
    monthlyReturns: { years: [], values: [] },
    positions: { date: "", long: [], short: [] },
    signal: { min: 0, max: 0, mean: 0, coverage: 0 },
    durationMs,
  };
}

/** Percentile ranks of the finite values in one row, written into `out`. */
function rowRanks(row: Float64Array, n: number, out: Float64Array): number {
  const idx: number[] = [];
  for (let j = 0; j < n; j++) if (Number.isFinite(row[j])) idx.push(j);
  const count = idx.length;
  out.fill(Number.NaN, 0, n);
  if (!count) return 0;
  idx.sort((a, b) => row[a] - row[b]);
  let k = 0;
  while (k < idx.length) {
    let e = k;
    while (e + 1 < idx.length && row[idx[e + 1]] === row[idx[k]]) e++;
    const r = (k + e) / 2;
    const pct = count > 1 ? (r + 0.5) / count : 0.5;
    for (let z = k; z <= e; z++) out[idx[z]] = pct;
    k = e + 1;
  }
  return count;
}

function pearson(xs: Float64Array, ys: Float64Array, idx: number[]): number {
  const c = idx.length;
  if (c < 3) return Number.NaN;
  let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
  for (const j of idx) {
    const x = xs[j];
    const y = ys[j];
    sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y;
  }
  const vx = sxx - (sx * sx) / c;
  const vy = syy - (sy * sy) / c;
  if (!(vx > 0) || !(vy > 0)) return Number.NaN;
  return (sxy - (sx * sy) / c) / Math.sqrt(vx * vy);
}

export function runBacktest(expression: string, rawConfig: Partial<BacktestConfig>): BacktestResult {
  const started = Date.now();
  const config = normalizeConfig(rawConfig);
  const trimmed = expression.trim();
  if (!trimmed) return fail(expression, config, new ExpressionError("expression is empty", expression, 0), started);

  let evalOut;
  try {
    evalOut = evaluateExpression(trimmed, { seed: config.seed, stocks: config.stocks, days: config.days });
  } catch (err) {
    return fail(trimmed, config, err, started);
  }

  const ctx = evalOut.ctx;
  // real panels carry extra warm-up history ahead of the evaluation window
  const t = ctx.cfg.days;
  const n = ctx.cfg.stocks;
  const minStart = ctx.real ? Math.max(0, t - config.days) : 0;
  const cfgOut: BacktestConfig = { ...config, stocks: n, days: t - minStart };

  try {
    /* ── signal conditioning: decay → neutralisation → winsorisation ── */
    let signal: Matrix = evalOut.signal;
    const opCtx = { t, n, getVar: (name: string) => getVariable(ctx, name) };
    if (config.decay > 0) {
      const decayOp = OP_BY_NAME.get("decay_linear")!;
      signal = decayOp.impl([signal, scalarMat(config.decay, 1, 1)], opCtx);
    }
    if (config.neutralization !== "none") {
      const group =
        config.neutralization === "market"
          ? (() => { const m = mat(t, n, 0); m.data.fill(1); return m; })()
          : broadcastTo(getVariable(ctx, config.neutralization), t, n);
      const neut = OP_BY_NAME.get("neutralize")!;
      signal = neut.impl([signal, group], opCtx);
    }
    const winsor = OP_BY_NAME.get("winsorize")!;
    signal = winsor.impl([signal, scalarMat(5, 1, 1)], opCtx);

    const ret1 = broadcastTo(getVariable(ctx, "ret1"), t, n);
    const close = broadcastTo(getVariable(ctx, "close"), t, n);
    const sector = broadcastTo(getVariable(ctx, "sector"), t, n);
    const industry = broadcastTo(getVariable(ctx, "industry"), t, n);

    /* ── first day with a usable cross-section ── */
    const row = new Float64Array(n);
    let start = -1;
    for (let i = minStart; i < t; i++) {
      const base = i * n;
      for (let j = 0; j < n; j++) row[j] = signal.data[base + j];
      let finite = 0;
      for (let j = 0; j < n; j++) if (Number.isFinite(row[j])) finite++;
      if (finite >= Math.max(8, Math.round(n * 0.05))) { start = i; break; }
    }
    if (start < 0 || t - start < 25) {
      return fail(trimmed, config, new ExpressionError(
        "the signal has no usable cross-section — every value is missing (check coverage, windows and NaN handling)",
        trimmed,
        0,
      ), started);
    }

    /* ── portfolio construction ── */
    const ranks = new Float64Array(n);
    const zs = new Float64Array(n);
    const weightsByDay: (Float64Array | null)[] = new Array(t).fill(null);
    const q = config.quantiles;
    const longCut = 1 - 1 / q;
    const shortCut = 1 / q;

    for (let i = start; i < t - 1; i += Math.max(1, config.rebalance)) {
      const base = i * n;
      for (let j = 0; j < n; j++) row[j] = signal.data[base + j];
      const count = rowRanks(row, n, ranks);
      if (count < 4) { weightsByDay[i] = null; continue; }
      const w = new Float64Array(n);
      if (config.portfolio === "trex_booksize") {
        // T-RexSim book: demean, then scale each side to sum to 1 (a 1.00 × 1.00 book)
        let mean = 0;
        let cnt = 0;
        for (let j = 0; j < n; j++) if (Number.isFinite(row[j])) { mean += row[j]; cnt++; }
        mean /= cnt || 1;
        let P = 0;
        let Nn = 0;
        for (let j = 0; j < n; j++) {
          if (!Number.isFinite(row[j])) continue;
          const d = row[j] - mean;
          if (d > 0) P += d; else Nn -= d;
        }
        for (let j = 0; j < n; j++) {
          if (!Number.isFinite(row[j])) continue;
          const d = row[j] - mean;
          w[j] = d > 0 ? (P > 0 ? d / P : 0) : Nn > 0 ? d / Nn : 0;
        }
      } else if (config.portfolio === "long_short_zscore") {
        let mean = 0;
        let cnt = 0;
        for (let j = 0; j < n; j++) if (Number.isFinite(row[j])) { mean += row[j]; cnt++; }
        mean /= cnt || 1;
        let sd = 0;
        for (let j = 0; j < n; j++) if (Number.isFinite(row[j])) sd += (row[j] - mean) ** 2;
        sd = Math.sqrt(sd / Math.max(1, cnt - 1)) || 1;
        let gross = 0;
        for (let j = 0; j < n; j++) {
          if (!Number.isFinite(row[j])) continue;
          const z = Math.max(-3, Math.min(3, (row[j] - mean) / sd));
          zs[j] = z;
          gross += Math.abs(z);
        }
        const scale = gross > 0 ? 2 / gross : 0;
        let sum = 0;
        for (let j = 0; j < n; j++) { w[j] = zs[j] * scale; sum += w[j]; }
        const adj = sum / cnt;
        for (let j = 0; j < n; j++) if (Number.isFinite(row[j])) w[j] -= adj;
      } else {
        let longs = 0;
        let shorts = 0;
        for (let j = 0; j < n; j++) {
          const r = ranks[j];
          if (!Number.isFinite(r)) continue;
          if (config.portfolio === "long_only") { if (r >= longCut) longs++; }
          else if (config.portfolio === "short_only") { if (r <= shortCut) shorts++; }
          else { if (r >= longCut) longs++; else if (r <= shortCut) shorts++; }
        }
        for (let j = 0; j < n; j++) {
          const r = ranks[j];
          if (!Number.isFinite(r)) continue;
          const isLong = r >= longCut;
          const isShort = r <= shortCut;
          if (config.portfolio === "long_only" && isLong) w[j] = 1 / Math.max(1, longs);
          else if (config.portfolio === "short_only" && isShort) w[j] = -1 / Math.max(1, shorts);
          else if (config.portfolio === "quantile_spread") {
            if (isLong) w[j] = 1 / Math.max(1, longs);
            else if (isShort) w[j] = -1 / Math.max(1, shorts);
          }
        }
      }
      if (config.truncation > 0) {
        let gross = 0;
        let capped = 0;
        for (let j = 0; j < n; j++) {
          const a = Math.abs(w[j]);
          capped += Math.min(a, config.truncation);
          gross += a;
        }
        const rescale = gross > 0 && capped > 0 ? gross / capped : 1;
        for (let j = 0; j < n; j++) {
          const cappedW = Math.max(-config.truncation, Math.min(config.truncation, w[j]));
          w[j] = cappedW * rescale;
        }
      }
      weightsByDay[i] = w;
    }

    /* forward-fill weights between rebalances */
    let held: Float64Array | null = null;
    const active: (Float64Array | null)[] = new Array(t).fill(null);
    for (let i = 0; i < t; i++) {
      if (weightsByDay[i] !== undefined && weightsByDay[i] !== null) held = weightsByDay[i];
      if (i > start) active[i] = held;
    }

    /* ── PnL, turnover, IC, quantile buckets ── */
    const pnl = new Float64Array(t);
    const grossPnl = new Float64Array(t);
    const traded = new Float64Array(t);
    let longCntSum = 0;
    let shortCntSum = 0;
    const turnover = new Float64Array(t);
    const ic = new Float64Array(t).fill(Number.NaN);
    const rankIc = new Float64Array(t).fill(Number.NaN);
    const benchPnl = new Float64Array(t);
    const qSum = new Float64Array(q);
    const qCnt = new Float64Array(q);
    let longPnl = 0;
    let longW = 0;
    let shortPnl = 0;
    let shortW = 0;
    let positionsSum = 0;
    let positionDays = 0;
    const idx: number[] = [];
    const xs = new Float64Array(n);
    const ys = new Float64Array(n);
    const rx = new Float64Array(n);
    const ry = new Float64Array(n);
    const costRate = config.costBps / 10000;

    for (let i = start + 1; i < t; i++) {
      const w = active[i - 1];
      const base = i * n;
      const prevBase = (i - 1) * n;
      let g = 0;
      let bench = 0;
      let benchCnt = 0;
      let nPos = 0;
      let nLong = 0;
      let nShort = 0;
      if (w) {
        for (let j = 0; j < n; j++) {
          const r = ret1.data[base + j];
          if (Number.isFinite(r)) { bench += r; benchCnt++; }
          const wj = w[j];
          if (wj === 0 || !Number.isFinite(r)) continue;
          g += wj * r;
          nPos++;
          if (wj > 0) { longPnl += wj * r; longW += wj; nLong++; }
          else { shortPnl += wj * r; shortW -= wj; nShort++; }
        }
        const prev = active[i - 2] ?? null;
        let tv = 0;
        let gw = 0;
        for (let j = 0; j < n; j++) {
          const a = w[j];
          gw += Math.abs(a);
          // the very first book is assumed to already exist, so day one costs nothing
          tv += prev ? Math.abs(a - prev[j]) : 0;
        }
        traded[i] = tv; // dollars bought + sold, in units of the one-side book
        turnover[i] = gw > 0 ? tv / gw : 0; // T-RexSim TVR = Σ|Δw| / Σ|w|  (2.0 = whole book replaced)
      } else {
        for (let j = 0; j < n; j++) {
          const r = ret1.data[base + j];
          if (Number.isFinite(r)) { bench += r; benchCnt++; }
        }
      }
      grossPnl[i] = g;
      pnl[i] = g - traded[i] * costRate;
      benchPnl[i] = benchCnt ? bench / benchCnt : 0;
      if (nPos) { positionsSum += nPos; positionDays++; longCntSum += nLong; shortCntSum += nShort; }

      /* information coefficient: signal at i-1 vs realised return at i */
      const sigBase = prevBase;
      idx.length = 0;
      for (let j = 0; j < n; j++) {
        const s = signal.data[sigBase + j];
        const r = ret1.data[base + j];
        if (Number.isFinite(s) && Number.isFinite(r)) idx.push(j);
      }
      if (idx.length >= 8) {
        xs.fill(Number.NaN);
        ys.fill(Number.NaN);
        for (const j of idx) {
          xs[j] = signal.data[sigBase + j];
          ys[j] = ret1.data[base + j];
        }
        ic[i] = pearson(xs, ys, idx);
        rowRanks(xs, n, rx);
        rowRanks(ys, n, ry);
        rankIc[i] = pearson(rx, ry, idx);
        for (const j of idx) {
          const b = Math.min(q - 1, Math.max(0, Math.floor(rx[j] * q)));
          qSum[b] += ys[j];
          qCnt[b]++;
        }
      }
    }

    if (positionDays === 0) {
      const missing = evalOut.variables.map((v) => provenanceOf(v)).filter((q) => q.status === "unavailable").map((q) => q.name);
      return fail(
        trimmed,
        config,
        new ExpressionError(
          `the book is empty — the signal is constant or missing on every day.${missing.length ? ` No real data exists for: ${missing.join(", ")}.` : ""}`,
          trimmed,
          0,
        ),
        started,
      );
    }

    /* ── aggregate statistics ── */
    const days = t - start - 1;
    const series = pnl.subarray(start + 1, t);
    let sum = 0;
    for (const v of series) sum += v;
    const mean = sum / Math.max(1, series.length);
    let varSum = 0;
    let downSum = 0;
    let downsideCount = 0;
    let best = -Infinity;
    let worst = Infinity;
    let wins = 0;
    let activeDays = 0;
    for (const v of series) {
      const d = v - mean;
      varSum += d * d;
      if (v < 0) { downSum += v * v; downsideCount++; }
      if (v > best) best = v;
      if (v < worst) worst = v;
      if (v > 0) wins++;
      if (v !== 0) activeDays++;
    }
    const sd = Math.sqrt(varSum / Math.max(1, series.length - 1));
    const downside = Math.sqrt(downSum / Math.max(1, downsideCount));
    const yearFraction = Math.max(1e-9, days / 252);

    const equity = new Float64Array(t);
    const benchmark = new Float64Array(t);
    const grossCurve = new Float64Array(t);
    const drawdown = new Float64Array(t);
    let cum = 1;
    let cumB = 1;
    let cumG = 1;
    let peak = 1;
    let maxDd = 0;
    for (let i = 0; i < t; i++) {
      if (i <= start) { equity[i] = 1; benchmark[i] = 1; grossCurve[i] = 1; drawdown[i] = 0; continue; }
      cum *= 1 + pnl[i];
      cumB *= 1 + benchPnl[i];
      cumG *= 1 + grossPnl[i];
      peak = Math.max(peak, cum);
      drawdown[i] = cum / peak - 1;
      maxDd = Math.min(maxDd, drawdown[i]);
      equity[i] = cum;
      benchmark[i] = cumB;
      grossCurve[i] = cumG;
    }

    let tvSum = 0;
    for (let i = start + 1; i < t; i++) tvSum += turnover[i];
    const tvDaily = tvSum / Math.max(1, days);
    const tvAnnual = tvDaily * 252;
    const costDrag = (cumG - cum) / Math.max(1e-9, cumG);

    /* Information Ratio vs the equal-weight universe benchmark */
    let activeSum = 0;
    let activeSq = 0;
    let activeCount = 0;
    for (let i = start + 1; i < t; i++) {
      const a = pnl[i] - benchPnl[i];
      activeSum += a;
      activeSq += a * a;
      activeCount++;
    }
    const activeMean = activeCount ? activeSum / activeCount : 0;
    const activeVar = activeCount > 1 ? Math.max(0, (activeSq - activeCount * activeMean * activeMean) / (activeCount - 1)) : 0;
    const trackingError = Math.sqrt(activeVar) * Math.sqrt(252);
    // T-RexSim reports the *daily* IR of the (dollar-neutral) book and TVR as a fraction of the book
    const ir = sd > 0 ? mean / sd : 0;
    const irAnn = ir * Math.sqrt(252);
    const tvrPct = tvDaily * 100;
    const irPerSqrtTvr = tvDaily > 0 ? ir / Math.sqrt(tvDaily) : 0;

    const icVals: number[] = [];
    const rankIcVals: number[] = [];
    for (let i = start + 1; i < t; i++) {
      if (Number.isFinite(ic[i])) icVals.push(ic[i]);
      if (Number.isFinite(rankIc[i])) rankIcVals.push(rankIc[i]);
    }
    const meanOf = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : Number.NaN);
    const stdOf = (arr: number[], m: number) =>
      arr.length > 1 ? Math.sqrt(arr.reduce((a, b) => a + (b - m) ** 2, 0) / (arr.length - 1)) : Number.NaN;
    const icMean = meanOf(icVals);
    const icStd = stdOf(icVals, icMean);
    const rankIcMean = meanOf(rankIcVals);
    const rankIcStd = stdOf(rankIcVals, rankIcMean);
    let m3 = 0;
    let m4 = 0;
    for (const v of series) {
      const z = sd > 0 ? (v - mean) / sd : 0;
      m3 += z ** 3;
      m4 += z ** 4;
    }
    const count = Math.max(1, series.length);

    const totalReturn = cum - 1;
    const cagr = Math.pow(Math.max(1e-9, cum), 1 / yearFraction) - 1;
    const sharpe = sd > 0 ? (mean / sd) * Math.sqrt(252) : 0;
    const sortino = downside > 0 ? (mean / downside) * Math.sqrt(252) : 0;
    const turnoverPct = tvDaily * 100;
    // WorldQuant-style fitness: sqrt(|returns|) * sharpe / max(turnover, 12.5%)
    const fitness =
      Math.sign(totalReturn || 1) * Math.sqrt(Math.abs(totalReturn * 100)) * (sharpe / Math.max(12.5, turnoverPct));
    const margin = tvSum > 0 ? totalReturn / tvSum : 0;

    /* leg returns per unit of exposure: the long-short spread the quantile chart implies */
    const longLegRet = longW > 0 ? longPnl / longW : 0;
    const shortLegRet = shortW > 0 ? shortPnl / shortW : 0; // pnl per unit of short exposure
    const spreadDaily = longLegRet + shortLegRet;

    const metrics: Metrics = {
      totalReturn: r4(totalReturn * 100),
      cagr: r4(cagr * 100),
      volatility: r4(sd * Math.sqrt(252) * 100),
      sharpe: r4(sharpe),
      ir: r4(ir),
      irAnn: r4(irAnn),
      ret: r4(mean * 252),
      tvr: r4(tvDaily),
      longBook: r4(longW / Math.max(1, days)),
      shortBook: r4(shortW / Math.max(1, days)),
      longCount: Math.round(longCntSum / Math.max(1, positionDays)),
      shortCount: Math.round(shortCntSum / Math.max(1, positionDays)),
      trackingError: r4(trackingError * 100),
      irPerSqrtTvr: r4(irPerSqrtTvr),
      sortino: r4(sortino),
      maxDrawdown: r4(maxDd * 100),
      calmar: r4(maxDd < 0 ? cagr / Math.abs(maxDd) : 0),
      fitness: r4(fitness),
      margin: r4(margin),
      turnoverDaily: r4(turnoverPct),
      turnoverAnnual: r4(tvAnnual * 100),
      costDrag: r4(costDrag * 100),
      icMean: r4(icMean),
      icStd: r4(icStd),
      icIr: r4(icStd > 0 ? icMean / icStd : 0),
      icTStat: r4(icStd > 0 ? (icMean / icStd) * Math.sqrt(icVals.length) : 0),
      icPositivePct: r4(icVals.length ? (100 * icVals.filter((v) => v > 0).length) / icVals.length : 0),
      rankIcMean: r4(rankIcMean),
      rankIcIr: r4(rankIcStd > 0 ? rankIcMean / rankIcStd : 0),
      longShortSpread: r4(spreadDaily * 252 * 100),
      avgDailyPnl: r4(mean * 10000),
      bestDay: r4(best * 100),
      worstDay: r4(worst * 100),
      hitRate: r4(activeDays ? (100 * wins) / activeDays : 0),
      skew: r4(m3 / count),
      kurtosis: r4(m4 / count - 3),
      tradingDays: days,
      avgPositions: Math.round(positionsSum / Math.max(1, positionDays)),
      signalCoverage: r4(evalOut.coverage),
      benchmarkReturn: r4((cumB - 1) * 100),
      alphaVsBenchmark: r4((cum - cumB) * 100),
    };

    /* ── curves (down-sampled for transport) ── */
    const maxPoints = 600;
    const step = Math.max(1, Math.ceil(days / maxPoints));
    const dates: string[] = [];
    const eqArr: number[] = [];
    const ddArr: number[] = [];
    const bmArr: number[] = [];
    const grArr: number[] = [];
    const icDates: string[] = [];
    const icArr: number[] = [];
    const rankIcArr: number[] = [];
    const icCum: number[] = [];
    let icAccum = 0;
    for (let i = start + 1; i < t; i++) {
      if (Number.isFinite(ic[i])) icAccum += ic[i];
      if ((i - start) % step !== 0 && i !== t - 1) continue;
      dates.push(ctx.cal.dates[i]);
      eqArr.push(r6(equity[i]));
      ddArr.push(r6(drawdown[i]));
      bmArr.push(r6(benchmark[i]));
      grArr.push(r6(grossCurve[i]));
      icDates.push(ctx.cal.dates[i]);
      icArr.push(r6(ic[i]));
      rankIcArr.push(r6(rankIc[i]));
      icCum.push(r6(icAccum));
    }

    const qLabels: string[] = [];
    const qValues: number[] = [];
    const qCounts: number[] = [];
    for (let b = 0; b < q; b++) {
      qLabels.push(b === 0 ? `Q1 (short)` : b === q - 1 ? `Q${q} (long)` : `Q${b + 1}`);
      qValues.push(r4((qSum[b] / Math.max(1, qCnt[b])) * 252 * 100));
      qCounts.push(Math.round(qCnt[b]));
    }

    /* ── monthly returns ── */
    const yearSet = new Set<number>();
    for (let i = start + 1; i < t; i++) yearSet.add(Number(ctx.cal.dates[i].slice(0, 4)));
    const yearList = [...yearSet].sort();
    const monthAccum = new Map<string, number>();
    for (let i = start + 1; i < t; i++) {
      const key = ctx.cal.dates[i].slice(0, 7);
      monthAccum.set(key, (monthAccum.get(key) ?? 1) * (1 + pnl[i]));
    }
    const monthly = yearList.map((y) =>
      Array.from({ length: 12 }, (_, m) => {
        const v = monthAccum.get(`${y}-${String(m + 1).padStart(2, "0")}`);
        return v === undefined ? null : r4((v - 1) * 100);
      }),
    );

    /* ── last holdings ── */
    let lastW: Float64Array | null = null;
    let lastIdx = t - 2;
    for (let i = t - 2; i >= start; i--) {
      if (active[i]) { lastW = active[i]; lastIdx = i; break; }
    }
    const rows: PositionRow[] = [];
    if (lastW) {
      const base = lastIdx * n;
      for (let j = 0; j < n; j++) {
        if (lastW[j] === 0) continue;
        rows.push({
          ticker: ctx.tickers[j],
          weight: r6(lastW[j]),
          signal: r6(signal.data[base + j]),
          sector: Math.round(sector.data[base + j]),
          industry: Math.round(industry.data[base + j]),
          ret1: r6(ret1.data[(lastIdx + 1) * n + j]),
          close: r4(close.data[base + j]),
        });
      }
    }
    rows.sort((a, b) => b.weight - a.weight);
    const longRows = rows.filter((r) => r.weight > 0).slice(0, 15);
    const shortRows = rows.filter((r) => r.weight < 0).slice(-15).reverse();

    return {
      ok: true,
      expression: trimmed,
      config: cfgOut,
      variablesUsed: evalOut.variables,
      metrics,
      curves: { dates, equity: eqArr, drawdown: ddArr, benchmark: bmArr, gross: grArr },
      quantileReturns: { labels: qLabels, values: qValues, counts: qCounts },
      icSeries: { dates: icDates, ic: icArr, rankIc: rankIcArr, cumulative: icCum },
      monthlyReturns: { years: yearList, values: monthly },
      positions: { date: ctx.cal.dates[Math.min(t - 1, lastIdx + 1)], long: longRows, short: shortRows },
      signal: { min: r6(evalOut.min), max: r6(evalOut.max), mean: r6(evalOut.mean), coverage: r4(evalOut.coverage) },
      durationMs: Date.now() - started,
      dataMode: ctx.real ? "real" : "synthetic",
      dataQuality: evalOut.variables.map((v) => provenanceOf(v)),
      usedAlphaVariable: evalOut.usedAlphaVariable,
      universe: { names: n, start: ctx.cal.dates[Math.min(t - 1, start + 1)], end: ctx.cal.dates[t - 1] },
    };
  } catch (err) {
    return fail(trimmed, config, err, started);
  }
}
