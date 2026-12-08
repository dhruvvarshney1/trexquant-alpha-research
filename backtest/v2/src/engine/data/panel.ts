/**
 * Panel: dense (T dates × N securities) representation of market data.
 *
 * Every field is a Float64Array of length T*N laid out row-major:
 *   value(dateIndex t, securityIndex i) = arr[t * N + i]
 * Missing observations are NaN. Dates are sorted ascending (ISO strings),
 * securities are sorted lexicographically. This layout makes
 *   - time-series ops: iterate t for fixed i (stride N)
 *   - cross-sectional ops: contiguous slice [t*N, (t+1)*N)
 * efficient and makes grouping/ordering guarantees structural rather than
 * something each operator must re-check.
 */
export interface Panel {
  id: string;
  dates: string[];
  securities: string[];
  T: number;
  N: number;
  fields: Map<string, Float64Array>;
  /** Fields that are constant across securities on a given date (e.g. ret1_spx). */
  broadcastFields: Set<string>;
  stats: PanelStats;
}

export interface FieldStats {
  name: string;
  coverage: number; // fraction non-NaN of T*N cells
  nonNull: number;
  min: number | null;
  max: number | null;
  mean: number | null;
  isBroadcast: boolean;
}

export interface PanelStats {
  rows: number; // raw long-format rows ingested
  duplicatesDropped: number;
  invalidNumbersCoerced: number; // Inf / non-numeric converted to NaN
  rowsMissingKey: number;
  fields: FieldStats[];
}

export interface LongRow {
  date: string;
  security: string;
  values: Record<string, number>;
}

export const DATE_COLUMN_ALIASES = ["date", "datetime", "trade_date", "dt", "timestamp", "day"];
export const SECURITY_COLUMN_ALIASES = ["security", "security_id", "sid", "ticker", "symbol", "id", "permno", "instrument"];

export function normalizeDate(raw: string): string | null {
  const s = String(raw).trim();
  if (!s) return null;
  // YYYY-MM-DD or YYYY/MM/DD or YYYYMMDD
  let m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (m) return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
  m = s.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); // MM/DD/YYYY
  if (m) return `${m[3]}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}`;
  const d = new Date(s);
  if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  return null;
}

export function toNumber(v: unknown): { value: number; invalid: boolean } {
  if (v === null || v === undefined || v === "") return { value: NaN, invalid: false };
  if (typeof v === "number") {
    if (!Number.isFinite(v)) return { value: NaN, invalid: !Number.isNaN(v) };
    return { value: v, invalid: false };
  }
  if (typeof v === "bigint") return { value: Number(v), invalid: false };
  const s = String(v).trim();
  if (s === "" || s.toLowerCase() === "nan" || s.toLowerCase() === "na" || s.toLowerCase() === "null" || s === "—") {
    return { value: NaN, invalid: false };
  }
  const n = Number(s);
  if (!Number.isFinite(n)) return { value: NaN, invalid: true };
  return { value: n, invalid: false };
}

/**
 * Build a Panel from long-format records. Handles:
 *  - missing/invalid date or security (row dropped, counted)
 *  - duplicate (date, security) observations (last one wins, counted)
 *  - Inf / non-numeric values (coerced to NaN, counted)
 *  - unsorted input (dates and securities sorted)
 */
