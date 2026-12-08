/**
 * Operator registry types.
 *
 * Values flowing through the engine are either a Series (Float64Array of
 * length T*N, row-major date×security; NaN = missing) or a scalar number.
 */
export type Series = Float64Array;
export type Value = Series | number;

export interface EvalContext {
  T: number;
  N: number;
}

export type ArgType =
  | "series" // T×N panel (scalars are broadcast)
  | "group" // T×N panel of integer classification codes
  | "window" // positive integer literal (lookback in trading days)
  | "scalar"; // numeric constant expression

export interface ArgSpec {
  name: string;
  type: ArgType;
  optional?: boolean;
  default?: number;
  doc?: string;
}

export type OperatorCategory = "time-series" | "cross-sectional" | "utility" | "arithmetic";

export interface OperatorSpec {
  name: string;
  category: OperatorCategory;
  args: ArgSpec[];
  returns: "series";
  summary: string;
  /** Precise semantics incl. NaN / warm-up / division-by-zero behaviour. */
  semantics: string;
  example?: string;
  impl: (ctx: EvalContext, args: Value[]) => Series;
}

export function isSeries(v: Value): v is Series {
  return v instanceof Float64Array;
}

export function toSeries(ctx: EvalContext, v: Value): Series {
  if (isSeries(v)) return v;
  const s = new Float64Array(ctx.T * ctx.N);
  s.fill(v);
  return s;
}

export function nanSeries(ctx: EvalContext): Series {
  const s = new Float64Array(ctx.T * ctx.N);
  s.fill(NaN);
  return s;
}

/** Minimum valid observations required inside a window of length d. */
export function minPeriods(d: number): number {
  return Math.max(1, Math.ceil(d / 2));
}
