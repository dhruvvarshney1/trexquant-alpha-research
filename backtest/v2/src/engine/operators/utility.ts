import { EvalContext, OperatorSpec, Series, Value, isSeries, toSeries } from "./types";

/**
 * Element-wise utility operators. All of them map NaN → NaN and sanitise
 * non-finite results (±Inf) to NaN so that no infinite values propagate.
 */

function map1(ctx: EvalContext, v: Value, f: (a: number) => number): Series {
  const x = toSeries(ctx, v);
  const out = new Float64Array(x.length);
  for (let k = 0; k < x.length; k++) {
    const r = f(x[k]);
    out[k] = Number.isFinite(r) ? r : NaN;
  }
  return out;
}

export function map2(ctx: EvalContext, a: Value, b: Value, f: (x: number, y: number) => number): Series {
  const len = ctx.T * ctx.N;
  const out = new Float64Array(len);
  const as = isSeries(a) ? a : null;
  const bs = isSeries(b) ? b : null;
  const av = typeof a === "number" ? a : 0;
  const bv = typeof b === "number" ? b : 0;
  for (let k = 0; k < len; k++) {
    const r = f(as ? as[k] : av, bs ? bs[k] : bv);
    out[k] = Number.isFinite(r) ? r : NaN;
  }
  return out;
}

const X = { name: "x", type: "series" as const };

export const abs_: OperatorSpec = {
  name: "abs",
  category: "utility",
  args: [X],
  returns: "series",
  summary: "Absolute value.",
  semantics: "|x|; NaN → NaN.",
  impl: (ctx, [x]) => map1(ctx, x, Math.abs),
};
export const sign_: OperatorSpec = {
  name: "sign",
  category: "utility",
  args: [X],
  returns: "series",
  summary: "Sign: -1, 0, +1.",
  semantics: "sign(x); NaN → NaN.",
  impl: (ctx, [x]) => map1(ctx, x, Math.sign),
};
export const log_: OperatorSpec = {
  name: "log",
  category: "utility",
  args: [X],
  returns: "series",
  summary: "Natural logarithm.",
  semantics: "ln(x) for x>0; x≤0 → NaN.",
  impl: (ctx, [x]) => map1(ctx, x, (a) => (a > 0 ? Math.log(a) : NaN)),
};
export const exp_: OperatorSpec = {
  name: "exp",
  category: "utility",
  args: [X],
  returns: "series",
  summary: "Exponential.",
  semantics: "e^x; overflow → NaN.",
  impl: (ctx, [x]) => map1(ctx, x, Math.exp),
};
export const sqrt_: OperatorSpec = {
  name: "sqrt",
  category: "utility",
  args: [X],
  returns: "series",
  summary: "Square root.",
  semantics: "sqrt(x) for x≥0; x<0 → NaN.",
  impl: (ctx, [x]) => map1(ctx, x, (a) => (a >= 0 ? Math.sqrt(a) : NaN)),
};
export const power_: OperatorSpec = {
  name: "power",
  category: "utility",
  args: [X, { name: "p", type: "series", doc: "Exponent (scalar or series)." }],
  returns: "series",
  summary: "x raised to the power p.",
  semantics: "x^p; non-finite results (e.g. negative base with fractional p) → NaN.",
  impl: (ctx, [x, p]) => map2(ctx, x, p, Math.pow),
};
export const signed_power: OperatorSpec = {
  name: "signed_power",
  category: "utility",
  args: [X, { name: "p", type: "scalar" }],
  returns: "series",
  summary: "sign(x)·|x|^p — power that preserves sign.",
  semantics: "sign(x)*|x|^p; NaN → NaN.",
  impl: (ctx, [x, p]) => map1(ctx, x, (a) => Math.sign(a) * Math.pow(Math.abs(a), p as number)),
};
export const inverse_: OperatorSpec = {
  name: "inverse",
  category: "utility",
  args: [X],
  returns: "series",
  summary: "1 / x.",
  semantics: "1/x; x==0 → NaN.",
  impl: (ctx, [x]) => map1(ctx, x, (a) => (a === 0 ? NaN : 1 / a)),
};
export const min_: OperatorSpec = {
  name: "min",
  category: "utility",
  args: [X, { name: "y", type: "series" }],
  returns: "series",
  summary: "Element-wise minimum.",
  semantics: "min(x,y); NaN if either is NaN.",
  impl: (ctx, [x, y]) => map2(ctx, x, y, (a, b) => (a !== a || b !== b ? NaN : Math.min(a, b))),
};
export const max_: OperatorSpec = {
  name: "max",
  category: "utility",
  args: [X, { name: "y", type: "series" }],
  returns: "series",
  summary: "Element-wise maximum.",
  semantics: "max(x,y); NaN if either is NaN.",
  impl: (ctx, [x, y]) => map2(ctx, x, y, (a, b) => (a !== a || b !== b ? NaN : Math.max(a, b))),
};
export const if_else: OperatorSpec = {
  name: "if_else",
  category: "utility",
  args: [{ name: "cond", type: "series", doc: "Non-zero = true." }, { name: "a", type: "series" }, { name: "b", type: "series" }],
  returns: "series",
  summary: "Element-wise conditional: cond ? a : b.",
  semantics: "cond NaN → NaN; cond != 0 → a else b.",
  impl: (ctx, [c, a, b]) => {
    const cs = toSeries(ctx, c);
    const as = toSeries(ctx, a);
    const bs = toSeries(ctx, b);
    const out = new Float64Array(cs.length);
    for (let k = 0; k < cs.length; k++) out[k] = cs[k] !== cs[k] ? NaN : cs[k] !== 0 ? as[k] : bs[k];
    return out;
  },
};
export const at_zero2nan: OperatorSpec = {
  name: "at_zero2nan",
  category: "utility",
  args: [X],
  returns: "series",
  summary: "Replace exact zeros with NaN.",
  semantics: "x==0 → NaN, else x.",
  impl: (ctx, [x]) => map1(ctx, x, (a) => (a === 0 ? NaN : a)),
};
export const at_nan2zero: OperatorSpec = {
  name: "at_nan2zero",
  category: "utility",
  args: [X],
  returns: "series",
  summary: "Replace NaN with 0.",
  semantics: "NaN → 0, else x.",
  impl: (ctx, [x]) => map1(ctx, x, (a) => (a !== a ? 0 : a)),
};
export const at_signlog: OperatorSpec = {
  name: "at_signlog",
  category: "utility",
  args: [X],
  returns: "series",
  summary: "Sign-preserving log compression: sign(x)·ln(1+|x|).",
  semantics: "sign(x)*log(1+|x|); NaN → NaN.",
  impl: (ctx, [x]) => map1(ctx, x, (a) => Math.sign(a) * Math.log1p(Math.abs(a))),
};

export const UTIL_OPERATORS: OperatorSpec[] = [
  abs_,
  sign_,
  log_,
  exp_,
  sqrt_,
  power_,
  signed_power,
  inverse_,
  min_,
  max_,
  if_else,
  at_zero2nan,
  at_nan2zero,
  at_signlog,
];
