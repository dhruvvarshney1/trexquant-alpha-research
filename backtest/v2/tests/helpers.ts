import { Panel, computeFieldStats } from "@/engine/data/panel";

/** Build a tiny panel from per-field matrices [date][security]. */
export function makePanel(fields: Record<string, (number | null)[][]>, opts: { dates?: string[]; securities?: string[] } = {}): Panel {
  const any = Object.values(fields)[0];
  const T = any.length;
  const N = any[0].length;
  const dates = opts.dates ?? Array.from({ length: T }, (_, t) => `2020-01-${String(t + 1).padStart(2, "0")}`);
  const securities = opts.securities ?? Array.from({ length: N }, (_, i) => `S${i + 1}`);
  const map = new Map<string, Float64Array>();
  for (const [name, m] of Object.entries(fields)) {
    const arr = new Float64Array(T * N);
    for (let t = 0; t < T; t++) for (let i = 0; i < N; i++) arr[t * N + i] = m[t][i] === null ? NaN : (m[t][i] as number);
    map.set(name, arr);
  }
  const panel: Panel = { id: "test", dates, securities, T, N, fields: map, broadcastFields: new Set(), stats: { rows: T * N, duplicatesDropped: 0, invalidNumbersCoerced: 0, rowsMissingKey: 0, fields: [] } };
  panel.stats.fields = computeFieldStats(panel);
  return panel;
}

export function toMatrix(arr: Float64Array, T: number, N: number): (number | null)[][] {
  const out: (number | null)[][] = [];
  for (let t = 0; t < T; t++) {
    const row: (number | null)[] = [];
    for (let i = 0; i < N; i++) row.push(Number.isNaN(arr[t * N + i]) ? null : round(arr[t * N + i]));
    out.push(row);
  }
  return out;
}

export const round = (v: number, d = 6) => Math.round(v * 10 ** d) / 10 ** d;
export const col = (arr: Float64Array, T: number, N: number, i: number) => Array.from({ length: T }, (_, t) => (Number.isNaN(arr[t * N + i]) ? null : round(arr[t * N + i])));
