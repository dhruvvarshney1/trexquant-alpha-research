import { describe, expect, it } from "vitest";
import { runFormula } from "@/engine/parser/evaluator";
import { listOperators } from "@/engine/operators/registry";
import { makePanel, col, toMatrix, round } from "./helpers";

// Two securities; S1 is a clean ramp, S2 has a NaN gap. 6 dates.
const x = [
  [1, 10],
  [2, 20],
  [3, null],
  [4, 40],
  [5, 50],
  [6, 60],
];
const y = [
  [2, 1],
  [4, 3],
  [6, 2],
  [8, 5],
  [10, 4],
  [12, 7],
];
const panel = () => makePanel({ x, y, g: Array(6).fill([1, 2]) });
const run = (f: string, p = panel()) => runFormula(f, p).result.signal;
const T = 6,
  N = 2;

describe("time-series operators (per security, backward-looking, warm-up NaN)", () => {
  it("ts_mean / ts_sum / ts_std / ts_min / ts_max", () => {
    expect(col(run("ts_mean(x, 3)"), T, N, 0)).toEqual([null, null, 2, 3, 4, 5]);
    // S2 has NaN at t=2: windows containing it use the remaining valid obs (>= ceil(3/2)=2)
    expect(col(run("ts_mean(x, 3)"), T, N, 1)).toEqual([null, null, 15, 30, 45, 50]);
    expect(col(run("ts_sum(x, 2)"), T, N, 0)).toEqual([null, 3, 5, 7, 9, 11]);
    expect(col(run("ts_std(x, 3)"), T, N, 0)).toEqual([null, null, 1, 1, 1, 1]);
    expect(col(run("ts_min(x, 3)"), T, N, 0)).toEqual([null, null, 1, 2, 3, 4]);
    expect(col(run("ts_max(x, 3)"), T, N, 0)).toEqual([null, null, 3, 4, 5, 6]);
  });

  it("ts_delay / ts_delta use the exact lagged row", () => {
    expect(col(run("ts_delay(x, 2)"), T, N, 0)).toEqual([null, null, 1, 2, 3, 4]);
    expect(col(run("ts_delay(x, 1)"), T, N, 1)).toEqual([null, 10, 20, null, 40, 50]);
    expect(col(run("ts_delta(x, 1)"), T, N, 0)).toEqual([null, 1, 1, 1, 1, 1]);
    expect(col(run("ts_delta(x, 1)"), T, N, 1)).toEqual([null, 10, null, null, 10, 10]);
  });

  it("ts_rank scales to [0,1] with ties", () => {
    expect(col(run("ts_rank(x, 3)"), T, N, 0)).toEqual([null, null, 1, 1, 1, 1]);
    const p = makePanel({ z: [[3], [1], [2], [2]] });
    expect(col(run("ts_rank(z, 3)", p), 4, 1, 0)).toEqual([null, null, 0.5, 0.75]);
  });

  it("ts_zscore", () => {
    expect(col(run("ts_zscore(x, 3)"), T, N, 0)).toEqual([null, null, 1, 1, 1, 1]);
  });

  it("ts_corr / ts_covariance", () => {
    expect(col(run("ts_corr(x, y, 3)"), T, N, 0)).toEqual([null, null, 1, 1, 1, 1]);
    expect(col(run("ts_covariance(x, y, 3)"), T, N, 0)).toEqual([null, null, 2, 2, 2, 2]);
    // zero variance → NaN correlation
    const p = makePanel({ a: [[1], [1], [1]], b: [[1], [2], [3]] });
    expect(col(run("ts_corr(a, b, 3)", p), 3, 1, 0)).toEqual([null, null, null]);
  });

  it("ts_argmax / ts_argmin return days since extreme", () => {
    const p = makePanel({ z: [[5], [1], [3], [2]] });
    expect(col(run("ts_argmax(z, 3)", p), 4, 1, 0)).toEqual([null, null, 2, 1]);
    expect(col(run("ts_argmin(z, 3)", p), 4, 1, 0)).toEqual([null, null, 1, 2]);
  });

  it("ts_norm min-max normalises within the window", () => {
    expect(col(run("ts_norm(x, 3)"), T, N, 0)).toEqual([null, null, 1, 1, 1, 1]);
    const p = makePanel({ z: [[0], [10], [5]] });
    expect(col(run("ts_norm(z, 3)", p), 3, 1, 0)).toEqual([null, null, 0.5]);
  });

  it("ts_fill forward-fills up to d days without using the future", () => {
    expect(col(run("ts_fill(x, 1)"), T, N, 1)).toEqual([10, 20, 20, 40, 50, 60]);
    const p = makePanel({ z: [[1], [null], [null], [null], [2]] });
    expect(col(run("ts_fill(z, 2)", p), 5, 1, 0)).toEqual([1, 1, 1, null, 2]);
  });

  it("ts_decay_linear and ts_mean_exp weight recent observations more", () => {
    // window 3 over [1,2,3]: (3*3 + 2*2 + 1*1)/6 = 14/6
    expect(col(run("ts_decay_linear(x, 3)"), T, N, 0)[2]).toBe(round(14 / 6));
    const e = col(run("ts_mean_exp(x, 3, 1)"), T, N, 0)[2]!; // weights 1, .5, .25 on 3,2,1
    expect(e).toBe(round((3 + 1 + 0.25) / 1.75));
  });

  it("never uses future data (changing the future leaves earlier outputs unchanged)", () => {
    const a = col(run("ts_mean(x, 3)"), T, N, 0);
    const mutated = x.map((r) => [...r]);
    mutated[5][0] = 1000;
    const b = col(run("ts_mean(x, 3)", makePanel({ x: mutated, y, g: Array(6).fill([1, 2]) })), T, N, 0);
    expect(a.slice(0, 5)).toEqual(b.slice(0, 5));
    expect(a[5]).not.toEqual(b[5]);
  });

  it("groups strictly by security (one security's values never leak into another)", () => {
    const p = makePanel({ z: [[1, 100], [2, 200], [3, 300]] });
    expect(toMatrix(run("ts_mean(z, 2)", p), 3, 2)).toEqual([[null, null], [1.5, 150], [2.5, 250]]);
  });
});

