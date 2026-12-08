"use client";

import { useState } from "react";
import type { BacktestConfig, Metrics } from "@/lib/engine/backtest";
import { SWEEP_MODES, type SweepMode } from "@/lib/config-meta";
import { BarChart, Sparkline } from "./charts";
import { Badge, Button, Panel, Stat, cx, fmt, fmtPct, selectClass, signClass } from "./ui";

type SweepRow = {
  label: string;
  ok: boolean;
  error: string | null;
  config: BacktestConfig;
  metrics: Metrics;
  equity: number[];
  dates: string[];
  quantiles: number[];
};

type Stat5 = { mean: number; min: number; max: number; std: number; positive: number };

type SweepResponse = {
  mode: SweepMode;
  rows: SweepRow[];
  summary: {
    sharpe: Stat5;
    ir: Stat5;
    irPerSqrtTvr: Stat5;
    totalReturn: Stat5;
    icMean: Stat5;
    turnover: Stat5;
    maxDrawdown: Stat5;
    fitness: Stat5;
  };
  durationMs: number;
};

type BarMetric = "sharpe" | "ir" | "irPerSqrtTvr" | "totalReturn";

const BAR_METRICS: { id: BarMetric; label: string; digits: number; suffix: string }[] = [
  { id: "sharpe", label: "sharpe", digits: 2, suffix: "" },
  { id: "ir", label: "IR", digits: 2, suffix: "" },
  { id: "irPerSqrtTvr", label: "IR / √TVR", digits: 3, suffix: "" },
  { id: "totalReturn", label: "return", digits: 1, suffix: "%" },
];

function verdict(mode: SweepMode, s: SweepResponse["summary"], rows: SweepRow[]): { tone: "green" | "amber" | "red"; text: string } {
  const ok = rows.filter((r) => r.ok).length;
  if (!ok) return { tone: "red", text: "No variation produced a usable portfolio — fix the expression first." };
  const consistency = s.sharpe.positive / ok;
  const stability = s.sharpe.std / Math.max(0.01, Math.abs(s.sharpe.mean));
  if (mode === "seed") {
    if (consistency >= 0.8 && stability < 1)
      return { tone: "green", text: `${s.sharpe.positive}/${ok} simulated market paths are profitable with Sharpe ${fmt(s.sharpe.mean)} ± ${fmt(s.sharpe.std)} — the edge is a property of the signal, not of one path.` };
    if (consistency >= 0.5)
      return { tone: "amber", text: `${s.sharpe.positive}/${ok} paths profitable, Sharpe dispersion ±${fmt(s.sharpe.std)} — real but fragile; expect large year-to-year swings.` };
    return { tone: "red", text: `Only ${s.sharpe.positive}/${ok} paths are profitable — this is indistinguishable from noise. Do not trust the single-run Sharpe.` };
  }
  if (mode === "cost") {
    const last = rows[rows.length - 1];
    return last && last.metrics.sharpe > 0
      ? { tone: "green", text: `Still profitable at ${last.config.costBps} bps per side (Sharpe ${fmt(last.metrics.sharpe)}); the edge survives realistic frictions.` }
      : { tone: "red", text: `The alpha turns unprofitable before ${last?.config.costBps ?? 0} bps per side — it is a cost story, not an edge.` };
  }
  if (mode === "quantiles") {
    const q = rows.map((r) => r.metrics.longShortSpread);
    const monotone = q.every((v, i) => i === 0 || v >= q[i - 1]);
    return monotone
      ? { tone: "green", text: "Long/short spread widens as buckets get finer — the signal orders the whole cross-section." }
      : { tone: "amber", text: "Spread does not scale with bucket count — the information may sit only in the extreme quantiles." };
  }
  if (consistency >= 0.8) return { tone: "green", text: `Sharpe stays positive in ${s.sharpe.positive}/${ok} settings (mean ${fmt(s.sharpe.mean)}, range ${fmt(s.sharpe.min)} … ${fmt(s.sharpe.max)}) — robust to this knob.` };
  if (consistency >= 0.5) return { tone: "amber", text: `Sharpe flips sign in some settings (${fmt(s.sharpe.min)} … ${fmt(s.sharpe.max)}) — the result depends on this parameter choice.` };
  return { tone: "red", text: `Only ${s.sharpe.positive}/${ok} settings are profitable — the single-run result was parameter luck.` };
}

