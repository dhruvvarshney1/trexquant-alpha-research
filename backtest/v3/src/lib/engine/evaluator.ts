import { broadcastTo, mapMat, mat, scalarMat, zip, type Matrix } from "./matrix";
import { FUNCTION_NAMES, OP_BY_NAME, type OpContext } from "./operators";
import { ExpressionError, normalizeSource, parseExpression, type Node, type Program } from "./parser";
import { getPanel, getVariable, isKnownVariable, setFormulaEvaluator, type PanelConfig, type PanelCtx } from "./panel";

export const GROUP_LABELS = ["market", "sector", "industry", "subindustry"] as const;

/** Identifiers that are neither catalogue variables nor functions (compared case-insensitively). */
export const RESERVED_IDENTS = new Set<string>([...GROUP_LABELS, "pi", "e", "true", "false", "nan"]);

export type ExpressionDiagnostics = {
  ok: boolean;
  error?: { message: string; pos: number; snippet: string };
  variables: string[];
  functions: string[];
  locals: string[];
  statements: number;
};

export function analyzeExpression(rawExpression: string): ExpressionDiagnostics {
  const expression = normalizeSource(rawExpression);
  const functions = new Set<string>();
  const walk = (n: Node): void => {
    switch (n.k) {
      case "num":
      case "var":
        return;
      case "un":
        return walk(n.a);
      case "bin":
        walk(n.a);
        walk(n.b);
        return;
      case "tern":
        walk(n.c);
        walk(n.a);
        walk(n.b);
        return;
      case "kw":
        return walk(n.value);
      case "list":
        for (const it of n.items) walk(it);
        return;
      case "call":
        functions.add(n.name);
        for (const a of n.args) walk(a);
        return;
    }
  };
  let program: Program;
  let variables: string[] = [];
  const locals: string[] = [];
  try {
    const parsed = parseExpression(expression, FUNCTION_NAMES, RESERVED_IDENTS);
    program = parsed.program;
    variables = parsed.variables;
    for (const st of program.statements) {
      walk(st.value);
      if (st.k === "assign") locals.push(st.name);
    }
    for (const v of variables) {
      if (isKnownVariable(v)) continue;
      const lower = v.toLowerCase();
      const hint = FUNCTION_NAMES.has(lower)
        ? `"${lower}" is a function and must be called with parentheses`
        : locals.length
          ? `"${v}" is used but never defined — define it earlier in the script (e.g. \`${v} = …\`) or check the descriptor name in the Data Catalogue`
          : `unknown data variable "${v}" — check the Data Catalogue for the exact name`;
      throw new ExpressionError(hint, expression, Math.max(0, expression.indexOf(v)));
    }
  } catch (err) {
    if (err instanceof ExpressionError) {
      return { ok: false, error: { message: err.message, pos: err.pos, snippet: err.snippet }, variables, functions: [...functions], locals, statements: 0 };
    }
    const msg = err instanceof Error ? err.message : String(err);
    return { ok: false, error: { message: msg, pos: 0, snippet: expression.slice(0, 60) }, variables, functions: [...functions], locals, statements: 0 };
  }
  return { ok: true, variables, functions: [...functions], locals, statements: program.statements.length };
}

type Env = {
  src: string;
  ctx: PanelCtx;
  t: number;
  n: number;
  locals: Map<string, Matrix>;
  ones: Matrix | null;
};

const finite2 = (f: (x: number, y: number) => number) => f;

const BIN_OPS: Record<string, (x: number, y: number) => number> = {
  "+": (x, y) => x + y,
  "-": (x, y) => x - y,
  "*": (x, y) => x * y,
  "/": (x, y) => (y === 0 ? Number.NaN : x / y),
  "%": (x, y) => x % y,
  "^": (x, y) => Math.sign(x) * Math.pow(Math.abs(x), y),
  ">": (x, y) => (x > y ? 1 : 0),
  "<": (x, y) => (x < y ? 1 : 0),
  ">=": (x, y) => (x >= y ? 1 : 0),
  "<=": (x, y) => (x <= y ? 1 : 0),
  "==": (x, y) => (x === y ? 1 : 0),
  "=": (x, y) => (x === y ? 1 : 0),
  "!=": (x, y) => (x !== y ? 1 : 0),
  "&&": finite2((x, y) => (Number.isFinite(x) && Number.isFinite(y) ? (x !== 0 && y !== 0 ? 1 : 0) : Number.NaN)),
  "||": finite2((x, y) => (Number.isFinite(x) && Number.isFinite(y) ? (x !== 0 || y !== 0 ? 1 : 0) : Number.NaN)),
};
BIN_OPS["&"] = BIN_OPS["&&"];
BIN_OPS["|"] = BIN_OPS["||"];
BIN_OPS.and = BIN_OPS["&&"];
BIN_OPS.or = BIN_OPS["||"];

