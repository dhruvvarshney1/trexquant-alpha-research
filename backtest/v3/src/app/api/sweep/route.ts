import { NextResponse } from "next/server";
import { runBacktest, type BacktestConfig, type BacktestResult } from "@/lib/engine/backtest";
import { SWEEP_MODES, type SweepMode } from "@/lib/config-meta";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

function variations(mode: SweepMode, base: BacktestConfig): { label: string; patch: Partial<BacktestConfig> }[] {
  switch (mode) {
    case "seed":
      return [11, 202, 3003, 40404, 555555].map((s, i) => ({
        label: `resample ${i + 1}`,
        patch: { seed: s, stocks: Math.max(100, Math.round((base.stocks ?? 600) * 0.75)) },
      }));
    case "decay":
      return [0, 2, 4, 8, 12].map((d) => ({ label: `decay ${d}d`, patch: { decay: d } }));
    case "rebalance":
      return [1, 3, 5, 10, 21].map((d) => ({ label: d === 1 ? "daily" : `every ${d}d`, patch: { rebalance: d } }));
    case "quantiles":
      return [3, 5, 10].map((q) => ({ label: `Q${q}`, patch: { quantiles: q } }));
    case "cost":
      return [0, 5, 10, 25].map((c) => ({ label: `${c} bp`, patch: { costBps: c } }));
    case "universe":
      return [200, 500, 1000].map((s) => ({ label: `${s} names`, patch: { stocks: s } }));
    case "history":
      return [250, 500, 1000, 1875].map((d) => ({ label: `${d} days`, patch: { days: d } }));
  }
}

export async function POST(req: Request) {
  let body: { expression?: string; config?: Partial<BacktestConfig>; mode?: SweepMode };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }
  const expression = (body.expression ?? "").trim();
  if (!expression) return NextResponse.json({ error: "expression is required" }, { status: 400 });
  const mode: SweepMode = SWEEP_MODES.some((m) => m.id === body.mode) ? (body.mode as SweepMode) : "seed";
  const started = Date.now();

  const rows = variations(mode, { ...(body.config as BacktestConfig) }).map((v) => {
    const cfg = { ...(body.config ?? {}), ...v.patch };
    // keep sweeps affordable when the universe or history dimension is being swept
    if (mode !== "history" && cfg.days && cfg.days > 1000) cfg.days = 1000;
    if (mode !== "universe" && cfg.stocks && cfg.stocks > 600) cfg.stocks = 600;
    const result: BacktestResult = runBacktest(expression, cfg);
    return {
      label: v.label,
      ok: result.ok,
      error: result.error?.message ?? null,
      config: result.config,
      metrics: result.metrics,
      equity: result.curves.equity.filter((_, i) => i % 4 === 0),
      dates: result.curves.dates.filter((_, i) => i % 4 === 0),
      quantiles: result.quantileReturns.values,
    };
  });

  const ok = rows.filter((r) => r.ok);
  const stat = (pick: (m: BacktestResult["metrics"]) => number) => {
    const vals = ok.map((r) => pick(r.metrics));
    if (!vals.length) return { mean: 0, min: 0, max: 0, std: 0, positive: 0 };
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const std = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, vals.length - 1));
    return {
      mean: Math.round(mean * 1e4) / 1e4,
      min: Math.round(Math.min(...vals) * 1e4) / 1e4,
      max: Math.round(Math.max(...vals) * 1e4) / 1e4,
      std: Math.round(std * 1e4) / 1e4,
      positive: vals.filter((v) => v > 0).length,
    };
  };

  return NextResponse.json({
    mode,
    rows,
    summary: {
      sharpe: stat((m) => m.sharpe),
      ir: stat((m) => m.ir),
      irPerSqrtTvr: stat((m) => m.irPerSqrtTvr),
      totalReturn: stat((m) => m.totalReturn),
      icMean: stat((m) => m.icMean),
      turnover: stat((m) => m.turnoverDaily),
      maxDrawdown: stat((m) => m.maxDrawdown),
      fitness: stat((m) => m.fitness),
    },
    durationMs: Date.now() - started,
  });
}
