import { describe, expect, it } from "vitest";
import { runBacktest } from "@/engine/backtest/engine";
import { normalizeConfig } from "@/engine/backtest/config";
import { constructWeights } from "@/engine/portfolio/construct";
import { makePanel, round } from "./helpers";

/**
 * 4 securities, 5 dates. ret1[t][i] is the return earned from close t-1 to close t.
 * Signal at t ranks securities; with lag 1 the portfolio earns ret1[t+1].
 */
const ret1 = [
  [0.0, 0.0, 0.0, 0.0],
  [0.01, 0.02, -0.01, -0.02],
  [0.03, -0.01, 0.0, 0.02],
  [-0.01, 0.01, 0.02, -0.03],
  [0.02, 0.0, -0.02, 0.01],
];
const cfg = (o: Record<string, unknown> = {}) =>
  normalizeConfig({ minUniverseSize: 2, longQuantile: 0.25, shortQuantile: 0.25, transactionCostBps: 0, slippageBps: 0, benchmark: "none", ...o });

function sig(matrix: number[][]) {
  const N = matrix[0].length;
  const arr = new Float64Array(matrix.length * N);
  matrix.forEach((r, t) => r.forEach((v, i) => (arr[t * N + i] = v)));
  return arr;
}

describe("signal → position timing (lookahead prevention)", () => {
  it("signal at t earns ret1 at t+1 and never ret1 at t", () => {
    const panel = makePanel({ ret1 });
    // Signal prefers S1 at t=0, S2 at t=1, S3 at t=2, S4 at t=3; short the opposite.
    const s = sig([
      [4, 1, 2, 3],
      [1, 4, 2, 3],
      [1, 2, 4, 3],
      [1, 2, 3, 4],
      [1, 2, 3, 4],
    ]);
    const r = runBacktest(panel, s, cfg());
    expect(r.dates).toEqual(["2020-01-02", "2020-01-03", "2020-01-04", "2020-01-05"]);
    // t=0: long S1 (+0.5), short S2 (-0.5) → earns ret1[1]: 0.5*0.01 - 0.5*0.02 = -0.005
    expect(round(r.series.gross[0])).toBe(-0.005);
    // t=1: long S2, short S1 → ret1[2]: 0.5*(-0.01) - 0.5*0.03 = -0.02
    expect(round(r.series.gross[1])).toBe(-0.02);
    // t=2: long S3, short S1 → ret1[3]: 0.5*0.02 - 0.5*(-0.01) = 0.015
    expect(round(r.series.gross[2])).toBe(0.015);
  });

  it("a perfect-foresight signal built from ret1 itself does NOT profit (because it is lagged)", () => {
    const panel = makePanel({ ret1 });
    const foresight = sig(ret1); // ranks today's return — information known only at close t
    const r = runBacktest(panel, foresight, cfg());
    // if the engine leaked, every day would be positive; instead returns follow t+1 which is unrelated
    expect(r.series.gross.some((v) => v < 0)).toBe(true);
  });

  it("signalLag = 2 shifts returns by two days", () => {
    const panel = makePanel({ ret1 });
    const s = sig([
      [4, 1, 2, 3],
      [4, 1, 2, 3],
      [4, 1, 2, 3],
      [4, 1, 2, 3],
      [4, 1, 2, 3],
    ]);
    const r = runBacktest(panel, s, cfg({ signalLag: 2 }));
    expect(r.dates[0]).toBe("2020-01-03");
    expect(round(r.series.gross[0])).toBe(round(0.5 * 0.03 - 0.5 * -0.01));
  });
});