describe("cross-sectional operators (per date)", () => {
  it("cs_rank with ties, cs_zscore, cs_demean", () => {
    const p = makePanel({ z: [[3, 1, 2, 2, null]] });
    expect(toMatrix(run("cs_rank(z)", p), 1, 5)).toEqual([[1, 0, 0.5, 0.5, null]]);
    const q = makePanel({ z: [[1, 2, 3]] });
    expect(toMatrix(run("cs_zscore(z)", q), 1, 3)).toEqual([[-1, 0, 1]]);
    expect(toMatrix(run("cs_demean(z)", q), 1, 3)).toEqual([[-1, 0, 1]]);
  });

  it("cs_scale normalises gross to target and handles all-zero rows", () => {
    const p = makePanel({ z: [[1, -1, 2], [0, 0, 0]] });
    expect(toMatrix(run("cs_scale(z)", p), 2, 3)).toEqual([[0.25, -0.25, 0.5], [null, null, null]]);
    expect(toMatrix(run("cs_scale(z, 2)", p), 2, 3)[0]).toEqual([0.5, -0.5, 1]);
  });

  it("cs_winsor clips at mean ± k·std", () => {
    const p = makePanel({ z: [[0, 0, 0, 0, 100]] });
    const out = toMatrix(run("cs_winsor(z, 1)", p), 1, 5)[0] as number[];
    expect(out[4]).toBeLessThan(100);
    expect(out[0]).toBe(0);
  });

  it("cs_indneut subtracts the group mean per date", () => {
    const p = makePanel({ z: [[1, 3, 10, 30]], grp: [[1, 1, 2, 2]] });
    expect(toMatrix(run("cs_indneut(z, grp)", p), 1, 4)).toEqual([[-1, 1, -10, 10]]);
    const q = makePanel({ z: [[1, 3, 10]], grp: [[1, 1, null]] });
    expect(toMatrix(run("cs_indneut(z, grp)", q), 1, 3)).toEqual([[-1, 1, null]]);
  });

  it("cs_factorneut removes the linear exposure", () => {
    // z = 2*f + 1 exactly → residuals 0
    const p = makePanel({ z: [[3, 5, 7, 9]], f: [[1, 2, 3, 4]] });
    expect(toMatrix(run("cs_factorneut(z, f)", p), 1, 4)).toEqual([[0, 0, 0, 0]]);
    const q = makePanel({ z: [[3, 5]], f: [[1, 2]] }); // n<3 → NaN
    expect(toMatrix(run("cs_factorneut(z, f)", q), 1, 2)).toEqual([[null, null]]);
  });

  it("operates on each date independently", () => {
    const p = makePanel({ z: [[1, 2], [100, 0]] });
    expect(toMatrix(run("cs_rank(z)", p), 2, 2)).toEqual([[0, 1], [1, 0]]);
  });
});

