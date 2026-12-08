/**
 * Dense time × cross-section matrix, the in-memory representation of a
 * T-RexSim "vector" variable (2D) or a single time series (1D, n = 1).
 *
 *   data[t * n + i]
 */
export type Matrix = {
  t: number;
  n: number;
  data: Float64Array;
  /** Present only for list literals such as `[f1, f2]` passed to operators like cs_factorneut. */
  list?: Matrix[];
};

export const NaN_ = Number.NaN;

export function mat(t: number, n: number, fill = Number.NaN): Matrix {
  const data = new Float64Array(t * n);
  if (fill !== 0) data.fill(fill);
  return { t, n, data };
}

export function cloneMat(a: Matrix): Matrix {
  return { t: a.t, n: a.n, data: Float64Array.from(a.data) };
}

export function scalarMat(value: number, t: number, n: number): Matrix {
  const m = mat(t, n, 0);
  m.data.fill(value);
  return m;
}

export function isScalar(a: Matrix): boolean {
  return a.t === 1 && a.n === 1;
}

export type ZipFn = (x: number, y: number) => number;

/**
 * Element-wise binary op with broadcasting:
 *  - same shape            → direct
 *  - 1×1                   → scalar
 *  - t×1 vs t×n            → column broadcast (macro / 1D variable)
 *  - 1×n vs t×n            → row broadcast
 */
export function zip(a: Matrix, b: Matrix, fn: ZipFn): Matrix {
  const t = Math.max(a.t, b.t);
  const n = Math.max(a.n, b.n);
  if (a.t !== t && a.t !== 1) throw new Error(`time dimension mismatch (${a.t} vs ${b.t})`);
  if (b.t !== t && b.t !== 1) throw new Error(`time dimension mismatch (${a.t} vs ${b.t})`);
  if (a.n !== n && a.n !== 1) throw new Error(`cross-section dimension mismatch (${a.n} vs ${b.n})`);
  if (b.n !== n && b.n !== 1) throw new Error(`cross-section dimension mismatch (${a.n} vs ${b.n})`);

  const out = mat(t, n);
  const aStepT = a.t === 1 ? 0 : a.n;
  const bStepT = b.t === 1 ? 0 : b.n;
  const aStepN = a.n === 1 ? 0 : 1;
  const bStepN = b.n === 1 ? 0 : 1;

  for (let i = 0; i < t; i++) {
    const aBase = i * aStepT;
    const bBase = i * bStepT;
    const oBase = i * n;
    for (let j = 0; j < n; j++) {
      out.data[oBase + j] = fn(a.data[aBase + j * aStepN], b.data[bBase + j * bStepN]);
    }
  }
  return out;
}

export function mapMat(a: Matrix, fn: (x: number) => number): Matrix {
  const out = mat(a.t, a.n);
  for (let k = 0; k < a.data.length; k++) out.data[k] = fn(a.data[k]);
  return out;
}

/** Number of finite (non-NaN) cells. */
export function countFinite(a: Matrix): number {
  let c = 0;
  for (let k = 0; k < a.data.length; k++) if (Number.isFinite(a.data[k])) c++;
  return c;
}

export function meanFinite(a: Matrix): number {
  let s = 0;
  let c = 0;
  for (let k = 0; k < a.data.length; k++) {
    const v = a.data[k];
    if (Number.isFinite(v)) {
      s += v;
      c++;
    }
  }
  return c ? s / c : Number.NaN;
}

/** Expand a possibly-1×1 / t×1 matrix to the full t×n shape. */
export function broadcastTo(a: Matrix, t: number, n: number): Matrix {
  if (a.t === t && a.n === n) return a;
  return zip(a, mat(t, n, 0), (x, y) => x + 0 * y);
}
