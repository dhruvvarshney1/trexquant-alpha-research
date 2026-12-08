import { CATALOG_BY_NAME, type CatalogEntry } from "../catalog";
import { mat, type Matrix } from "./matrix";
import { isRealPseudo, realAvailable, realContext, realVariable, type RealCtx } from "./realdata";
import { DERIVED_FORMULAS, XBRL_MAP } from "./realformulas";

/* ─────────────────────────── randomness ─────────────────────────── */

export function hashString(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Rand {
  private rng: () => number;
  private spare: number | null = null;
  constructor(seed: number) {
    this.rng = mulberry32(seed >>> 0);
  }
  next(): number {
    return this.rng();
  }
  /** Standard normal (Box–Muller). */
  normal(): number {
    if (this.spare !== null) {
      const s = this.spare;
      this.spare = null;
      return s;
    }
    let u = 0;
    let v = 0;
    let s = 0;
    do {
      u = this.rng() * 2 - 1;
      v = this.rng() * 2 - 1;
      s = u * u + v * v;
    } while (s === 0 || s >= 1);
    const mul = Math.sqrt((-2 * Math.log(s)) / s);
    this.spare = v * mul;
    return u * mul;
  }
  range(lo: number, hi: number): number {
    return lo + (hi - lo) * this.rng();
  }
  int(n: number): number {
    return Math.floor(this.rng() * n);
  }
}

const clamp = (x: number, lo: number, hi: number) => (x < lo ? lo : x > hi ? hi : x);
const normalCdf = (x: number) => 0.5 * (1 + erf(x / Math.SQRT2));

function erf(x: number): number {
  const s = x < 0 ? -1 : 1;
  x = Math.abs(x);
  const a1 = 0.254829592, a2 = -0.284496736, a3 = 1.421413741, a4 = -1.453152027, a5 = 1.061405429, p = 0.3275911;
  const t = 1 / (1 + p * x);
  const y = 1 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
  return s * y;
}

/* ─────────────────────────── calendar ─────────────────────────── */

function easter(y: number): Date {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(y, month, day));
}

function nthWeekday(y: number, m: number, dow: number, k: number): Date {
  const first = new Date(Date.UTC(y, m, 1));
  const shift = (dow - first.getUTCDay() + 7) % 7;
  return new Date(Date.UTC(y, m, 1 + shift + 7 * (k - 1)));
}

function lastWeekday(y: number, m: number, dow: number): Date {
  const last = new Date(Date.UTC(y, m + 1, 0));
  const shift = (last.getUTCDay() - dow + 7) % 7;
  return new Date(Date.UTC(y, m, last.getUTCDate() - shift));
}