function evalNode(node: Node, env: Env): Matrix {
  switch (node.k) {
    case "num":
      return scalarMat(node.v, 1, 1);
    case "var": {
      const local = env.locals.get(node.name);
      if (local) return local;
      const lower = node.name.toLowerCase();
      if (lower === "market") {
        if (!env.ones) {
          const m = mat(env.t, env.n, 0);
          m.data.fill(1);
          env.ones = m;
        }
        return env.ones;
      }
      if (lower === "pi") return scalarMat(Math.PI, 1, 1);
      if (lower === "e") return scalarMat(Math.E, 1, 1);
      if (lower === "true") return scalarMat(1, 1, 1);
      if (lower === "false") return scalarMat(0, 1, 1);
      if (lower === "nan") return scalarMat(Number.NaN, 1, 1);
      if (!isKnownVariable(node.name)) {
        throw new ExpressionError(`unknown data variable "${node.name}"`, env.src, node.pos);
      }
      return getVariable(env.ctx, node.name);
    }
    case "un": {
      const a = evalNode(node.a, env);
      if (node.op === "-") return mapMat(a, (x) => -x);
      return mapMat(a, (x) => (Number.isFinite(x) ? (x !== 0 ? 0 : 1) : Number.NaN));
    }
    case "bin": {
      const a = evalNode(node.a, env);
      const b = evalNode(node.b, env);
      const fn = BIN_OPS[node.op];
      if (!fn) throw new ExpressionError(`unsupported operator "${node.op}"`, env.src, node.pos);
      return zip(a, b, fn);
    }
    case "tern": {
      const c = evalNode(node.c, env);
      const a = evalNode(node.a, env);
      const b = evalNode(node.b, env);
      const tt = Math.max(c.t, a.t, b.t);
      const nn = Math.max(c.n, a.n, b.n);
      const cc = broadcastTo(c, tt, nn);
      const aa = broadcastTo(a, tt, nn);
      const bb = broadcastTo(b, tt, nn);
      const out = mat(tt, nn);
      for (let k = 0; k < out.data.length; k++) {
        const cond = cc.data[k];
        out.data[k] = Number.isFinite(cond) && cond !== 0 ? aa.data[k] : bb.data[k];
      }
      return out;
    }
    case "list": {
      const items = node.items.map((it) => evalNode(it, env));
      return { t: 1, n: 1, data: Float64Array.of(Number.NaN), list: items };
    }
    case "kw":
      throw new ExpressionError(`unexpected keyword argument "${node.name}="`, env.src, node.pos);
    case "call": {
      const op = OP_BY_NAME.get(node.name.toLowerCase());
      if (!op) throw new ExpressionError(`unknown function "${node.name}"`, env.src, node.pos);
      const positional: Matrix[] = [];
      const kw: Record<string, Matrix> = {};
      for (const a of node.args) {
        if (a.k === "kw") kw[a.name] = evalNode(a.value, env);
        else positional.push(evalNode(a, env));
      }
      if (positional.length < op.minArgs || positional.length > op.maxArgs) {
        throw new ExpressionError(
          `${op.name} expects ${op.minArgs === op.maxArgs ? op.minArgs : `${op.minArgs}–${op.maxArgs}`} argument(s), got ${positional.length}`,
          env.src,
          node.pos,
        );
      }
      const opCtx: OpContext = { t: env.t, n: env.n, getVar: (name: string) => getVariable(env.ctx, name), kw };
      try {
        return op.impl(positional, opCtx);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        throw new ExpressionError(`${op.name}: ${msg}`, env.src, node.pos);
      }
    }
  }
}

export type EvalResult = {
  signal: Matrix;
  ctx: PanelCtx;
  variables: string[];
  coverage: number;
  min: number;
  max: number;
  mean: number;
  constant: boolean;
  /** true when the script assigned a variable called `alpha` and that is what was run */
  usedAlphaVariable: boolean;
};

/**
 * Evaluate a formula against a panel (used for derived descriptors such as asset_to_equity_ratio).
 * Registered into the panel module so real-data descriptors can be defined as expressions.
 */
export function evaluateFormula(ctx: PanelCtx, formula: string): Matrix {
  const { program } = parseExpression(formula, FUNCTION_NAMES, RESERVED_IDENTS);
  const env: Env = { src: formula, ctx, t: ctx.cfg.days, n: ctx.cfg.stocks, locals: new Map(), ones: null };
  let last: Matrix = scalarMat(Number.NaN, 1, 1);
  for (const st of program.statements) {
    last = evalNode(st.value, env);
    if (st.k === "assign") env.locals.set(st.name, last);
  }
  return broadcastTo(last, ctx.cfg.days, ctx.cfg.stocks);
}
setFormulaEvaluator(evaluateFormula);

export function evaluateExpression(rawExpression: string, cfg: PanelConfig): EvalResult {
  const expression = normalizeSource(rawExpression);
  const diag = analyzeExpression(expression);
  if (!diag.ok) {
    const e = diag.error!;
    throw new ExpressionError(e.message, expression, e.pos);
  }
  const ctx = getPanel(cfg);
  const { program } = parseExpression(expression, FUNCTION_NAMES, RESERVED_IDENTS);
  const T = ctx.cfg.days;
  const N = ctx.cfg.stocks;
  const env: Env = { src: expression, ctx, t: T, n: N, locals: new Map(), ones: null };

  let last: Matrix = scalarMat(Number.NaN, 1, 1);
  for (const st of program.statements) {
    if (st.k === "assign") {
      const v = evalNode(st.value, env);
      env.locals.set(st.name, v);
      last = v;
    } else {
      last = evalNode(st.value, env);
    }
  }
  // T-RexSim convention: the variable called `alpha` is the alpha, wherever it sits in the script
  const alphaVar = env.locals.get("alpha");
  const result = alphaVar ?? last;
  const signal = broadcastTo(result, T, N);

  let finite = 0;
  let min = Infinity;
  let max = -Infinity;
  let sum = 0;
  for (let k = 0; k < signal.data.length; k++) {
    const v = signal.data[k];
    if (Number.isFinite(v)) {
      finite++;
      sum += v;
      if (v < min) min = v;
      if (v > max) max = v;
    }
  }
  return {
    signal,
    ctx,
    variables: diag.variables,
    coverage: signal.data.length ? finite / signal.data.length : 0,
    min: finite ? min : Number.NaN,
    max: finite ? max : Number.NaN,
    mean: finite ? sum / finite : Number.NaN,
    constant: finite > 0 && min === max,
    usedAlphaVariable: !!alphaVar,
  };
}
