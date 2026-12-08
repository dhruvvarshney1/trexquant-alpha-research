import { getPanel } from "../data/store";
import { parseFormula } from "../parser/parser";
import { evaluateProgram, signalStats, validateProgram, ValidationResult } from "../parser/evaluator";
import { FormulaError } from "../parser/ast";
import { BacktestConfig, normalizeConfig } from "./config";
import { runBacktest, BacktestResult } from "./engine";
import { saveExperiment } from "../experiments/repository";

/**
 * Orchestrates one reproducible run: dataset → formula → signal → portfolio
 * → metrics → (optional) persisted experiment. This is the single entry
 * point future research modules (LLM ideation, paper ingestion) would call;
 * they only need to produce (formula, datasetId, config).
 */
export interface RunRequest {
  formula: string;
  datasetId: string;
  config?: Partial<BacktestConfig> | null;
  alphaId?: number | null;
  alphaName?: string;
  formulaVersion?: number | null;
  save?: boolean;
}

export interface RunResponse {
  ok: boolean;
  experimentId: number | null;
  validation: ValidationResult | null;
  signal: ReturnType<typeof signalStats> | null;
  result: BacktestResult | null;
  error: { message: string; phase: string; pos: unknown } | null;
  durationMs: number;
  config: BacktestConfig;
}

export async function executeRun(req: RunRequest): Promise<RunResponse> {
  const t0 = Date.now();
  const config = normalizeConfig(req.config);
  const alphaName = req.alphaName?.trim() || "ad-hoc";
  let validation: ValidationResult | null = null;
  try {
    const panel = await getPanel(req.datasetId);
    const program = parseFormula(req.formula);
    validation = validateProgram(program, new Set(panel.fields.keys()));
    if (!validation.ok) {
      const first = validation.diagnostics.find((d) => d.severity === "error")!;
      throw new FormulaError(first.message, "validation", first.pos);
    }
    const evaluated = evaluateProgram(program, panel);
    const result = runBacktest(panel, evaluated.signal, config);
    const sig = signalStats(evaluated.signal, panel);
    const durationMs = Date.now() - t0;
    let experimentId: number | null = null;
    if (req.save !== false) {
      const row = await saveExperiment({
        alphaId: req.alphaId ?? null,
        alphaName,
        formula: req.formula,
        formulaVersion: req.formulaVersion ?? null,
        datasetId: req.datasetId,
        config,
        result,
        status: "success",
        durationMs,
      });
      experimentId = row.id;
    }
    return { ok: true, experimentId, validation, signal: { ...sig, perDateCount: [] }, result, error: null, durationMs, config };
  } catch (err) {
    const durationMs = Date.now() - t0;
    const fe = err instanceof FormulaError ? err : null;
    const message = (err as Error).message ?? String(err);
    let experimentId: number | null = null;
    if (req.save !== false && !fe) {
      // Persist failed executions (not syntax/validation errors) for the audit trail.
      try {
        const row = await saveExperiment({
          alphaId: req.alphaId ?? null,
          alphaName,
          formula: req.formula,
          formulaVersion: req.formulaVersion ?? null,
          datasetId: req.datasetId,
          config,
          status: "failed",
          error: message,
          durationMs,
        });
        experimentId = row.id;
      } catch {
        /* ignore persistence failure of a failed run */
      }
    }
    return {
      ok: false,
      experimentId,
      validation,
      signal: null,
      result: null,
      error: { message, phase: fe?.phase ?? "execution", pos: fe?.pos ?? null },
      durationMs,
      config,
    };
  }
}

/** Validate only (no data evaluation), used by the editor for live diagnostics. */
export async function validateOnly(formula: string, datasetId: string) {
  try {
    const panel = await getPanel(datasetId);
    const program = parseFormula(formula);
    return validateProgram(program, new Set(panel.fields.keys()));
  } catch (err) {
    const fe = err instanceof FormulaError ? err : null;
    return {
      ok: false,
      diagnostics: [{ severity: "error" as const, message: (err as Error).message, pos: fe?.pos }],
      referencedFields: [],
      intermediates: [],
      outputName: null,
    } satisfies ValidationResult;
  }
}