export function SweepPanel({ expression, config }: { expression: string; config: BacktestConfig }) {
  const [mode, setMode] = useState<SweepMode>("seed");
  const [data, setData] = useState<SweepResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [barMetric, setBarMetric] = useState<BarMetric>("sharpe");

  const run = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/sweep", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ expression, config, mode }),
      });
      const json = await res.json();
      if (json?.rows) setData(json as SweepResponse);
      else setError(json?.error ?? "sweep failed");
    } catch (err) {
      setError(err instanceof Error ? err.message : "network error");
    } finally {
      setBusy(false);
    }
  };

  const hint = SWEEP_MODES.find((m) => m.id === mode)?.hint;

  return (
    <Panel
      title="Robustness sweep"
      subtitle={hint}
      right={
        <div className="flex items-center gap-2">
          <select value={mode} onChange={(e) => setMode(e.target.value as SweepMode)} className={cx(selectClass, "w-44")}>
            {SWEEP_MODES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
          <Button size="sm" variant={busy ? "ghost" : "primary"} onClick={run} disabled={busy || !expression.trim()}>
            {busy ? "sweeping…" : "run sweep"}
          </Button>
        </div>
      }
    >
      {error && <p className="text-[12px] text-neg">{error}</p>}
      {!data && !busy && !error && (
        <p className="text-[12px] leading-relaxed text-mist-500">
          One backtest tells you what happened on one set of parameters and one market path. A sweep re-runs the same expression across
          independent simulations (or a parameter ladder) so you can separate a real signal from parameter luck. Runs server-side, typically a
          few seconds.
        </p>
      )}
      {busy && !data && (
        <div className="space-y-2">
          <div className="relative h-0.5 overflow-hidden bg-white/5 sweep" />
          <p className="font-mono text-[11px] text-mist-500">simulating {mode} variations…</p>
        </div>
      )}
      {data && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-8">
            <Stat label="sharpe mean" value={fmt(data.summary.sharpe.mean)} tone={data.summary.sharpe.mean >= 0.5 ? "pos" : data.summary.sharpe.mean < 0 ? "neg" : "neutral"} sub={`± ${fmt(data.summary.sharpe.mean === 0 ? 0 : data.summary.sharpe.std)}`} />
            <Stat label="positive runs" value={`${data.summary.sharpe.positive}/${data.rows.length}`} tone={data.summary.sharpe.positive === data.rows.length ? "pos" : "neutral"} sub={`range ${fmt(data.summary.sharpe.min)} … ${fmt(data.summary.sharpe.max)}`} />
            <Stat label="IR mean" value={fmt(data.summary.ir.mean)} tone={data.summary.ir.mean >= 0.3 ? "pos" : data.summary.ir.mean < 0 ? "neg" : "neutral"} sub={`± ${fmt(data.summary.ir.std)} · ${data.summary.ir.positive}/${data.rows.length} positive`} />
            <Stat label="IR / √TVR mean" value={fmt(data.summary.irPerSqrtTvr.mean, 3)} tone="accent" sub={`min ${fmt(data.summary.irPerSqrtTvr.min, 3)}`} />
            <Stat label="return mean" value={fmtPct(data.summary.totalReturn.mean, 1)} tone={data.summary.totalReturn.mean >= 0 ? "pos" : "neg"} sub={`min ${fmtPct(data.summary.totalReturn.min, 1)}`} />
            <Stat label="IC mean" value={fmt(data.summary.icMean.mean, 4)} tone={data.summary.icMean.mean >= 0 ? "pos" : "neg"} sub={`max ${fmt(data.summary.icMean.max, 4)}`} />
            <Stat label="turnover mean" value={`${fmt(data.summary.turnover.mean, 1)}%`} sub={`max ${fmt(data.summary.turnover.max, 1)}%`} />
            <Stat label="fitness mean" value={fmt(data.summary.fitness.mean)} tone="accent" sub={`${data.durationMs} ms total`} />
          </div>

          {(() => {
            const v = verdict(data.mode, data.summary, data.rows);
            return (
              <div className={cx("flex items-start gap-2 rounded-md border px-3 py-2", v.tone === "green" ? "border-pos/30 bg-pos/8" : v.tone === "amber" ? "border-warn/30 bg-warn/8" : "border-neg/30 bg-neg/8")}>
                <Badge tone={v.tone}>{v.tone === "green" ? "robust" : v.tone === "amber" ? "fragile" : "unreliable"}</Badge>
                <p className="text-[12px] leading-relaxed text-mist-200">{v.text}</p>
              </div>
            );
          })()}

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-mist-500">{BAR_METRICS.find((b) => b.id === barMetric)?.label} by variation</span>
                <span className="flex gap-1">
                  {BAR_METRICS.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => setBarMetric(b.id)}
                      className={cx(
                        "rounded border px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-wider transition",
                        barMetric === b.id ? "border-flare-500/50 bg-flare-500/12 text-flare-300" : "border-white/8 bg-white/3 text-mist-500 hover:text-mist-200",
                      )}
                    >
                      {b.label}
                    </button>
                  ))}
                </span>
              </div>
              <BarChart
                labels={data.rows.map((r) => r.label.split(" · ")[0])}
                values={data.rows.map((r) => (r.ok ? r.metrics[barMetric] : null))}
                height={150}
                yDigits={BAR_METRICS.find((b) => b.id === barMetric)?.digits ?? 2}
                ySuffix={BAR_METRICS.find((b) => b.id === barMetric)?.suffix ?? ""}
              />
            </div>
            <div className="overflow-hidden rounded-md border border-white/6">
              <table className="w-full text-[11px]">
                <thead className="bg-white/3 font-mono text-[9.5px] uppercase tracking-wider text-mist-500">
                  <tr>
                    <th className="px-2 py-1.5 text-left">variation</th>
                    <th className="px-2 py-1.5 text-right">sharpe</th>
                    <th className="px-2 py-1.5 text-right">IR</th>
                    <th className="px-2 py-1.5 text-right">IR/√TVR</th>
                    <th className="px-2 py-1.5 text-right">ret</th>
                    <th className="px-2 py-1.5 text-right">IC t</th>
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((r) => (
                    <tr key={r.label} className="border-t border-white/4">
                      <td className="px-2 py-1 font-mono text-[10.5px] text-mist-300">{r.label}</td>
                      <td className={cx("num px-2 py-1 text-right", signClass(r.metrics.sharpe))}>{r.ok ? fmt(r.metrics.sharpe) : "err"}</td>
                      <td className={cx("num px-2 py-1 text-right", signClass(r.metrics.ir))}>{r.ok ? fmt(r.metrics.ir) : "—"}</td>
                      <td className={cx("num px-2 py-1 text-right text-flare-300/90")}>{r.ok ? fmt(r.metrics.irPerSqrtTvr, 3) : "—"}</td>
                      <td className={cx("num px-2 py-1 text-right", signClass(r.metrics.totalReturn))}>{r.ok ? fmtPct(r.metrics.totalReturn, 0) : "—"}</td>
                      <td className="num px-2 py-1 text-right text-mist-400">{r.ok ? fmt(r.metrics.icTStat, 1) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {data.rows.map((r) => (
              <div key={r.label} className="rounded-md border border-white/6 bg-ink-850/50 p-2">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-mono text-[10.5px] text-mist-400">{r.label}</span>
                  <span className={cx("num text-[11px]", signClass(r.metrics.sharpe))}>{r.ok ? fmt(r.metrics.sharpe) : "—"}</span>
                </div>
                <Sparkline values={r.equity} color={r.metrics.sharpe >= 0 ? "var(--color-pos)" : "var(--color-neg)"} height={34} />
                <div className="flex justify-between font-mono text-[9.5px] text-mist-500">
                  <span>{r.ok ? `${fmtPct(r.metrics.totalReturn, 0)} · dd ${fmtPct(r.metrics.maxDrawdown, 0)}` : r.error?.slice(0, 40)}</span>
                  <span>
                    {r.ok ? `IR ${fmt(r.metrics.ir)} · tv ${fmt(r.metrics.turnoverDaily, 0)}%` : "—"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Panel>
  );
}
