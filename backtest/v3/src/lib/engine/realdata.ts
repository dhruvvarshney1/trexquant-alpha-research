/**
 * Real-data panel: loads the files written by `scripts/ingest.mjs` and builds every descriptor from
 * them. Server-only (reads ./data with node:fs).
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { mat, type Matrix } from "./matrix";
import { DERIVED_FORMULAS, XBRL_MAP } from "./realformulas";
import type { PanelCtx } from "./panel";

export type RealMeta = {
  version: number;
  builtAt: string;
  start: string;
  end: string;
  T: number;
  N: number;
  dates: string[];
  tickers: { ticker: string; cik: number; name: string; exchange: string; sic: number | null; sicDesc: string }[];
  earnings: Record<string, number[]>;
  fomc: number[];
  macro: Record<string, (number | null)[]>;
  macroMissing: string[];
  conceptCoverage: Record<string, number>;
  intraCells: number;
  sources: Record<string, string>;
  /** ticker-history splices found and repaired at load time */
  splices?: { ticker: string; date: string; jump: number }[];
};

export type RealData = {
  meta: RealMeta;
  daily: Float32Array;
  intra: Float32Array;
  fund: Record<string, Record<string, number[]>>;
  dayNums: number[];
};

export type RealCtx = { data: RealData; sel: number[]; d0: number };

/** Rows of history kept ahead of the evaluation window so 250-day operators are warm on day one. */
export const WARMUP = 320;

const G = globalThis as typeof globalThis & { __vlReal?: RealData | null };

export function loadReal(): RealData | null {
  if (G.__vlReal !== undefined) return G.__vlReal;
  try {
    const dir = process.env.VL_DATA_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), "data");
    const metaPath = path.join(/*turbopackIgnore: true*/ dir, "meta.json");
    if (!fs.existsSync(/*turbopackIgnore: true*/ metaPath)) {
      G.__vlReal = null;
      return null;
    }
    const meta = JSON.parse(fs.readFileSync(/*turbopackIgnore: true*/ metaPath, "utf8")) as RealMeta;
    const f32 = (file: string) => {
      const b = fs.readFileSync(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ dir, file));
      return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer);
    };
    const fund = JSON.parse(zlib.gunzipSync(fs.readFileSync(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ dir, "fundamentals.json.gz"))).toString("utf8"));
    const dayNums = meta.dates.map((d) => Math.floor(Date.parse(`${d}T00:00:00Z`) / 86400000));
    const loaded: RealData = { meta, daily: f32("daily.f32"), intra: f32("intra.f32"), fund, dayNums };
    repairSplices(loaded);
    G.__vlReal = loaded;
  } catch (err) {
    console.error("[realdata] could not load ./data — falling back to the simulated panel", err);
    G.__vlReal = null;
  }
  return G.__vlReal;
}

export const realAvailable = () => loadReal() !== null;

export function realInfo() {
  const d = loadReal();
  if (!d) return { available: false as const };
  return {
    available: true as const,
    names: d.meta.N,
    days: d.meta.T,
    start: d.meta.start,
    end: d.meta.end,
    builtAt: d.meta.builtAt,
    sources: d.meta.sources,
    macroMissing: d.meta.macroMissing,
    intradayCells: d.meta.intraCells,
    maxDays: d.meta.T - 60,
  };
}

/** Share of the universe with at least one observation of this descriptor (null when not applicable). */
export function realCoverage(name: string): number | null {
  const d = loadReal();
  if (!d) return null;
  if (XBRL_MAP[name]) return (d.meta.conceptCoverage[name] ?? 0) / d.meta.N;
  if (d.meta.macroMissing.includes(name)) return 0;
  return null;
}

export const isRealPseudo = (name: string): boolean => {
  if (name === "px_raw" || name === "mcap_usd") return true;
  const m = /^(.+)__ttm$/.exec(name);
  return !!m && XBRL_MAP[m[1]]?.[0] === "flow";
};

/**
 * Yahoo carries some tickers across a corporate re-organisation (e.g. Oasis → Chord Energy), which
 * splices two different entities into one price series. That shows up as an enormous day-over-day
 * jump with no split event, and it corrupts every return computed across it. Detect those and drop
 * the pre-splice history, which belongs to the old entity.
 */