describe("portfolio construction", () => {
  it("long-short equal-weight quantiles are dollar neutral with unit gross", () => {
    const s = sig([[5, 4, 3, 2, 1, 0, -1, -2, -3, -4]]);
    const out = constructWeights({ signal: s, group: null, t: 0, N: 10, config: cfg({ longQuantile: 0.2, shortQuantile: 0.2 }) });
    const w = Array.from(out.weights);
    expect(out.nLong).toBe(2);
    expect(out.nShort).toBe(2);
    expect(round(w.filter((x) => x > 0).reduce((a, b) => a + b, 0))).toBe(0.5);
    expect(round(w.filter((x) => x < 0).reduce((a, b) => a + b, 0))).toBe(-0.5);
    expect(w[0]).toBe(0.25);
    expect(w[9]).toBe(-0.25);
  });

  it("long-only sums to gross leverage with no shorts", () => {
    const s = sig([[5, 4, 3, 2, 1]]);
    const out = constructWeights({ signal: s, group: null, t: 0, N: 5, config: cfg({ portfolioType: "long_only", longQuantile: 0.4, grossLeverage: 2 }) });
    const w = Array.from(out.weights);
    expect(round(w.reduce((a, b) => a + b, 0))).toBe(2);
    expect(w.every((x) => x >= 0)).toBe(true);
    expect(out.nShort).toBe(0);
  });

  it("skips dates with too few valid signals (empty portfolio)", () => {
    const s = sig([[1, NaN, NaN, NaN]]);
    const out = constructWeights({ signal: s, group: null, t: 0, N: 4, config: cfg({ minUniverseSize: 2 }) });
    expect(out.skipped).toBe(true);
    expect(Array.from(out.weights).every((x) => x === 0)).toBe(true);
  });

  it("group neutrality makes each group dollar neutral", () => {
    const s = sig([[1, 2, 3, 4, 10, 20, 30, 40]]);
    const g = sig([[1, 1, 1, 1, 2, 2, 2, 2]]);
    const out = constructWeights({ signal: s, group: g, t: 0, N: 8, config: cfg({ neutralizeBy: "sector", longQuantile: 0.25, shortQuantile: 0.25 }) });
    const w = Array.from(out.weights);
    expect(round(w.slice(0, 4).reduce((a, b) => a + b, 0))).toBe(0);
    expect(round(w.slice(4).reduce((a, b) => a + b, 0))).toBe(0);
    expect(round(w.reduce((a, b) => a + Math.abs(b), 0))).toBe(1);
  });

  it("position cap limits |w| and renormalises", () => {
    const s = sig([[3, 2, 1, 0, -1, -2]]);
    const out = constructWeights({ signal: s, group: null, t: 0, N: 6, config: cfg({ longQuantile: 0.5, shortQuantile: 0.5, maxPositionWeight: 0.2 }) });
    const w = Array.from(out.weights);
    expect(Math.max(...w.map(Math.abs))).toBeLessThanOrEqual(0.2 + 1e-9);
  });

  it("signal weighting uses demeaned signal values as positions", () => {
    const s = sig([[1, 2, 3, 4]]);
    const out = constructWeights({ signal: s, group: null, t: 0, N: 4, config: cfg({ weighting: "signal" }) });
    expect(Array.from(out.weights).map((v) => round(v))).toEqual([-0.375, -0.125, 0.125, 0.375]);
  });
});

