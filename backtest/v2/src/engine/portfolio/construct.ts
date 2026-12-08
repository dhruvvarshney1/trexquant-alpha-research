import { BacktestConfig } from "../backtest/config";
import { rankRow } from "../operators/crosssection";

/**
 * Portfolio construction: maps one date's signal row to target weights.
 *
 * Output weights satisfy (when a portfolio is formed):
 *   long_short: sum(w>0) = +G/2, sum(w<0) = -G/2, sum|w| = G
 *   long_only : sum(w) = G, all w >= 0
 * where G = grossLeverage. Dates with fewer than minUniverseSize valid
 * signals produce an all-zero row (flat) and are counted as skipped.
 *
 * Group neutrality (sector/industry/subindustry): the selection and
 * weighting are performed inside each group; each group's long and short
 * legs are sized proportionally to the group's share of the universe, so
 * every group is dollar-neutral in long_short mode and weighted by universe
 * share in long_only mode.
 */

export interface ConstructInput {
  signal: Float64Array; // full panel
  group: Float64Array | null; // full panel (classification codes) or null
  t: number;
  N: number;
  config: BacktestConfig;
  /** optional eligibility mask (e.g. security has a return tomorrow); NaN/0 = ineligible */
  eligible?: Float64Array | null;
}

export interface ConstructOutput {
  weights: Float64Array; // length N
  nLong: number;
  nShort: number;
  nValid: number;
  skipped: boolean;
}

export function constructWeights(inp: ConstructInput): ConstructOutput {
  const { signal, group, t, N, config } = inp;
  const start = t * N;
  const weights = new Float64Array(N);
  const valid: number[] = [];
  for (let i = 0; i < N; i++) {
    const v = signal[start + i];
    if (v !== v) continue;
    if (group && group[start + i] !== group[start + i]) continue;
    valid.push(i);
  }
  if (valid.length < config.minUniverseSize) return { weights, nLong: 0, nShort: 0, nValid: valid.length, skipped: true };

  // Partition into groups (single group when no neutrality).
  const groups = new Map<number, number[]>();
  for (const i of valid) {
    const g = group ? group[start + i] : 0;
    const arr = groups.get(g);
    if (arr) arr.push(i);
    else groups.set(g, [i]);
  }

  const raw = new Float64Array(N); // signed raw weights before global scaling
  for (const [, members] of groups) {
    const share = members.length / valid.length;
    weightGroup(signal, start, members, config, raw, share);
  }

  // Position cap: iterative clip + renormalise per side.
  if (config.maxPositionWeight !== null) applyCap(raw, config);

  // Global scaling to gross leverage with per-side targets.
  let L = 0,
    S = 0;
  for (let i = 0; i < N; i++) {
    if (raw[i] > 0) L += raw[i];
    else if (raw[i] < 0) S -= raw[i];
  }
  const G = config.grossLeverage;
  let nLong = 0,
    nShort = 0;
  if (config.portfolioType === "long_short") {
    if (L <= 0 || S <= 0) return { weights, nLong: 0, nShort: 0, nValid: valid.length, skipped: true };
    for (let i = 0; i < N; i++) {
      if (raw[i] > 0) {
        weights[i] = (raw[i] / L) * (G / 2);
        nLong++;
      } else if (raw[i] < 0) {
        weights[i] = (raw[i] / S) * (G / 2);
        nShort++;
      }
    }
  } else {
    if (L <= 0) return { weights, nLong: 0, nShort: 0, nValid: valid.length, skipped: true };
    for (let i = 0; i < N; i++) {
      if (raw[i] > 0) {
        weights[i] = (raw[i] / L) * G;
        nLong++;
      }
    }
  }
  return { weights, nLong, nShort, nValid: valid.length, skipped: false };
}

function weightGroup(signal: Float64Array, start: number, members: number[], config: BacktestConfig, raw: Float64Array, share: number) {
  const n = members.length;
  if (config.weighting === "signal") {
    // Use signal values directly as positions (TREXSIM-style). long_short: demean first.
    let mean = 0;
    if (config.portfolioType === "long_short") {
      for (const i of members) mean += signal[start + i];
      mean /= n;
    }
    let L = 0,
      S = 0;
    for (const i of members) {
      const v = signal[start + i] - mean;
      if (config.portfolioType === "long_only" && v <= 0) continue;
      raw[i] = v;
      if (v > 0) L += v;
      else S -= v;
    }
    // normalise legs within the group to the group's share
    for (const i of members) {
      if (raw[i] > 0 && L > 0) raw[i] = (raw[i] / L) * share;
      else if (raw[i] < 0 && S > 0) raw[i] = (raw[i] / S) * share;
    }
    return;
  }
  // rank within group → [0,1]
  const sub = new Float64Array(n);
  const ranks = new Float64Array(n).fill(NaN);
  for (let k = 0; k < n; k++) sub[k] = signal[start + members[k]];
  rankRow(sub, ranks, 0, n);
  if (n < 2) {
    // single name: long only can hold it; long_short cannot form a pair
    if (config.portfolioType === "long_only") raw[members[0]] = share;
    return;
  }
  if (config.weighting === "rank") {
    let L = 0,
      S = 0;
    for (let k = 0; k < n; k++) {
      const v = config.portfolioType === "long_short" ? ranks[k] - 0.5 : ranks[k];
      raw[members[k]] = v;
      if (v > 0) L += v;
      else S -= v;
    }
    for (let k = 0; k < n; k++) {
      const i = members[k];
      if (raw[i] > 0 && L > 0) raw[i] = (raw[i] / L) * share;
      else if (raw[i] < 0 && S > 0) raw[i] = (raw[i] / S) * share;
    }
    return;
  }
  // equal-weight quantile buckets
  const nLong = Math.max(1, Math.floor(n * config.longQuantile));
  const nShort = config.portfolioType === "long_short" ? Math.max(1, Math.floor(n * config.shortQuantile)) : 0;
  const order = Array.from({ length: n }, (_, k) => k).sort((a, b) => ranks[a] - ranks[b]);
  for (let k = 0; k < nLong; k++) raw[members[order[n - 1 - k]]] = share / nLong;
  for (let k = 0; k < nShort; k++) {
    const i = members[order[k]];
    if (raw[i] > 0) {
      raw[i] = 0; // overlap when quantiles exceed 50%: drop from both
      continue;
    }
    raw[i] = -share / nShort;
  }
}

function applyCap(raw: Float64Array, config: BacktestConfig) {
  const cap = config.maxPositionWeight!;
  // interpret cap as fraction of gross; raw legs currently sum to ~1 each side (LS) or 1 (LO)
  const sideTarget = config.portfolioType === "long_short" ? 0.5 : 1;
  const capRaw = cap / (config.portfolioType === "long_short" ? 1 : 1); // cap relative to gross = 1
  for (let iter = 0; iter < 5; iter++) {
    let L = 0,
      S = 0;
    for (let i = 0; i < raw.length; i++) {
      if (raw[i] > 0) L += raw[i];
      else if (raw[i] < 0) S -= raw[i];
    }
    let changed = false;
    for (let i = 0; i < raw.length; i++) {
      if (raw[i] > 0 && L > 0) {
        const w = (raw[i] / L) * sideTarget;
        if (w > capRaw + 1e-12) {
          raw[i] = (capRaw / sideTarget) * L;
          changed = true;
        }
      } else if (raw[i] < 0 && S > 0) {
        const w = (-raw[i] / S) * sideTarget;
        if (w > capRaw + 1e-12) {
          raw[i] = -(capRaw / sideTarget) * S;
          changed = true;
        }
      }
    }
    if (!changed) break;
  }
}