function repairSplices(data: RealData, threshold = 3): void {
  const { meta, daily, intra } = data;
  const Gd = meta.T;
  const NT = meta.N;
  const found: { ticker: string; date: string; jump: number }[] = [];
  for (let j = 0; j < NT; j++) {
    let from = 0;
    for (let i = 1; i < Gd; i++) {
      const a = daily[(3 * Gd + i) * NT + j];
      const b = daily[(3 * Gd + i - 1) * NT + j];
      if (!(a > 0) || !(b > 0)) continue;
      if (a / b >= threshold) {
        from = i;
        found.push({ ticker: meta.tickers[j].ticker, date: meta.dates[i], jump: a / b });
      }
    }
    if (!from) continue;
    for (let f = 0; f < 8; f++) for (let i = 0; i < from; i++) daily[(f * Gd + i) * NT + j] = NaN;
    for (let f = 0; f < 10; f++) for (let i = 0; i < from; i++) intra[(f * Gd + i) * NT + j] = NaN;
    const spliceDay = data.dayNums[from];
    const facts = data.fund[meta.tickers[j].ticker];
    if (facts) {
      for (const key of Object.keys(facts)) {
        const flat = facts[key];
        const kept: number[] = [];
        for (let k = 0; k + 2 < flat.length; k += 3) if (flat[k] >= spliceDay) kept.push(flat[k], flat[k + 1], flat[k + 2]);
        if (kept.length !== flat.length) facts[key] = kept;
      }
    }
  }
  meta.splices = found;
}

/* ───────────────────────── context ───────────────────────── */

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function realContext(cfg: { seed: number; stocks: number; days: number }, defaultSeed: number) {
  const data = loadReal();
  if (!data) return null;
  const Gdays = data.meta.T;
  const T = Math.min(Gdays, Math.max(60, cfg.days) + WARMUP);
  const d0 = Gdays - T;
  const N = Math.min(Math.max(20, cfg.stocks), data.meta.N);
  let sel: number[];
  // VL_SEL_OFF skips the N most liquid names — diagnostic only (used to probe how IR varies with liquidity)
  const off = Math.max(0, Math.min(data.meta.N - N, Number(process.env.VL_SEL_OFF) || 0));
  if (cfg.seed === defaultSeed || N >= data.meta.N) {
    sel = Array.from({ length: N }, (_, i) => i + off);
  } else {
    // seed ≠ default → a reproducible resample of the liquid universe (used by the robustness sweep)
    const poolSize = Math.min(data.meta.N - off, Math.round(N * 1.35));
    const pool = Array.from({ length: poolSize }, (_, i) => i + off);
    const rnd = mulberry(cfg.seed);
    for (let i = pool.length - 1; i > 0; i--) {
      const k = Math.floor(rnd() * (i + 1));
      [pool[i], pool[k]] = [pool[k], pool[i]];
    }
    sel = pool.slice(0, N).sort((a, b) => a - b);
  }
  return {
    real: { data, sel, d0 } as RealCtx,
    dates: data.meta.dates.slice(d0),
    tickers: sel.map((i) => data.meta.tickers[i].ticker),
    T,
    N,
  };
}

/* ───────────────────────── builders ───────────────────────── */

export type RealHooks = {
  calendar: (ctx: PanelCtx, name: string) => Matrix | null;
  formula: (ctx: PanelCtx, expr: string) => Matrix;
  getVar: (ctx: PanelCtx, name: string) => Matrix;
};

type Triple = [number, number, number]; // filed day, period-end day, value

/** A fact becomes usable when its 8-K earnings release (Item 2.02) came out, else at its 10-Q/10-K filing. */
type Dater = (filed: number, periodEnd: number) => number;
const identityDater: Dater = (f) => f;

const toTriples = (flat: number[], date: Dater = identityDater): Triple[] => {
  const out: Triple[] = [];
  for (let k = 0; k + 2 < flat.length; k += 3) out.push([date(flat[k], flat[k + 1]), flat[k + 1], flat[k + 2]]);
  return out.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
};

/** trailing-four-quarter sums, each stamped with the filing date that made the 4th quarter known */
function ttmTriples(flat: number[], date: Dater = identityDater): Triple[] {
  const known = new Map<number, number>();
  const out: Triple[] = [];
  for (const [f, e, v] of toTriples(flat, date)) {
    if (!known.has(e)) known.set(e, v);
    const ends = [...known.keys()].sort((a, b) => b - a).slice(0, 4);
    if (ends.length === 4 && ends[0] - ends[3] >= 200 && ends[0] - ends[3] <= 300) {
      out.push([f, ends[0], ends.reduce((s, k) => s + (known.get(k) as number), 0)]);
    }
  }
  return out;
}