describe("utility operators", () => {
  it("abs/sign/log/sqrt/power/signlog/zero2nan/nan2zero", () => {
    const p = makePanel({ z: [[-4, 0, 4, null]] });
    expect(toMatrix(run("abs(z)", p), 1, 4)).toEqual([[4, 0, 4, null]]);
    expect(toMatrix(run("sign(z)", p), 1, 4)).toEqual([[-1, 0, 1, null]]);
    expect(toMatrix(run("log(z)", p), 1, 4)).toEqual([[null, null, round(Math.log(4)), null]]);
    expect(toMatrix(run("sqrt(z)", p), 1, 4)).toEqual([[null, 0, 2, null]]);
    expect(toMatrix(run("power(z, 2)", p), 1, 4)).toEqual([[16, 0, 16, null]]);
    expect(toMatrix(run("at_signlog(z)", p), 1, 4)).toEqual([[-round(Math.log(5)), 0, round(Math.log(5)), null]]);
    expect(toMatrix(run("at_zero2nan(z)", p), 1, 4)).toEqual([[-4, null, 4, null]]);
    expect(toMatrix(run("at_nan2zero(z)", p), 1, 4)).toEqual([[-4, 0, 4, 0]]);
    expect(toMatrix(run("inverse(z)", p), 1, 4)).toEqual([[-0.25, null, 0.25, null]]);
    expect(toMatrix(run("if_else(z > 0, 1, -1)", p), 1, 4)).toEqual([[-1, -1, 1, null]]);
    expect(toMatrix(run("max(z, 0)", p), 1, 4)).toEqual([[0, 0, 4, null]]);
  });

  it("every registered operator has documentation and a signature", () => {
    for (const op of listOperators()) {
      expect(op.summary.length).toBeGreaterThan(5);
      expect(op.semantics.length).toBeGreaterThan(5);
      expect(op.args.length).toBeGreaterThan(0);
    }
    const names = listOperators().map((o) => o.name);
    for (const required of ["ts_mean", "ts_std", "ts_sum", "ts_min", "ts_max", "ts_rank", "ts_zscore", "ts_corr", "ts_covariance", "ts_delta", "ts_delay", "ts_argmax", "ts_argmin", "ts_norm", "ts_fill", "ts_decay_linear", "ts_mean_exp", "cs_rank", "cs_zscore", "cs_scale", "cs_winsor", "cs_indneut", "cs_factorneut", "abs", "sign", "log", "sqrt", "power", "at_zero2nan", "at_nan2zero", "at_signlog"]) {
      expect(names).toContain(required);
    }
  });
});
