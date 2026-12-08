import { describe, expect, it } from "vitest";
import { annualizedReturn, annualizedVol, correlation, drawdown, informationRatio, irOverSqrtTvr, sharpe, std, winRate, histogram } from "@/engine/metrics/metrics";
import { round } from "./helpers";

describe("return / risk metrics", () => {
  it("annualised return (compound & additive) and volatility", () => {
    const r = [0.01, 0.01, 0.01, 0.01];
    expect(round(annualizedReturn(r, 252, "compound")!)).toBe(round(Math.pow(1.01, 252) - 1));
    expect(round(annualizedReturn(r, 252, "additive")!)).toBe(round(0.01 * 252));
    expect(annualizedVol(r, 252)).toBe(0); // zero vol
    expect(std([0.01])).toBeNull(); // insufficient observations
    expect(annualizedReturn([], 252, "compound")).toBeNull();
  });

  it("Sharpe: null on zero volatility / insufficient data; scales with sqrt(AF)", () => {
    expect(sharpe([0.01, 0.01, 0.01], 252)).toBeNull();
    expect(sharpe([0.01], 252)).toBeNull();
    const r = [0.02, -0.01, 0.03, 0.0];
    const m = 0.01;
    const s = Math.sqrt(((0.01) ** 2 + (0.02) ** 2 + (0.02) ** 2 + (0.01) ** 2) / 3);
    expect(round(sharpe(r, 252)!)).toBe(round((m / s) * Math.sqrt(252)));
    // risk-free is subtracted per day
    expect(sharpe(r, 252, 0.0252)!).toBeLessThan(sharpe(r, 252)!);
  });

  it("information ratio = annualised mean active / annualised tracking error", () => {
    const port = [0.02, 0.0, 0.03, 0.01];
    const bench = [0.01, 0.01, 0.01, 0.01];
    const active = port.map((v, i) => v - bench[i]); // [0.01,-0.01,0.02,0]
    const m = 0.005;
    const s = Math.sqrt(((0.005) ** 2 + (0.015) ** 2 + (0.015) ** 2 + (0.005) ** 2) / 3);
    expect(round(informationRatio(active, 252)!)).toBe(round((m * 252) / (s * Math.sqrt(252))));
    expect(informationRatio([0.01, 0.01], 252)).toBeNull(); // zero tracking error
    expect(informationRatio([], 252)).toBeNull();
  });

  it("IR / sqrt(TVR) handles zero / invalid turnover without misleading output", () => {
    expect(irOverSqrtTvr(1.2, 0.36)).toBe(2);
    expect(irOverSqrtTvr(1.2, 0)).toBeNull();
    expect(irOverSqrtTvr(1.2, null)).toBeNull();
    expect(irOverSqrtTvr(null, 0.5)).toBeNull();
    expect(irOverSqrtTvr(1.2, NaN)).toBeNull();
    expect(irOverSqrtTvr(1.2, -0.1)).toBeNull();
  });

  it("win rate ignores zero days", () => {
    expect(winRate([0.01, -0.01, 0, 0.02])).toBe(2 / 3);
    expect(winRate([0, 0])).toBeNull();
  });

  it("correlation", () => {
    expect(round(correlation([1, 2, 3, 4], [2, 4, 6, 8])!)).toBe(1);
    expect(round(correlation([1, 2, 3, 4], [-1, -2, -3, -4])!)).toBe(-1);
    expect(correlation([1, 1, 1], [1, 2, 3])).toBeNull();
    expect(correlation([1, 2], [1, 2])).toBeNull(); // insufficient
  });

  it("histogram bins values", () => {
    const h = histogram([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5, 100);
    expect(h.counts.reduce((a, b) => a + b, 0)).toBe(11);
    expect(h.edges).toHaveLength(6);
  });
});

describe("drawdown", () => {
  it("compound convention: equity, max drawdown, peak/trough, recovery", () => {
    // equity: 1.10, 0.99, 0.891, 1.0692, 1.1761 (recovers above 1.10 at index 4)
    const r = [0.1, -0.1, -0.1, 0.2, 0.1];
    const d = drawdown(r, "compound");
    expect(Array.from(d.equity, (v) => round(v, 4))).toEqual([1.1, 0.99, 0.891, 1.0692, 1.1761]);
    expect(round(d.maxDrawdown, 4)).toBe(round(0.891 / 1.1 - 1, 4));
    expect(d.peakIndex).toBe(0);
    expect(d.troughIndex).toBe(2);
    expect(d.durationDays).toBe(2);
    expect(d.recoveryIndex).toBe(4);
    expect(d.recoveryDays).toBe(2);
    expect(d.currentDrawdown).toBe(0);
    expect(d.series[1]).toBeCloseTo(-0.1, 10);
  });

  it("additive convention and unrecovered drawdown", () => {
    const r = [0.1, -0.05, -0.1];
    const d = drawdown(r, "additive");
    expect(Array.from(d.equity, (v) => round(v))).toEqual([1.1, 1.05, 0.95]);
    expect(round(d.maxDrawdown)).toBe(-0.15);
    expect(d.recoveryIndex).toBeNull();
    expect(d.recoveryDays).toBeNull();
    expect(round(d.currentDrawdown)).toBe(-0.15);
    expect(d.longestUnderwaterDays).toBe(2);
  });

  it("empty and flat series", () => {
    const e = drawdown([], "compound");
    expect(e.maxDrawdown).toBe(0);
    expect(e.peakIndex).toBeNull();
    const f = drawdown([0, 0, 0], "compound");
    expect(f.maxDrawdown).toBe(0);
    expect(f.durationDays).toBeNull();
  });

  it("NaN returns are treated as flat days", () => {
    const d = drawdown([0.1, NaN, -0.1], "compound");
    expect(round(d.equity[1])).toBe(1.1);
  });
});
