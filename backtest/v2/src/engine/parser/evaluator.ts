import { Expr, FormulaError, Pos, Program } from "./ast";
import { parseFormula } from "./parser";
import { getOperator, listOperators } from "../operators/registry";
import { EvalContext, Series, Value, isSeries, toSeries } from "../operators/types";
import { map2 } from "../operators/utility";
import { Panel } from "../data/panel";
import { getDescriptor, loadRegistry } from "../data/registry";

/**
 * Validation + evaluation of parsed formulas against an operator registry
 * and a dataset. Validation never touches data; evaluation is vectorised
 * over the whole T×N panel one AST node at a time.
 */

export interface Diagnostic {
  severity: "error" | "warning";
  message: string;
  pos?: Pos;
}

export interface ValidationResult {
  ok: boolean;
  diagnostics: Diagnostic[];
  referencedFields: string[]; // dataset fields the formula reads
  intermediates: string[]; // assigned variable names
  outputName: string | null;
}

export const RESERVED_OUTPUT = "alpha";

/** Attempt to constant-fold an expression made only of numbers and arithmetic. */
export function constFold(e: Expr): number | null {
  switch (e.kind) {
    case "number":
      return e.value;
    case "unary": {
      const v = constFold(e.arg);
      if (v === null) return null;
      return e.op === "-" ? -v : e.op === "+" ? v : v === 0 ? 1 : 0;
    }
    case "binary": {
      const a = constFold(e.left);
      const b = constFold(e.right);
      if (a === null || b === null) return null;
      switch (e.op) {
        case "+":
          return a + b;
        case "-":
          return a - b;
        case "*":
          return a * b;
        case "/":
          return b === 0 ? NaN : a / b;
        case "^":
          return Math.pow(a, b);
        default:
          return null;
      }
    }
    default:
      return null;
  }
}

type ExprType = "series" | "scalar";

export function validateProgram(program: Program, availableFields: Set<string>): ValidationResult {
  const diagnostics: Diagnostic[] = [];
  const scope = new Map<string, ExprType>();
  const referenced = new Set<string>();
  const intermediates: string[] = [];
  const registry = loadRegistry();

  const typeOf = (e: Expr): ExprType => {
    switch (e.kind) {
      case "number":
        return "scalar";
      case "ident": {
        if (scope.has(e.name)) return scope.get(e.name)!;
        if (availableFields.has(e.name)) {
          referenced.add(e.name);
          return "series";
        }
        if (registry.byName.has(e.name)) {
          diagnostics.push({
            severity: "error",
            message: `'${e.name}' is a registered descriptor but its data is not loaded in this dataset`,
            pos: e.pos,
          });
        } else {
          const hint = suggest(e.name, [...availableFields, ...scope.keys()]);
          diagnostics.push({ severity: "error", message: `Unknown variable '${e.name}'${hint ? ` (did you mean '${hint}'?)` : ""}`, pos: e.pos });
        }
        return "series";
      }
      case "unary":
        return typeOf(e.arg);
      case "binary": {
        const a = typeOf(e.left);
        const b = typeOf(e.right);
        return a === "scalar" && b === "scalar" ? "scalar" : "series";
      }
      case "call": {
        const op = getOperator(e.name);
        if (!op) {
          const hint = suggest(e.name, allOperatorNames());
          diagnostics.push({ severity: "error", message: `Unknown operator '${e.name}'${hint ? ` (did you mean '${hint}'?)` : ""}`, pos: e.pos });
          e.args.forEach(typeOf);
          return "series";
        }
        const required = op.args.filter((a) => !a.optional).length;
        if (e.args.length < required || e.args.length > op.args.length) {
          const sig = `${op.name}(${op.args.map((a) => (a.optional ? `[${a.name}]` : a.name)).join(", ")})`;
          diagnostics.push({
            severity: "error",
            message: `${op.name} expects ${required === op.args.length ? required : `${required}–${op.args.length}`} argument(s), got ${e.args.length}. Signature: ${sig}`,
            pos: e.pos,
          });
        }
        e.args.forEach((arg, idx) => {
          const spec = op.args[idx];
          const t = typeOf(arg);
          if (!spec) return;
          if (spec.type === "window") {
            const v = constFold(arg);
            if (v === null || !Number.isInteger(v) || v < 1) {
              diagnostics.push({ severity: "error", message: `Argument '${spec.name}' of ${op.name} must be a positive integer literal (lookback window)`, pos: arg.pos });
            } else if (v > 1000) {
              diagnostics.push({ severity: "warning", message: `Very long window (${v} days) in ${op.name}`, pos: arg.pos });
            }
          } else if (spec.type === "scalar") {
            if (constFold(arg) === null) diagnostics.push({ severity: "error", message: `Argument '${spec.name}' of ${op.name} must be a numeric constant`, pos: arg.pos });
          } else if (spec.type === "group") {
            if (t === "scalar") diagnostics.push({ severity: "error", message: `Argument '${spec.name}' of ${op.name} must be a classification series (e.g. industry), not a number`, pos: arg.pos });
            else if (arg.kind === "ident" && availableFields.has(arg.name)) {
              const d = getDescriptor(arg.name);
              if (d && d.type !== "int") diagnostics.push({ severity: "warning", message: `'${arg.name}' is not an integer classification descriptor; cs_indneut expects group codes`, pos: arg.pos });
            }
          } else if (spec.type === "series") {
            if (op.category === "time-series" && idx === 0 && t === "scalar")
              diagnostics.push({ severity: "warning", message: `${op.name} applied to a constant`, pos: arg.pos });
          }
        });
        return "series";
      }
    }
  };

  let outputName: string | null = null;
  let lastType: ExprType = "series";
  for (const st of program.statements) {
    const t = typeOf(st.expr);
    lastType = t;
    if (st.kind === "assign" && st.target) {
      if (availableFields.has(st.target)) diagnostics.push({ severity: "error", message: `Cannot assign to dataset field '${st.target}'`, pos: st.targetPos });
      if (getOperator(st.target)) diagnostics.push({ severity: "error", message: `Cannot assign to operator name '${st.target}'`, pos: st.targetPos });
      scope.set(st.target, t);
      if (!intermediates.includes(st.target)) intermediates.push(st.target);
      if (st.target === RESERVED_OUTPUT) outputName = RESERVED_OUTPUT;
    }
  }
  const last = program.statements[program.statements.length - 1];
  if (!outputName) {
    if (last.kind === "assign") {
      outputName = last.target!;
      diagnostics.push({ severity: "warning", message: `No variable named 'alpha'; using the last assignment '${outputName}' as the signal`, pos: last.pos });
    } else outputName = "<expression>";
  }
  if (lastType === "scalar" && outputName === "<expression>") diagnostics.push({ severity: "error", message: "Final signal is a constant, not a cross-sectional series", pos: last.pos });

  return {
    ok: !diagnostics.some((d) => d.severity === "error"),
    diagnostics,
    referencedFields: Array.from(referenced),
    intermediates,
    outputName,
  };
}