describe("rebalancing, turnover and costs", () => {
  const panel = makePanel({ ret1 });
  const flip = sig([
    [4, 1, 2, 3],
    [1, 4, 2, 3],
    [4, 1, 2, 3],
    [1, 4, 2, 3],
    [4, 1, 2, 3],
  ]);

  it("turnover: initial build counts as one-sided 0.5 (half of Σ|Δw| = 1), full flip = 1.0", () => {
    const r = runBacktest(panel, flip, cfg({ turnoverConvention: "one_sided" }));
    expect(r.series.turnover.map((v) => round(v))).toEqual([0.5, 1, 1, 1]);
    const r2 = runBacktest(panel, flip, cfg({ turnoverConvention: "two_sided" }));
    expect(r2.series.turnover.map((v) => round(v))).toEqual([1, 2, 2, 2]);
  });

  it("costs are charged on traded notional at the first return date after each rebalance", () => {
    const r = runBacktest(panel, flip, cfg({ transactionCostBps: 10 }));
    expect(r.series.cost.map((v) => round(v))).toEqual([0.001, 0.002, 0.002, 0.002]);
    expect(r.series.net.map((v, i) => round(v - r.series.gross[i]))).toEqual([-0.001, -0.002, -0.002, -0.002]);
    expect(round(r.metrics.totalCosts!)).toBe(0.007);
  });

  it("rebalanceEvery=2 holds weights and produces zero turnover on off days", () => {
    const rotating = sig([
      [4, 1, 2, 3], // long S1 short S2
      [1, 4, 2, 3],
      [2, 3, 4, 1], // long S3 short S4 (complete change vs t=0)
      [2, 3, 1, 4],
      [4, 1, 2, 3],
    ]);
    const r = runBacktest(panel, rotating, cfg({ rebalanceEvery: 2 }));
    expect(r.series.turnover.map((v) => round(v))).toEqual([0.5, 0, 1, 0]);
    expect(r.series.nLong).toEqual([1, 1, 1, 1]);
    // identical signal on the rebalance date → no trades
    const r2 = runBacktest(panel, flip, cfg({ rebalanceEvery: 2 }));
    expect(r2.series.turnover.map((v) => round(v))).toEqual([0.5, 0, 0, 0]);
  });

  it("constant signal has zero turnover after the initial build and IR/√TVR is still defined; truly zero TVR → null", () => {
    const constant = sig(Array(5).fill([4, 1, 2, 3]));
    const r = runBacktest(panel, constant, cfg());
    expect(r.series.turnover.slice(1).every((v) => v === 0)).toBe(true);
    expect(r.metrics.tvr).toBeGreaterThan(0);
    // An all-skipped run has no trades at all
    const empty = sig(Array(5).fill([NaN, NaN, NaN, NaN]));
    const e = runBacktest(panel, empty, cfg());
    expect(e.metrics.tvr === 0 || e.metrics.tvr === null).toBe(true);
    expect(e.metrics.irOverSqrtTvr).toBeNull();
    expect(e.metrics.sharpe).toBeNull(); // zero volatility
    expect(e.metrics.skippedDates).toBe(4);
  });

  it("missing returns on held positions contribute 0 and are counted", () => {
    const withGap = ret1.map((r) => [...r]) as (number | null)[][];
    withGap[1][0] = null;
    const p = makePanel({ ret1: withGap });
    const r = runBacktest(p, flip, cfg());
    expect(r.diagnostics.missingReturnsOnHeld).toBe(1);
    expect(round(r.series.gross[0])).toBe(round(-0.5 * 0.02));
  });

  it("long and short legs sum to gross; benchmark produces active series", () => {
    const p = makePanel({ ret1, ret1_spx: ret1.map((r) => Array(4).fill(r[0])) });
    const r = runBacktest(p, flip, cfg({ benchmark: "ret1_spx" }));
    r.series.gross.forEach((g, i) => expect(round(g)).toBe(round(r.series.long[i] + r.series.short[i])));
    expect(r.series.benchmark).not.toBeNull();
    expect(r.series.active!.map((v, i) => round(v))).toEqual(r.series.net.map((v, i) => round(v - r.series.benchmark![i])));
    expect(r.metrics.irIsMeanToVol).toBe(0);
    const r2 = runBacktest(p, flip, cfg({ benchmark: "none" }));
    expect(r2.metrics.irIsMeanToVol).toBe(1);
    expect(r2.metricNotes.ir).toMatch(/No benchmark/);
  });

  it("date-range slicing evaluates only inside the window", () => {
    const r = runBacktest(panel, flip, cfg({ startDate: "2020-01-02", endDate: "2020-01-04" }));
    expect(r.dates).toEqual(["2020-01-03", "2020-01-04"]);
  });

  it("quantile diagnostics are computed with the same lag", () => {
    const r = runBacktest(panel, flip, cfg({ numQuantiles: 2 }));
    expect(r.diagnostics.quantiles).toHaveLength(2);
    expect(r.diagnostics.quantiles[0].cum.length).toBe(4);
  });
});