function sectorOf(sic: number | null): number {
  if (!sic) return 0;
  const m = Math.floor(sic / 100);
  if (m <= 14) return 1;
  if (m <= 17) return 2;
  if (m <= 23) return 3;
  if (m <= 27) return 4;
  if (m === 28) return 5;
  if (m <= 34) return 6;
  if (m <= 36) return 7;
  if (m <= 39) return 8;
  if (m <= 49) return 9;
  if (m <= 59) return 10;
  if (m <= 67) return 11;
  if (m === 73) return 12;
  return 13;
}

const INTRA: Record<string, [number, (v: Float32Array, base: (f: number) => number) => number]> = {};
for (const [part, off] of [["first", 0], ["last", 5]] as const) {
  const at = (f: number) => off + f;
  INTRA[`open_price_${part}_hour`] = [0, (v, b) => v[b(at(0))]];
  INTRA[`high_price_${part}_hour`] = [0, (v, b) => v[b(at(1))]];
  INTRA[`low_price_${part}_hour`] = [0, (v, b) => v[b(at(2))]];
  INTRA[`close_price_${part}_hour`] = [0, (v, b) => v[b(at(3))]];
  INTRA[`volume_${part}_hour`] = [0, (v, b) => v[b(at(4))]];
  INTRA[`return_${part}_hour`] = [0, (v, b) => v[b(at(3))] / v[b(at(0))] - 1];
  INTRA[`vwap_${part}_hour`] = [0, (v, b) => (v[b(at(1))] + v[b(at(2))] + v[b(at(3))]) / 3];
}