function allOperatorNames(): string[] {
  return listOperators().map((o) => o.name);
}

function suggest(name: string, candidates: string[]): string | null {
  let best: string | null = null;
  let bestScore = 3;
  for (const c of candidates) {
    const d = levenshtein(name, c);
    if (d < bestScore) {
      bestScore = d;
      best = c;
    }
  }
  return best;
}

function levenshtein(a: string, b: string): number {
  const m = a.length,
    n = b.length;
  const dp = new Array(n + 1).fill(0).map((_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[n];
}

export interface EvaluationResult {
  signal: Series;
  intermediates: Map<string, Value>;
  outputName: string;
  durationMs: number;
}

function sanitize(ctx: EvalContext, v: Value): Value {
  if (!isSeries(v)) return Number.isFinite(v) ? v : NaN;
  for (let k = 0; k < v.length; k++) if (!Number.isFinite(v[k])) v[k] = NaN;
  return v;
}

export function evaluateProgram(program: Program, panel: Panel): EvaluationResult {
  const t0 = Date.now();
  const ctx: EvalContext = { T: panel.T, N: panel.N };
  const scope = new Map<string, Value>();

  const evalExpr = (e: Expr): Value => {
    switch (e.kind) {
      case "number":
        return e.value;
      case "ident": {
        if (scope.has(e.name)) return scope.get(e.name)!;
        const f = panel.fields.get(e.name);
        if (!f) throw new FormulaError(`Unknown variable '${e.name}'`, "execution", e.pos);
        return f;
      }
      case "unary": {
        const v = evalExpr(e.arg);
        if (e.op === "+") return v;
        if (e.op === "-") return isSeries(v) ? v.map((x) => -x) : -v;
        return isSeries(v) ? v.map((x) => (x !== x ? NaN : x === 0 ? 1 : 0)) : v === 0 ? 1 : 0;
      }
      case "binary": {
        const a = evalExpr(e.left);
        const b = evalExpr(e.right);
        if (!isSeries(a) && !isSeries(b)) {
          const r = scalarBinary(e.op, a, b);
          return Number.isFinite(r) ? r : NaN;
        }
        return map2(ctx, a, b, binaryFn(e.op));
      }
      case "call": {
        const op = getOperator(e.name);
        if (!op) throw new FormulaError(`Unknown operator '${e.name}'`, "execution", e.pos);
        const args: Value[] = e.args.map((arg, idx) => {
          const spec = op.args[idx];
          if (spec && (spec.type === "window" || spec.type === "scalar")) {
            const v = constFold(arg);
            if (v === null) throw new FormulaError(`Argument '${spec.name}' of ${op.name} must be constant`, "execution", arg.pos);
            return v;
          }
          return evalExpr(arg);
        });
        for (let i = args.length; i < op.args.length; i++) if (op.args[i].default !== undefined) args.push(op.args[i].default!);
        try {
          return sanitize(ctx, op.impl(ctx, args));
        } catch (err) {
          throw new FormulaError(`${op.name}: ${(err as Error).message}`, "execution", e.pos);
        }
      }
    }
  };

  let last: Value = NaN;
  let outputName = "<expression>";
  for (const st of program.statements) {
    last = evalExpr(st.expr);
    if (st.kind === "assign" && st.target) {
      scope.set(st.target, last);
      outputName = st.target;
    } else outputName = "<expression>";
  }
  const out = scope.has(RESERVED_OUTPUT) ? scope.get(RESERVED_OUTPUT)! : last;
  if (scope.has(RESERVED_OUTPUT)) outputName = RESERVED_OUTPUT;
  if (!isSeries(out)) throw new FormulaError("Final signal is a scalar, not a series", "execution");
  return { signal: toSeries(ctx, out), intermediates: scope, outputName, durationMs: Date.now() - t0 };
}

function scalarBinary(op: string, a: number, b: number): number {
  return binaryFn(op)(a, b);
}

function binaryFn(op: string): (a: number, b: number) => number {
  switch (op) {
    case "+":
      return (a, b) => a + b;
    case "-":
      return (a, b) => a - b;
    case "*":
      return (a, b) => a * b;
    case "/":
      return (a, b) => (b === 0 ? NaN : a / b); // division by zero → NaN
    case "^":
      return Math.pow;
    case "<":
      return (a, b) => (a !== a || b !== b ? NaN : a < b ? 1 : 0);
    case ">":
      return (a, b) => (a !== a || b !== b ? NaN : a > b ? 1 : 0);
    case "<=":
      return (a, b) => (a !== a || b !== b ? NaN : a <= b ? 1 : 0);
    case ">=":
      return (a, b) => (a !== a || b !== b ? NaN : a >= b ? 1 : 0);
    case "==":
      return (a, b) => (a !== a || b !== b ? NaN : a === b ? 1 : 0);
    case "!=":
      return (a, b) => (a !== a || b !== b ? NaN : a !== b ? 1 : 0);
    case "&&":
      return (a, b) => (a !== a || b !== b ? NaN : a !== 0 && b !== 0 ? 1 : 0);
    case "||":
      return (a, b) => (a !== a || b !== b ? NaN : a !== 0 || b !== 0 ? 1 : 0);
    default:
      throw new Error(`Unsupported operator ${op}`);
  }
}

/** Convenience: parse + validate + evaluate in one call. */
export function runFormula(src: string, panel: Panel): { validation: ValidationResult; result: EvaluationResult } {
  const program = parseFormula(src);
  const validation = validateProgram(program, new Set(panel.fields.keys()));
  if (!validation.ok) {
    const first = validation.diagnostics.find((d) => d.severity === "error")!;
    throw new FormulaError(first.message, "validation", first.pos);
  }
  return { validation, result: evaluateProgram(program, panel) };
}

/** Coverage / missing-value statistics for a signal. */
export function signalStats(signal: Series, panel: Panel) {
  const { T, N } = panel;
  const perDate: number[] = new Array(T);
  let total = 0;
  let zeros = 0;
  let sum = 0,
    sumsq = 0;
  let min = Infinity,
    max = -Infinity;
  // Universe = cells where ret1 (or close) is present, i.e. the security is "alive".
  const alive = panel.fields.get("ret1") ?? panel.fields.get("close");
  let aliveCount = 0;
  let firstValidT = -1;
  for (let t = 0; t < T; t++) {
    let c = 0;
    for (let i = 0; i < N; i++) {
      const v = signal[t * N + i];
      if (alive) {
        const a = alive[t * N + i];
        if (a === a) aliveCount++;
      } else aliveCount++;
      if (v === v) {
        c++;
        total++;
        sum += v;
        sumsq += v * v;
        if (v === 0) zeros++;
        if (v < min) min = v;
        if (v > max) max = v;
      }
    }
    perDate[t] = c;
    if (c > 0 && firstValidT < 0) firstValidT = t;
  }
  const mean = total ? sum / total : NaN;
  const std = total > 1 ? Math.sqrt(Math.max(0, sumsq / total - mean * mean)) : NaN;
  return {
    cells: T * N,
    universeCells: aliveCount,
    validCells: total,
    coverage: aliveCount ? total / aliveCount : 0,
    missingPct: aliveCount ? 1 - total / aliveCount : 1,
    zeroPct: total ? zeros / total : 0,
    mean: Number.isFinite(mean) ? mean : null,
    std: Number.isFinite(std) ? std : null,
    min: total ? min : null,
    max: total ? max : null,
    warmupDays: Math.max(0, firstValidT),
    firstValidDate: firstValidT >= 0 ? panel.dates[firstValidT] : null,
    avgNamesPerDate: T ? total / T : 0,
    perDateCount: perDate,
  };
}