export function buildPanel(
  id: string,
  rows: Iterable<LongRow>,
  fieldNames: string[],
  opts: { broadcastFields?: string[] } = {},
): Panel {
  const dateSet = new Set<string>();
  const secSet = new Set<string>();
  const kept: LongRow[] = [];
  let rowsMissingKey = 0;
  for (const r of rows) {
    if (!r.date || !r.security) {
      rowsMissingKey++;
      continue;
    }
    dateSet.add(r.date);
    secSet.add(r.security);
    kept.push(r);
  }
  const dates = Array.from(dateSet).sort();
  const securities = Array.from(secSet).sort();
  const T = dates.length;
  const N = securities.length;
  const dateIdx = new Map(dates.map((d, i) => [d, i]));
  const secIdx = new Map(securities.map((s, i) => [s, i]));

  const fields = new Map<string, Float64Array>();
  for (const f of fieldNames) {
    const arr = new Float64Array(T * N);
    arr.fill(NaN);
    fields.set(f, arr);
  }
  const seen = new Uint8Array(T * N);
  let duplicatesDropped = 0;
  let invalidNumbersCoerced = 0;
  for (const r of kept) {
    const t = dateIdx.get(r.date)!;
    const i = secIdx.get(r.security)!;
    const k = t * N + i;
    if (seen[k]) duplicatesDropped++;
    seen[k] = 1;
    for (const f of fieldNames) {
      const { value, invalid } = toNumber(r.values[f]);
      if (invalid) invalidNumbersCoerced++;
      fields.get(f)![k] = value;
    }
  }

  const broadcastFields = new Set(opts.broadcastFields ?? []);
  const panel: Panel = {
    id,
    dates,
    securities,
    T,
    N,
    fields,
    broadcastFields,
    stats: {
      rows: kept.length + rowsMissingKey,
      duplicatesDropped,
      invalidNumbersCoerced,
      rowsMissingKey,
      fields: [],
    },
  };
  panel.stats.fields = computeFieldStats(panel);
  return panel;
}

export function computeFieldStats(panel: Panel): FieldStats[] {
  const out: FieldStats[] = [];
  for (const [name, arr] of panel.fields) {
    let nonNull = 0;
    let min = Infinity;
    let max = -Infinity;
    let sum = 0;
    for (let k = 0; k < arr.length; k++) {
      const v = arr[k];
      if (v === v) {
        nonNull++;
        sum += v;
        if (v < min) min = v;
        if (v > max) max = v;
      }
    }
    out.push({
      name,
      coverage: arr.length ? nonNull / arr.length : 0,
      nonNull,
      min: nonNull ? min : null,
      max: nonNull ? max : null,
      mean: nonNull ? sum / nonNull : null,
      isBroadcast: panel.broadcastFields.has(name),
    });
  }
  return out;
}

/** Slice a panel to a date range (inclusive). Returns a new Panel sharing nothing. */
export function slicePanel(panel: Panel, start?: string | null, end?: string | null): Panel {
  let t0 = 0;
  let t1 = panel.T;
  if (start) while (t0 < panel.T && panel.dates[t0] < start) t0++;
  if (end) while (t1 > t0 && panel.dates[t1 - 1] > end) t1--;
  if (t0 === 0 && t1 === panel.T) return panel;
  const N = panel.N;
  const fields = new Map<string, Float64Array>();
  for (const [name, arr] of panel.fields) fields.set(name, arr.slice(t0 * N, t1 * N));
  const p: Panel = {
    ...panel,
    dates: panel.dates.slice(t0, t1),
    T: t1 - t0,
    fields,
    stats: { ...panel.stats, fields: [] },
  };
  p.stats.fields = computeFieldStats(p);
  return p;
}

/** Derive ret1 from close if ret1 missing: ret1[t] = close[t]/close[t-1] - 1 (per security). */
export function ensureReturns(panel: Panel): void {
  if (panel.fields.has("ret1") || !panel.fields.has("close")) return;
  const close = panel.fields.get("close")!;
  const { T, N } = panel;
  const ret = new Float64Array(T * N).fill(NaN);
  for (let i = 0; i < N; i++) {
    for (let t = 1; t < T; t++) {
      const c0 = close[(t - 1) * N + i];
      const c1 = close[t * N + i];
      if (c0 === c0 && c1 === c1 && c0 !== 0) ret[t * N + i] = c1 / c0 - 1;
    }
  }
  panel.fields.set("ret1", ret);
  panel.stats.fields = computeFieldStats(panel);
}