export function realVariable(ctx: PanelCtx, name: string, hooks: RealHooks): Matrix {
  const rc = ctx.real as RealCtx;
  const { data, sel, d0 } = rc;
  const T = ctx.cfg.days;
  const N = ctx.cfg.stocks;
  const Gd = data.meta.T;
  const NT = data.meta.N;
  const nan = () => mat(T, N);

  const dailyField = (f: number): Matrix => {
    const m = mat(T, N);
    for (let i = 0; i < T; i++) {
      const base = (f * Gd + d0 + i) * NT;
      for (let j = 0; j < N; j++) m.data[i * N + j] = data.daily[base + sel[j]];
    }
    return m;
  };

  const lagReturn = (lag: number): Matrix => {
    const m = mat(T, N);
    for (let i = 0; i < T; i++) {
      const g = d0 + i;
      if (g < lag) continue;
      const a = (3 * Gd + g) * NT;
      const b = (3 * Gd + g - lag) * NT;
      for (let j = 0; j < N; j++) m.data[i * N + j] = data.daily[a + sel[j]] / data.daily[b + sel[j]] - 1;
    }
    return m;
  };

  const staticGroup = (pick: (sic: number | null) => number): Matrix => {
    const m = mat(T, N);
    for (let j = 0; j < N; j++) {
      const v = pick(data.meta.tickers[sel[j]].sic);
      for (let i = 0; i < T; i++) m.data[i * N + j] = v;
    }
    return m;
  };

  const concept = (key: string, mode: "raw" | "ttm", scale = 1): Matrix => {
    const m = mat(T, N);
    for (let j = 0; j < N; j++) {
      const ticker = data.meta.tickers[sel[j]].ticker;
      const flat = data.fund[ticker]?.[key];
      if (!flat) continue;
      const earn = (data.meta.earnings[ticker] ?? []).map((gi) => data.dayNums[gi]);
      const date: Dater =
        key === "shares_out" || earn.length === 0
          ? identityDater
          : (f, e) => {
              // latest earnings release strictly after the period end and no later than the filing
              let best = -1;
              for (const d of earn) if (d > e && d <= f) best = d;
              return best >= 0 && f - best <= 75 ? best : f;
            };
      const tr = mode === "ttm" ? ttmTriples(flat, date) : toTriples(flat, date);
      let p = 0;
      let best = -Infinity;
      let cur = Number.NaN;
      for (let g = 0; g < Gd; g++) {
        const dn = data.dayNums[g];
        while (p < tr.length && tr[p][0] < dn) {
          if (tr[p][1] >= best) {
            best = tr[p][1];
            cur = tr[p][2];
          }
          p++;
        }
        if (g >= d0) m.data[(g - d0) * N + j] = cur * scale;
      }
    }
    return m;
  };

  const series = (arr: (number | null)[] | undefined): Matrix => {
    const m = mat(T, 1);
    if (arr) for (let i = 0; i < T; i++) m.data[i] = arr[d0 + i] ?? Number.NaN;
    return m;
  };

  const seriesReturn = (arr: (number | null)[] | undefined): Matrix => {
    const m = mat(T, 1);
    if (!arr) return m;
    for (let i = 0; i < T; i++) {
      const g = d0 + i;
      const a = arr[g];
      const b = g > 0 ? arr[g - 1] : null;
      if (a != null && b != null && b !== 0) m.data[i] = a / b - 1;
    }
    return m;
  };

  /* ── prices & volume ── */
  switch (name) {
    case "open": return dailyField(0);
    case "high": return dailyField(1);
    case "low": return dailyField(2);
    case "close": return dailyField(3);
    case "volume": return dailyField(4);
    case "px_raw": return dailyField(6);
    case "cashdvd": return dailyField(7);
    case "ret1": return lagReturn(1);
    case "ret5": return lagReturn(5);
    case "ret10": return lagReturn(10);
    case "ret20": return lagReturn(20);
    case "shsout": return concept("shares_out", "raw", 1e-6);
    case "mktcap": {
      const px = hooks.getVar(ctx, "px_raw");
      const sh = hooks.getVar(ctx, "shsout");
      const m = mat(T, N);
      for (let k = 0; k < m.data.length; k++) m.data[k] = px.data[k] * sh.data[k];
      return m;
    }
    case "mcap_usd": {
      const mc = hooks.getVar(ctx, "mktcap");
      const m = mat(T, N);
      for (let k = 0; k < m.data.length; k++) m.data[k] = mc.data[k] * 1e6;
      return m;
    }
    case "shsfloat": return nan();
    case "sector": return staticGroup(sectorOf);
    case "industry": return staticGroup((s) => (s ? Math.floor(s / 100) : 0));
    case "subindustry": return staticGroup((s) => s ?? 0);
    case "close_spx": return series(data.meta.macro.close_spx);
    case "close_vix": return series(data.meta.macro.close_vix);
    case "ret1_spx": return seriesReturn(data.meta.macro.close_spx);
    case "ret1_vix": return seriesReturn(data.meta.macro.close_vix);
    case "ret1_gld": return seriesReturn(data.meta.macro.gld_adj);
    case "trading_days_until_next_earnings_announcement": {
      const m = mat(T, N);
      for (let j = 0; j < N; j++) {
        const ev = data.meta.earnings[data.meta.tickers[sel[j]].ticker] ?? [];
        let p = 0;
        for (let g = 0; g < Gd; g++) {
          while (p < ev.length && ev[p] < g) p++;
          if (g >= d0) m.data[(g - d0) * N + j] = p < ev.length ? Math.min(127, ev[p] - g) : Number.NaN;
        }
      }
      return m;
    }
  }

  if (data.meta.macro[name]) return series(data.meta.macro[name]);

  const cal = hooks.calendar(ctx, name);
  if (cal) return cal;

  /* ── intraday (first / last hour) ── */
  const intra = INTRA[name];
  if (intra) {
    const m = mat(T, N);
    const IF = 10;
    void IF;
    for (let i = 0; i < T; i++) {
      for (let j = 0; j < N; j++) {
        const cell = (f: number) => (f * Gd + d0 + i) * NT + sel[j];
        m.data[i * N + j] = intra[1](data.intra, cell);
      }
    }
    return m;
  }

  /* ── fundamentals ── */
  const ttm = /^(.+)__ttm$/.exec(name);
  if (ttm && XBRL_MAP[ttm[1]]?.[0] === "flow") return concept(ttm[1], "ttm");
  if (XBRL_MAP[name]) return concept(name, "raw");
  if (DERIVED_FORMULAS[name]) return hooks.formula(ctx, DERIVED_FORMULAS[name]);

  return nan(); // no real source for this descriptor
}