function observe(d: Date): Date {
  const dow = d.getUTCDay();
  if (dow === 6) return new Date(d.getTime() - 86400000);
  if (dow === 0) return new Date(d.getTime() + 86400000);
  return d;
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

function holidaysFor(y: number): Set<string> {
  const s = new Set<string>();
  const add = (d: Date) => s.add(iso(observe(d)));
  add(new Date(Date.UTC(y, 0, 1)));
  add(nthWeekday(y, 0, 1, 3));
  add(nthWeekday(y, 1, 1, 3));
  add(new Date(easter(y).getTime() - 2 * 86400000));
  add(lastWeekday(y, 4, 1));
  add(new Date(Date.UTC(y, 5, 19)));
  add(new Date(Date.UTC(y, 6, 4)));
  add(nthWeekday(y, 8, 1, 1));
  add(nthWeekday(y, 10, 4, 4));
  add(new Date(Date.UTC(y, 11, 25)));
  return s;
}

/** FOMC meeting days: 3rd Wednesday of Jan, Mar, May, Jun, Jul, Sep, Nov, Dec. */
function fomcFor(y: number): string[] {
  return [0, 2, 4, 5, 6, 8, 10, 11].map((m) => iso(nthWeekday(y, m, 3, 3)));
}

export type Calendar = {
  dates: string[];
  fomcIdx: number[];
  holidayIdx: number[];
  optExpIdx: number[];
  qOptExpIdx: number[];
  monthStartIdx: number[];
  quarterStartIdx: number[];
  yearStartIdx: number[];
  monthEndIdx: number[];
  quarterEndIdx: number[];
  yearEndIdx: number[];
};

export function buildCalendar(days: number, endISO = "2025-12-31"): Calendar {
  const end = new Date(`${endISO}T00:00:00Z`);
  const out: string[] = [];
  const holidays = new Set<string>();
  const fomc = new Set<string>();
  for (let y = end.getUTCFullYear() - Math.ceil(days / 240) - 1; y <= end.getUTCFullYear() + 1; y++) {
    for (const h of holidaysFor(y)) holidays.add(h);
    for (const f of fomcFor(y)) fomc.add(f);
  }
  const cur = new Date(end);
  while (out.length < days) {
    const dow = cur.getUTCDay();
    const key = iso(cur);
    if (dow !== 0 && dow !== 6 && !holidays.has(key)) out.push(key);
    cur.setUTCDate(cur.getUTCDate() - 1);
  }
  out.reverse();
  return calendarFrom(out, holidays, fomc);
}

function calendarFrom(dates: string[], holidays: Set<string>, fomc: Set<string>): Calendar {

  const idxOf = new Map<string, number>();
  dates.forEach((d, i) => idxOf.set(d, i));
  const pick = (set: Set<string>) =>
    dates.map((d, i) => (set.has(d) ? i : -1)).filter((i) => i >= 0);

  const monthStartIdx: number[] = [];
  const monthEndIdx: number[] = [];
  const quarterStartIdx: number[] = [];
  const quarterEndIdx: number[] = [];
  const yearStartIdx: number[] = [];
  const yearEndIdx: number[] = [];
  const optExpIdx: number[] = [];
  const qOptExpIdx: number[] = [];

  for (let i = 0; i < dates.length; i++) {
    const d = new Date(`${dates[i]}T00:00:00Z`);
    const prev = i > 0 ? new Date(`${dates[i - 1]}T00:00:00Z`) : null;
    const next = i < dates.length - 1 ? new Date(`${dates[i + 1]}T00:00:00Z`) : null;
    if (!prev || prev.getUTCMonth() !== d.getUTCMonth()) monthStartIdx.push(i);
    if (!next || next.getUTCMonth() !== d.getUTCMonth()) monthEndIdx.push(i);
    const q = Math.floor(d.getUTCMonth() / 3);
    const pq = prev ? Math.floor(prev.getUTCMonth() / 3) : -1;
    const nq = next ? Math.floor(next.getUTCMonth() / 3) : -1;
    if (!prev || pq !== q) quarterStartIdx.push(i);
    if (!next || nq !== q) quarterEndIdx.push(i);
    if (!prev || prev.getUTCFullYear() !== d.getUTCFullYear()) yearStartIdx.push(i);
    if (!next || next.getUTCFullYear() !== d.getUTCFullYear()) yearEndIdx.push(i);
    // 3rd Friday of the month (options expiration); observed a day early if a holiday
    const thirdFriday = nthWeekday(d.getUTCFullYear(), d.getUTCMonth(), 5, 3);
    if (d.getUTCDate() === thirdFriday.getUTCDate()) optExpIdx.push(i);
    if (d.getUTCMonth() % 3 === 2 && d.getUTCDate() === thirdFriday.getUTCDate()) qOptExpIdx.push(i);
  }

  return {
    dates,
    fomcIdx: pick(fomc),
    holidayIdx: dates
      .map((d, i) => {
        const dt = new Date(`${d}T00:00:00Z`);
        dt.setUTCDate(dt.getUTCDate() - 1);
        while (dt.getUTCDay() === 0 || dt.getUTCDay() === 6) dt.setUTCDate(dt.getUTCDate() - 1);
        return holidays.has(iso(dt)) ? i : -1;
      })
      .filter((i) => i >= 0),
    optExpIdx,
    qOptExpIdx,
    monthStartIdx,
    quarterStartIdx,
    yearStartIdx,
    monthEndIdx,
    quarterEndIdx,
    yearEndIdx,
  };
}


/** Calendar for a real set of trading days: holidays are the weekdays missing from the data. */
export function calendarFromDates(dates: string[], fomcDates: string[]): Calendar {
  const have = new Set(dates);
  const holidays = new Set<string>();
  const cur = new Date(`${dates[0]}T00:00:00Z`);
  const end = new Date(`${dates[dates.length - 1]}T00:00:00Z`);
  while (cur <= end) {
    const dow = cur.getUTCDay();
    const key = iso(cur);
    if (dow !== 0 && dow !== 6 && !have.has(key)) holidays.add(key);
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return calendarFrom(dates, holidays, new Set(fomcDates));
}

/* ─────────────────────────── panel core ─────────────────────────── */

export type PanelConfig = { seed: number; stocks: number; days: number };

export const SECTORS = 13;

export type Latents = {
  beta: Float64Array;
  size: Float64Array;
  value: Float64Array;
  quality: Float64Array;
  volZ: Float64Array;
  sectorIdx: Int32Array;
  industryIdx: Int32Array;
  subindustryIdx: Int32Array;
  mktRet: Float64Array;
  vix: Float64Array;
  spx: Float64Array;
  gld: Float64Array;
  sectorRet: Float64Array;
  ret1: Float64Array;
  close: Float64Array;
  volume: Float64Array;
  shsout: Float64Array;
  momState: Float64Array;
  earningsIdx: Int32Array;
};

export type PanelCtx = {
  cfg: PanelConfig;
  cal: Calendar;
  tickers: string[];
  lat: Latents;
  vars: Map<string, Matrix>;
  /** present when the panel is built from the real dataset */
  real?: RealCtx;
};

export const DEFAULT_SEED = 20260101;

type FormulaFn = (ctx: PanelCtx, formula: string) => Matrix;
let formulaEval: FormulaFn | null = null;
export function setFormulaEvaluator(fn: FormulaFn): void {
  formulaEval = fn;
}

const globalPanels = globalThis as typeof globalThis & { __vlPanels?: Map<string, PanelCtx> };
const panelCache: Map<string, PanelCtx> = (globalPanels.__vlPanels ??= new Map<string, PanelCtx>());

export function getPanel(cfg: PanelConfig): PanelCtx {
  const key = `${cfg.seed}|${cfg.stocks}|${cfg.days}`;
  const hit = panelCache.get(key);
  if (hit) return hit;
  const ctx = buildRealPanel(cfg) ?? buildPanel(cfg);
  // real panels are large (hundreds of MB of working matrices) — keep only the latest
  while (panelCache.size >= (ctx.real ? 1 : 2)) {
    const oldest = panelCache.keys().next().value;
    if (oldest === undefined) break;
    panelCache.delete(oldest);
  }
  panelCache.set(key, ctx);
  return ctx;
}

function buildRealPanel(cfg: PanelConfig): PanelCtx | null {
  const r = realContext(cfg, DEFAULT_SEED);
  if (!r) return null;
  return {
    cfg: { seed: cfg.seed, stocks: r.N, days: r.T },
    cal: calendarFromDates(r.dates, r.real.data.meta.fomc.map((i) => r.real.data.meta.dates[i])),
    tickers: r.tickers,
    lat: {} as Latents,
    vars: new Map<string, Matrix>(),
    real: r.real,
  };
}

export function tickersFor(n: number): string[] {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = letters[i % 26];
    const b = letters[Math.floor(i / 26) % 26];
    const c = letters[Math.floor(i / 676) % 26];
    out.push(i < 676 ? `${a}${b}${i % 7}` : `${a}${b}${c}`);
  }
  return out;
}

function buildPanel(cfg: PanelConfig): PanelCtx {
  const t = cfg.days;
  const n = cfg.stocks;
  const cal = buildCalendar(t);
  const rng = new Rand(hashString(`panel:${cfg.seed}`));

  /* market + volatility regime */
  const mktRet = new Float64Array(t);
  const vix = new Float64Array(t);
  const spx = new Float64Array(t);
  const gld = new Float64Array(t);
  const sectorRet = new Float64Array(t * SECTORS);
  let vol2 = 0.011 * 0.011;
  let level = 1450;
  let gold = 1;
  let goldVol = 0.008;
  for (let i = 0; i < t; i++) {
    const z = rng.normal();
    vol2 = Math.max(1e-9, 0.93 * vol2 + 0.07 * 0.000121 + 0.03 * 0.000121 * z * z * 6);
    const vol = Math.sqrt(vol2);
    const jump = rng.next() < 0.012 ? -rng.range(0.01, 0.045) : 0;
    mktRet[i] = clamp(0.00035 + vol * z * 0.95 + jump, -0.14, 0.11);
    level *= 1 + mktRet[i];
    spx[i] = level;
    const vTarget = 12 + vol * 100 * 14;
    vix[i] = i === 0 ? vTarget : clamp(0.72 * vix[i - 1] + 0.28 * vTarget + rng.normal() * 1.1, 9, 82);
    for (let s = 0; s < SECTORS; s++) sectorRet[i * SECTORS + s] = 0.4 * vol * rng.normal();
    goldVol = clamp(0.9 * goldVol + 0.1 * 0.008 + 0.05 * Math.abs(rng.normal()) * 0.004, 0.004, 0.028);
    gold *= 1 + clamp(0.0001 - 0.35 * mktRet[i] + goldVol * rng.normal(), -0.03, 0.03);
    gld[i] = gold;
  }

  /* static stock characteristics */
  const beta = new Float64Array(n);
  const size = new Float64Array(n);
  const value = new Float64Array(n);
  const quality = new Float64Array(n);
  const volZ = new Float64Array(n);
  const sectorIdx = new Int32Array(n);
  const industryIdx = new Int32Array(n);
  const subindustryIdx = new Int32Array(n);
  // Classification depth scales with the universe so that neutralisation groups
  // stay populated: ~3 names per subindustry, ~65 industries, <=13 sectors.
  const nSectors = Math.min(SECTORS, Math.max(3, Math.round(n / 30)));
  const indPerSector = 5;
  const subPerIndustry = Math.max(1, Math.min(7, Math.round(n / (nSectors * indPerSector * 3)) || 1));
  for (let j = 0; j < n; j++) {
    sectorIdx[j] = rng.int(nSectors);
    industryIdx[j] = sectorIdx[j] * indPerSector + rng.int(indPerSector);
    subindustryIdx[j] = industryIdx[j] * subPerIndustry + rng.int(subPerIndustry);
    beta[j] = clamp(1 + 0.42 * rng.normal(), 0.15, 2.9);
    size[j] = clamp(rng.normal(), -3.2, 3.2);
    value[j] = clamp(rng.normal(), -3.2, 3.2);
    volZ[j] = clamp(rng.normal(), -2.4, 2.6);
    quality[j] = clamp(0.35 * size[j] - 0.25 * volZ[j] + 0.85 * rng.normal(), -3.4, 3.4);
  }

  /* daily returns with factor structure (reversal + momentum + value + quality + low vol) */
  const ret1 = new Float64Array(t * n);
  const close = new Float64Array(t * n);
  const volume = new Float64Array(t * n);
  const shsout = new Float64Array(t * n);
  const momState = new Float64Array(t * n);
  for (let j = 0; j < n; j++) {
    close[j] = clamp(Math.exp(3.1 + 1.15 * size[j] + 0.35 * rng.normal()) * 4, 1.2, 3200);
    shsout[j] = clamp(Math.exp(4.1 + 1.35 * size[j]) * (1 + 0.08 * rng.normal()), 0.4, 29000);
  }
  const volRegime = new Float64Array(t);
  for (let i = 0; i < t; i++) volRegime[i] = clamp(Math.sqrt(vol2) / 0.011 - 1, -0.7, 3.2);

  for (let i = 0; i < t; i++) {
    const prev = i > 0 ? i - 1 : 0;
    for (let j = 0; j < n; j++) {
      const k = i * n + j;
      const pk = prev * n + j;
      const sigma = 0.0125 * Math.exp(0.55 * volZ[j]) * (0.78 + 0.55 * Math.max(0, volRegime[i]));
      const mom = i > 0 ? momState[pk] : 0;
      const rev = i > 0 ? ret1[pk] : 0;
      const r =
        beta[j] * mktRet[i] +
        0.45 * sectorRet[i * SECTORS + sectorIdx[j]] +
        -0.045 * rev +
        0.0009 * mom +
        0.0003 * value[j] +
        0.00038 * quality[j] -
        0.00032 * volZ[j] +
        sigma * rng.normal();
      ret1[k] = clamp(r, -0.92, 6.5);
      close[k] = i === 0 ? close[j] : clamp(close[pk] * (1 + ret1[k]), 0.05, 250000);
      const baseVol = Math.exp(12.6 + 1.05 * size[j]);
      volume[k] = Math.max(
        1000,
        baseVol * (0.7 + 0.6 * rng.next()) * (1 + 22 * Math.abs(ret1[k])) * (1 + 0.5 * Math.max(0, volRegime[i])),
      );
      const shUpdate = i % 59 === 0;
      shsout[k] = i === 0 ? shsout[j] : shUpdate ? clamp(shsout[pk] * (1 + 0.01 * rng.normal()), 0.2, 30000) : shsout[pk];
      if (i === 0) momState[k] = clamp(rng.normal(), -1, 1);
      else momState[k] = clamp(0.94 * momState[pk] + 0.06 * (ret1[k] / 0.016) - 0.012 * mom, -3, 3);
    }
    // cross-sectionally standardise the momentum state so loadings are comparable
    let mean = 0;
    for (let j = 0; j < n; j++) mean += momState[i * n + j];
    mean /= n;
    let sd = 0;
    for (let j = 0; j < n; j++) sd += (momState[i * n + j] - mean) ** 2;
    sd = Math.sqrt(sd / n) || 1;
    for (let j = 0; j < n; j++) momState[i * n + j] = clamp((momState[i * n + j] - mean) / sd, -3, 3);
  }

  /* per-stock quarterly earnings anchors */
  const earningsIdx = new Int32Array(t * n);
  for (let j = 0; j < n; j++) {
    const offset = 6 + ((hashString(`earn:${cfg.seed}:${j}`) % 41) | 0);
    let next = -1;
    for (let i = 0; i < t; i++) {
      while (next < cal.quarterStartIdx.length && cal.quarterStartIdx[next] + offset <= i) next++;
      const anchor = next < cal.quarterStartIdx.length ? cal.quarterStartIdx[next] + offset : t + 130;
      earningsIdx[i * n + j] = clamp(anchor - i, 0, 127);
    }
  }

  return {
    cfg,
    cal,
    tickers: tickersFor(n),
    lat: {
      beta, size, value, quality, volZ, sectorIdx, industryIdx, subindustryIdx,
      mktRet, vix, spx, gld, sectorRet, ret1, close, volume, shsout, momState, earningsIdx,
    },
    vars: new Map<string, Matrix>(),
  };
}

/* ─────────────────────── variable synthesis ─────────────────────── */

const ALIASES: Record<string, string> = { returns: "ret1", cap: "mktcap", adv: "volume" };

export function resolveVariableName(name: string): string {
  return ALIASES[name] ?? name;
}

export function isKnownVariable(name: string): boolean {
  const r = resolveVariableName(name);
  return CATALOG_BY_NAME.has(r) || STRUCTURED[r] !== undefined || isRealPseudo(r) || (DERIVED_FORMULAS[r] !== undefined && realAvailable());
}



export function getVariable(ctx: PanelCtx, rawName: string): Matrix {
  const name = resolveVariableName(rawName);
  const cached = ctx.vars.get(name);
  if (cached) return cached;
  if (ctx.real) {
    const built = realVariable(ctx, name, {
      calendar: (c, n) => (CALENDAR_NAMES.has(n) ? STRUCTURED[n](c) : null),
      formula: (c, f) => (formulaEval ? formulaEval(c, f) : mat(c.cfg.days, c.cfg.stocks)),
        getVar: (c, n) => getVariable(c, n),
      });
      // a 3000x1570 matrix is ~38MB, so bound the variable cache by bytes rather than by count
      const cap = Math.max(3, Math.min(24, Math.floor(260e6 / Math.max(1, built.t * built.n * 8))));
      cacheVar(ctx, name, built, cap);
      return built;
  }
  const built = STRUCTURED[name]
    ? STRUCTURED[name](ctx)
    : (intradayVar(ctx, name) ?? buildGeneric(ctx, name));
  cacheVar(ctx, name, built, 90);
  return built;
}

function cacheVar(ctx: PanelCtx, name: string, built: Matrix, cap: number): void {
  while (ctx.vars.size >= cap) {
    const oldest = ctx.vars.keys().next().value;
    if (oldest === undefined) break;
    ctx.vars.delete(oldest);
  }
  ctx.vars.set(name, built);
}

const CALENDAR_NAMES = new Set([
  "day_of_the_week", "month_of_the_year", "quarter_of_year",
  "days_since_first_trading_day_of_month", "days_until_last_trading_day_of_month",
  "days_since_first_trading_day_of_quarter", "days_until_last_trading_day_of_quarter",
  "days_since_first_trading_day_of_year", "days_until_last_trading_day_of_year",
  "days_since_last_monthly_options_expiration", "days_until_next_monthly_options_expiration",
  "days_since_last_quarterly_options_expiration", "days_until_next_quarterly_options_expiration",
  "days_since_last_fomc_meeting", "days_until_next_fomc_meeting",
  "days_since_last_trading_holiday", "days_until_next_trading_holiday",
]);

function from(ctx: PanelCtx, src: Float64Array | Int32Array): Matrix {
  const { t, n } = { t: ctx.cfg.days, n: ctx.cfg.stocks };
  const m = mat(t, n, 0);
  m.data.set(src.subarray(0, t * n));
  return m;
}

function series(ctx: PanelCtx, src: Float64Array): Matrix {
  const m = mat(ctx.cfg.days, 1, 0);
  m.data.set(src.subarray(0, ctx.cfg.days));
  return m;
}

/** Map a normalised score onto the descriptor's [min, max] interval. */
function toRange(score: number, lo: number, hi: number, skew: number): number {
  const u = clamp(normalCdf(score), 1e-6, 1 - 1e-6);
  return lo + (hi - lo) * Math.pow(u, skew);
}

function buildGeneric(ctx: PanelCtx, name: string): Matrix {
  const entry: CatalogEntry | undefined = CATALOG_BY_NAME.get(name);
  const t = ctx.cfg.days;
  const n = ctx.cfg.stocks;
  const lat = ctx.lat;
  const rng = new Rand(hashString(`${ctx.cfg.seed}:${name}`));

  if (!entry || entry.dimension === "1D") {
    const lo = entry?.min ?? -1;
    const hi = entry?.max ?? 1;
    const span = hi - lo || 1;
    const m = mat(t, 1, 0);
    let x = 0.5 + rng.range(-0.1, 0.1);
    const every = entry?.dataset === "GROUP_fred" ? 21 : Math.max(1, Math.round(entry?.periodicity ?? 1));
    for (let i = 0; i < t; i++) {
      if (i % every === 0) x = clamp(x + rng.normal() * 0.16 + (0.5 - x) * 0.22, 0.01, 0.99);
      else x = clamp(x + rng.normal() * 0.012, 0.01, 0.99);
      m.data[i] = lo + span * x;
    }
    return m;
  }

  const period = clamp(Math.max(1, Math.round(entry.periodicity ?? 1)), 1, 250);
  // descriptor `observations` = days of history in the reference panel. It maps to
  // cross-sectional availability plus a per-name inception offset (sparse series
  // only start populating part-way through the panel).
  const obsFrac = entry.observations ? clamp(entry.observations / 3251, 0, 1) : 1;
  const coverage = clamp(0.3 + 0.7 * obsFrac, 0.3, 1);
  const lo = entry.min ?? -1;
  const hi = entry.max ?? 1;
  const amountLike = Math.max(Math.abs(hi), Math.abs(lo)) > 1e5;
  const skew = lo >= 0 ? (hi > 50 ? 3 : 1.4) : 1;

  const wSize = amountLike ? 0.85 : 0.08;
  const wQuality = amountLike ? 0.12 : 0.45;
  const wValue = amountLike ? 0.0 : 0.35;
  const wMom = 0.05 + rng.next() * 0.3;
  const wVol = -0.1 + rng.next() * 0.4;
  const norm = Math.sqrt(wSize ** 2 + wQuality ** 2 + wValue ** 2 + wMom ** 2 + wVol ** 2 + 0.85 ** 2) || 1;

  const available = new Uint8Array(n);
  const inception = new Int32Array(n);
  const noise = new Float64Array(n);
  const inceptionWindow = Math.floor(t * 0.6 * (1 - obsFrac));
  for (let j = 0; j < n; j++) {
    available[j] = rng.next() < coverage ? 1 : 0;
    inception[j] = inceptionWindow > 0 ? rng.int(inceptionWindow) : 0;
    noise[j] = rng.normal();
  }

  const m = mat(t, n);
  let prev = Float64Array.from(noise);
  for (let i = 0; i < t; i++) {
    const update = i % period === 0;
    for (let j = 0; j < n; j++) {
      const k = i * n + j;
      if (!available[j] || i < inception[j]) {
        m.data[k] = Number.NaN;
        continue;
      }
      const target =
        (wSize * lat.size[j] +
          wQuality * lat.quality[j] +
          wValue * lat.value[j] +
          wMom * lat.momState[k] +
          wVol * lat.volZ[j]) /
        norm;
      if (update) {
        prev[j] = clamp(0.55 * prev[j] + 0.45 * target + 0.42 * rng.normal(), -4.2, 4.2);
      }
      m.data[k] = toRange(prev[j], lo, hi, skew);
      if (entry.valueType === "int") m.data[k] = Math.round(m.data[k]);
    }
  }
  return m;
}

/* Structured generators keep the price/volume/calendar variables internally
 * consistent so returns, PnL and signals all line up. */
type Gen = (ctx: PanelCtx) => Matrix;

function intraday(ctx: PanelCtx, part: "first" | "last"): Record<string, Float64Array> {
  const t = ctx.cfg.days;
  const n = ctx.cfg.stocks;
  const rng = new Rand(hashString(`intra:${part}:${ctx.cfg.seed}`));
  const openP = new Float64Array(t * n);
  const closeP = new Float64Array(t * n);
  const highP = new Float64Array(t * n);
  const lowP = new Float64Array(t * n);
  const vol = new Float64Array(t * n);
  const trades = new Float64Array(t * n);
  const vwap = new Float64Array(t * n);
  const ret = new Float64Array(t * n);
  const share = part === "first" ? 0.2 : 0.13;
  for (let i = 0; i < t; i++) {
    for (let j = 0; j < n; j++) {
      const k = i * n + j;
      const prevClose = i > 0 ? ctx.lat.close[(i - 1) * n + j] : ctx.lat.close[k];
      const dayRet = ctx.lat.ret1[k];
      const base = part === "first" ? prevClose : ctx.lat.close[k] / (1 + dayRet * 0.5);
      const o = Math.max(0.01, base * (1 + 0.12 * rng.normal() * (0.4 + Math.abs(dayRet) * 8)));
      const drift = dayRet * (part === "first" ? 0.45 : 0.3) + 0.0022 * rng.normal();
      const c = Math.max(0.01, o * (1 + drift));
      openP[k] = o;
      closeP[k] = c;
      highP[k] = Math.max(o, c) * (1 + Math.abs(0.0018 * rng.normal()));
      lowP[k] = Math.min(o, c) * (1 - Math.abs(0.0018 * rng.normal()));
      vol[k] = ctx.lat.volume[k] * share * (0.75 + 0.5 * rng.next());
      trades[k] = Math.max(1, vol[k] / Math.exp(8.4 + 0.55 * ctx.lat.size[j]) * (0.7 + 0.6 * rng.next()));
      vwap[k] = (o + c + highP[k] + lowP[k]) / 4;
      ret[k] = c / o - 1;
    }
  }
  return { openP, closeP, highP, lowP, vol, trades, vwap, ret };
}

function noiseField(ctx: PanelCtx, name: string, lo: number, hi: number, skew = 1, period = 1): Matrix {
  const t = ctx.cfg.days;
  const n = ctx.cfg.stocks;
  const rng = new Rand(hashString(`${ctx.cfg.seed}:${name}:field`));
  const m = mat(t, n, 0);
  const state = new Float64Array(n);
  for (let j = 0; j < n; j++) state[j] = rng.normal();
  for (let i = 0; i < t; i++) {
    for (let j = 0; j < n; j++) {
      if (i % period === 0) state[j] = clamp(0.75 * state[j] + 0.55 * rng.normal(), -3.6, 3.6);
      m.data[i * n + j] = toRange(state[j] + (period > 1 ? 0.3 * rng.normal() : 0), lo, hi, skew);
    }
  }
  return m;
}

function countField(ctx: PanelCtx, name: string, scaleFrom: Float64Array, mult: number, lo: number, hi: number): Matrix {
  const t = ctx.cfg.days;
  const n = ctx.cfg.stocks;
  const rng = new Rand(hashString(`${ctx.cfg.seed}:${name}:cnt`));
  const m = mat(t, n, 0);
  for (let i = 0; i < t; i++) {
    for (let j = 0; j < n; j++) {
      const v = scaleFrom[i * n + j] * mult * (0.6 + 0.8 * rng.next());
      m.data[i * n + j] = clamp(Math.round(v), lo, hi);
    }
  }
  return m;
}

function calendarField(ctx: PanelCtx, fn: (i: number, d: Date) => number): Matrix {
  const t = ctx.cfg.days;
  const n = ctx.cfg.stocks;
  const m = mat(t, n, 0);
  const vals = new Float64Array(t);
  for (let i = 0; i < t; i++) vals[i] = fn(i, new Date(`${ctx.cal.dates[i]}T00:00:00Z`));
  for (let i = 0; i < t; i++) for (let j = 0; j < n; j++) m.data[i * n + j] = vals[i];
  return m;
}

function daysSince(ctx: PanelCtx, marks: number[]): Float64Array {
  const t = ctx.cfg.days;
  const out = new Float64Array(t);
  let last = marks.length ? marks[0] - 30 : -30;
  let p = 0;
  for (let i = 0; i < t; i++) {
    while (p < marks.length && marks[p] <= i) last = marks[p++];
    out[i] = i - last;
  }
  return out;
}

function daysUntil(ctx: PanelCtx, marks: number[]): Float64Array {
  const t = ctx.cfg.days;
  const out = new Float64Array(t);
  for (let i = 0; i < t; i++) {
    let next = -1;
    for (const mIdx of marks) if (mIdx >= i) { next = mIdx; break; }
    out[i] = next >= 0 ? next - i : t - i;
  }
  return out;
}

function broadcastSeries(ctx: PanelCtx, src: Float64Array, round = false): Matrix {
  const t = ctx.cfg.days;
  const n = ctx.cfg.stocks;
  const m = mat(t, n, 0);
  for (let i = 0; i < t; i++) {
    const v = round ? Math.round(src[i]) : src[i];
    for (let j = 0; j < n; j++) m.data[i * n + j] = v;
  }
  return m;
}

const STRUCTURED: Record<string, Gen> = {
  close: (ctx) => from(ctx, ctx.lat.close),
  ret1: (ctx) => from(ctx, ctx.lat.ret1),
  volume: (ctx) => from(ctx, ctx.lat.volume),
  shsout: (ctx) => from(ctx, ctx.lat.shsout),
  open: (ctx) => {
    const m = from(ctx, ctx.lat.close);
    const rng = new Rand(hashString(`${ctx.cfg.seed}:open`));
    for (let i = 1; i < ctx.cfg.days; i++)
      for (let j = 0; j < ctx.cfg.stocks; j++) {
        const k = i * ctx.cfg.stocks + j;
        m.data[k] = ctx.lat.close[k - ctx.cfg.stocks] * (1 + 0.0035 * rng.normal() + 0.25 * ctx.lat.ret1[k]);
      }
    return m;
  },
  high: (ctx) => {
    const m = from(ctx, ctx.lat.close);
    const rng = new Rand(hashString(`${ctx.cfg.seed}:high`));
    for (let k = 0; k < m.data.length; k++) m.data[k] = m.data[k] * (1 + Math.abs(0.0075 * rng.normal()));
    return m;
  },
  low: (ctx) => {
    const m = from(ctx, ctx.lat.close);
    const rng = new Rand(hashString(`${ctx.cfg.seed}:low`));
    for (let k = 0; k < m.data.length; k++) m.data[k] = m.data[k] * (1 - Math.abs(0.0075 * rng.normal()));
    return m;
  },
  mktcap: (ctx) => {
    const t = ctx.cfg.days, n = ctx.cfg.stocks;
    const m = mat(t, n, 0);
    for (let k = 0; k < t * n; k++) m.data[k] = ctx.lat.close[k] * ctx.lat.shsout[k];
    return m;
  },
  shsfloat: (ctx) => {
    const t = ctx.cfg.days, n = ctx.cfg.stocks;
    const rng = new Rand(hashString(`${ctx.cfg.seed}:float`));
    const m = mat(t, n, 0);
    const frac = new Float64Array(n);
    for (let j = 0; j < n; j++) frac[j] = clamp(0.62 + 0.3 * rng.next(), 0.2, 0.99);
    for (let i = 0; i < t; i++)
      for (let j = 0; j < n; j++) {
        const k = i * n + j;
        const f = i % 15 === 0 ? clamp(frac[j] + 0.01 * rng.normal(), 0.15, 1) : frac[j];
        frac[j] = f;
        m.data[k] = ctx.lat.shsout[k] * f;
      }
    return m;
  },
  cashdvd: (ctx) => {
    const t = ctx.cfg.days, n = ctx.cfg.stocks;
    const rng = new Rand(hashString(`${ctx.cfg.seed}:dvd`));
    const m = mat(t, n, 0);
    const payer = new Uint8Array(n);
    const rate = new Float64Array(n);
    for (let j = 0; j < n; j++) {
      payer[j] = rng.next() < 0.55 ? 1 : 0;
      rate[j] = rng.range(0.1, 2.4);
    }
    for (let i = 0; i < t; i++)
      for (let j = 0; j < n; j++) {
        const k = i * n + j;
        const exDay = (i + ((j * 37) % 63)) % 63 === 0;
        m.data[k] = payer[j] && exDay ? clamp(rate[j] * ctx.lat.shsout[k] * 0.02, 0, 53) : 0;
      }
    return m;
  },
  sector: (ctx) => staticGroup(ctx, ctx.lat.sectorIdx),
  industry: (ctx) => staticGroup(ctx, ctx.lat.industryIdx),
  subindustry: (ctx) => staticGroup(ctx, ctx.lat.subindustryIdx),
  ret5: (ctx) => lagReturn(ctx, 5),
  ret10: (ctx) => lagReturn(ctx, 10),
  ret20: (ctx) => lagReturn(ctx, 20),
  close_spx: (ctx) => series(ctx, ctx.lat.spx),
  ret1_spx: (ctx) => series(ctx, ctx.lat.mktRet),
  close_vix: (ctx) => series(ctx, ctx.lat.vix),
  ret1_vix: (ctx) => {
    const t = ctx.cfg.days;
    const out = new Float64Array(t);
    for (let i = 1; i < t; i++) out[i] = ctx.lat.vix[i] / ctx.lat.vix[i - 1] - 1;
    return series(ctx, out);
  },
  ret1_gld: (ctx) => {
    const t = ctx.cfg.days;
    const out = new Float64Array(t);
    for (let i = 1; i < t; i++) out[i] = clamp(ctx.lat.gld[i] / ctx.lat.gld[i - 1] - 1, -0.03, 0.03);
    return series(ctx, out);
  },
  trading_days_until_next_earnings_announcement: (ctx) => from(ctx, ctx.lat.earningsIdx),
  day_of_the_week: (ctx) => calendarField(ctx, (_i, d) => ((d.getUTCDay() + 6) % 7) + 1),
  month_of_the_year: (ctx) => calendarField(ctx, (_i, d) => d.getUTCMonth() + 1),
  quarter_of_year: (ctx) => calendarField(ctx, (_i, d) => Math.floor(d.getUTCMonth() / 3) + 1),
  days_since_first_trading_day_of_month: (ctx) => calendarField(ctx, (i) => i - prevMark(ctx.cal.monthStartIdx, i)),
  days_until_last_trading_day_of_month: (ctx) => calendarField(ctx, (i) => nextMark(ctx.cal.monthEndIdx, i) - i),
  days_since_first_trading_day_of_quarter: (ctx) => calendarField(ctx, (i) => i - prevMark(ctx.cal.quarterStartIdx, i)),
  days_until_last_trading_day_of_quarter: (ctx) => calendarField(ctx, (i) => nextMark(ctx.cal.quarterEndIdx, i) - i),
  days_since_first_trading_day_of_year: (ctx) => calendarField(ctx, (i) => i - prevMark(ctx.cal.yearStartIdx, i)),
  days_until_last_trading_day_of_year: (ctx) => calendarField(ctx, (i) => nextMark(ctx.cal.yearEndIdx, i) - i),
  days_since_last_monthly_options_expiration: (ctx) => broadcastSeries(ctx, daysSince(ctx, ctx.cal.optExpIdx), true),
  days_until_next_monthly_options_expiration: (ctx) => broadcastSeries(ctx, daysUntil(ctx, ctx.cal.optExpIdx), true),
  days_since_last_quarterly_options_expiration: (ctx) => broadcastSeries(ctx, daysSince(ctx, ctx.cal.qOptExpIdx), true),
  days_until_next_quarterly_options_expiration: (ctx) => broadcastSeries(ctx, daysUntil(ctx, ctx.cal.qOptExpIdx), true),
  days_since_last_fomc_meeting: (ctx) => broadcastSeries(ctx, daysSince(ctx, ctx.cal.fomcIdx), true),
  days_until_next_fomc_meeting: (ctx) => broadcastSeries(ctx, daysUntil(ctx, ctx.cal.fomcIdx), true),
  days_since_last_trading_holiday: (ctx) => broadcastSeries(ctx, daysSince(ctx, ctx.cal.holidayIdx), true),
  days_until_next_trading_holiday: (ctx) => broadcastSeries(ctx, daysUntil(ctx, ctx.cal.holidayIdx), true),
};

/** A time-invariant cross-sectional classification (sector / industry / …). */
function staticGroup(ctx: PanelCtx, src: Int32Array): Matrix {
  const t = ctx.cfg.days;
  const n = ctx.cfg.stocks;
  const m = mat(t, n, 0);
  for (let i = 0; i < t; i++) for (let j = 0; j < n; j++) m.data[i * n + j] = src[j];
  return m;
}

function prevMark(marks: number[], i: number): number {
  let last = marks[0] ?? 0;
  for (const m of marks) if (m <= i) last = m;
  return last;
}

function nextMark(marks: number[], i: number): number {
  for (const m of marks) if (m >= i) return m;
  return i;
}

function lagReturn(ctx: PanelCtx, lag: number): Matrix {
  const t = ctx.cfg.days, n = ctx.cfg.stocks;
  const m = mat(t, n);
  for (let i = 0; i < t; i++)
    for (let j = 0; j < n; j++) {
      if (i < lag) {
        m.data[i * n + j] = Number.NaN;
        continue;
      }
      m.data[i * n + j] = ctx.lat.close[i * n + j] / ctx.lat.close[(i - lag) * n + j] - 1;
    }
  return m;
}

type IntraBlock = ReturnType<typeof intraday>;
const intraCache = new WeakMap<PanelCtx, Partial<Record<"first" | "last", IntraBlock>>>();

/* Intraday block — all GROUP_intra1 variables share one coherent simulation. */
function intradayVar(ctx: PanelCtx, name: string): Matrix | null {
  const part = name.endsWith("first_hour") ? "first" : name.endsWith("last_hour") ? "last" : null;
  if (!part) return null;
  const store = intraCache.get(ctx) ?? {};
  if (!store[part]) store[part] = intraday(ctx, part);
  intraCache.set(ctx, store);
  const d = store[part] as IntraBlock;
  const t = ctx.cfg.days, n = ctx.cfg.stocks;
  const wrap = (src: Float64Array) => {
    const m = mat(t, n, 0);
    m.data.set(src);
    return m;
  };
  switch (name) {
    case `open_price_${part}_hour`: return wrap(d.openP);
    case `close_price_${part}_hour`: return wrap(d.closeP);
    case `high_price_${part}_hour`: return wrap(d.highP);
    case `low_price_${part}_hour`: return wrap(d.lowP);
    case `volume_${part}_hour`: return wrap(d.vol);
    case `vwap_${part}_hour`: return wrap(d.vwap);
    case `return_${part}_hour`: return wrap(d.ret);
    case `number_of_trades_${part}_hour`: return wrap(d.trades);
    case `information_ratio_${part}_hour`: return noiseField(ctx, name, -2.9, 2.3, 1, 1);
    case `skew_close_${part}_hour`: return noiseField(ctx, name, -7.7, 7.7, 1, 1);
    case `skew_return_${part}_hour`: return noiseField(ctx, name, -7.7, 7.7, 1, 1);
    case `skew_volume_${part}_hour`: return noiseField(ctx, name, -2.4, 7.7, 1.6, 1);
    case `std_close_${part}_hour`: return countField(ctx, name, d.closeP, 0.0016, 0, 1400);
    case `std_dev_return_${part}_hour`: return countField(ctx, name, d.ret, 0.35, 0, 700);
    case `std_volume_${part}_hour`: return countField(ctx, name, d.vol, 0.28, 0, 13000000);
    default: return null;
  }
}

/** Every variable name the engine can materialise (catalogue + structured). */
export function availableVariables(): string[] {
  return [...new Set([...CATALOG_BY_NAME.keys(), ...Object.keys(XBRL_MAP), ...Object.keys(DERIVED_FORMULAS)])];
}
