import { describe, expect, it } from "vitest";
import { parseFormula, collectIdentifiers } from "@/engine/parser/parser";
import { validateProgram, runFormula, constFold } from "@/engine/parser/evaluator";
import { FormulaError } from "@/engine/parser/ast";
import { makePanel, col } from "./helpers";

const fields = new Set(["ret1", "close", "industry", "volume"]);

describe("formula parser", () => {
  it("parses multiline programs with intermediates and comments", () => {
    const p = parseFormula(`# comment\nreversal = -ts_mean(ret1, 5)\nalpha = cs_scale(cs_indneut(reversal, industry))\n`);
    expect(p.statements).toHaveLength(2);
    expect(p.statements[0].kind).toBe("assign");
    expect(p.statements[0].target).toBe("reversal");
    const ids = collectIdentifiers(p);
    expect([...ids.calls].sort()).toEqual(["cs_indneut", "cs_scale", "ts_mean"]);
    expect(ids.referenced.has("industry")).toBe(true);
  });

  it("respects operator precedence and right-assoc power", () => {
    expect(constFold(parseFormula("1 + 2 * 3").statements[0].expr)).toBe(7);
    expect(constFold(parseFormula("2 ^ 3 ^ 2").statements[0].expr)).toBe(512);
    expect(constFold(parseFormula("-2 ^ 2").statements[0].expr)).toBe(-4);
    expect(constFold(parseFormula("(1 + 2) * 3").statements[0].expr)).toBe(9);
    expect(constFold(parseFormula("2 ** 3").statements[0].expr)).toBe(8);
  });

  it("allows multi-line calls inside parentheses", () => {
    const p = parseFormula("alpha = cs_rank(\n  ts_mean(ret1,\n  5)\n)");
    expect(p.statements).toHaveLength(1);
  });

  it("reports syntax errors with positions", () => {
    try {
      parseFormula("alpha = ts_mean(ret1, 5");
      throw new Error("should fail");
    } catch (e) {
      expect(e).toBeInstanceOf(FormulaError);
      expect((e as FormulaError).phase).toBe("syntax");
    }
    expect(() => parseFormula("alpha = ret1 $ 2")).toThrow(/Unexpected character/);
    expect(() => parseFormula("")).toThrow(/empty/);
  });

  it("rejects anything resembling host-language access", () => {
    expect(() => parseFormula("alpha = __import__('os')")).toThrow();
    expect(() => parseFormula("alpha = ret1.mean()")).toThrow();
    expect(() => parseFormula("alpha = ret1[0]")).toThrow();
    expect(() => parseFormula('alpha = "x"')).toThrow();
  });
});

describe("validation", () => {
  it("flags unknown variables with suggestions and registered-but-unloaded descriptors", () => {
    const v = validateProgram(parseFormula("alpha = cs_rank(ret_1)"), fields);
    expect(v.ok).toBe(false);
    expect(v.diagnostics[0].message).toMatch(/Unknown variable 'ret_1'/);
    expect(v.diagnostics[0].message).toMatch(/did you mean 'ret1'/);
    const v2 = validateProgram(parseFormula("alpha = cs_rank(mktcap)"), fields);
    expect(v2.diagnostics[0].message).toMatch(/registered descriptor but its data is not loaded/);
  });

  it("flags unknown operators, argument counts, and argument types", () => {
    expect(validateProgram(parseFormula("alpha = ts_meen(ret1, 5)"), fields).diagnostics[0].message).toMatch(/Unknown operator 'ts_meen'.*ts_mean/);
    expect(validateProgram(parseFormula("alpha = ts_mean(ret1)"), fields).diagnostics[0].message).toMatch(/expects 2 argument/);
    expect(validateProgram(parseFormula("alpha = ts_mean(ret1, 5, 1)"), fields).diagnostics[0].message).toMatch(/expects 2 argument/);
    expect(validateProgram(parseFormula("alpha = ts_mean(ret1, close)"), fields).diagnostics[0].message).toMatch(/positive integer literal/);
    expect(validateProgram(parseFormula("alpha = ts_mean(ret1, 2.5)"), fields).diagnostics[0].message).toMatch(/positive integer literal/);
    expect(validateProgram(parseFormula("alpha = cs_indneut(ret1, 3)"), fields).diagnostics[0].message).toMatch(/classification series/);
    expect(validateProgram(parseFormula("alpha = cs_winsor(ret1, close)"), fields).diagnostics[0].message).toMatch(/numeric constant/);
  });

  it("tracks intermediates, output name, and forbids assigning to fields/operators", () => {
    const v = validateProgram(parseFormula("x = ret1 * 2\nalpha = cs_rank(x)"), fields);
    expect(v.ok).toBe(true);
    expect(v.intermediates).toEqual(["x", "alpha"]);
    expect(v.outputName).toBe("alpha");
    expect(v.referencedFields).toEqual(["ret1"]);
    expect(validateProgram(parseFormula("ret1 = 1"), fields).ok).toBe(false);
    expect(validateProgram(parseFormula("ts_mean = ret1"), fields).ok).toBe(false);
    const w = validateProgram(parseFormula("sig = cs_rank(ret1)"), fields);
    expect(w.ok).toBe(true);
    expect(w.diagnostics.some((d) => d.severity === "warning" && /last assignment/.test(d.message))).toBe(true);
    expect(validateProgram(parseFormula("1 + 2"), fields).ok).toBe(false);
  });

  it("flags undefined intermediate used before assignment", () => {
    const v = validateProgram(parseFormula("alpha = cs_rank(y)\ny = ret1"), fields);
    expect(v.ok).toBe(false);
  });
});

describe("evaluation", () => {
  it("evaluates arithmetic with NaN propagation and division by zero → NaN", () => {
    const panel = makePanel({ a: [[1, 2, null]], b: [[0, 4, 1]] });
    const { result } = runFormula("alpha = a / b + 1", panel);
    expect(col(result.signal, 1, 3, 0)).toEqual([null]);
    expect(col(result.signal, 1, 3, 1)).toEqual([1.5]);
    expect(col(result.signal, 1, 3, 2)).toEqual([null]);
  });

  it("uses `alpha` as the output even if not last and supports comparisons", () => {
    const panel = makePanel({ a: [[1, 2, 3]] });
    const { result } = runFormula("alpha = a > 1\nother = a * 0", panel);
    expect(Array.from(result.signal)).toEqual([0, 1, 1]);
    expect(result.outputName).toBe("alpha");
  });

  it("throws validation errors through runFormula", () => {
    const panel = makePanel({ a: [[1, 2, 3]] });
    expect(() => runFormula("alpha = nope(a)", panel)).toThrow(/Unknown operator/);
  });
});
