"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { BacktestResult } from "@/lib/engine/backtest";
import type { AlphaRecord, RunDetail, RunSummary } from "@/lib/store";
import { LabClient } from "./LabClient";
import { ResultsPanel } from "./ResultsPanel";
import { Badge, Button, Panel, cx, fmt, fmtPct, selectClass, signClass } from "./ui";

const STATUSES = ["draft", "research", "candidate", "production", "retired"];

export function AlphaDetailClient({
  alpha,
  runs,
  initialRunId,
}: {
  alpha: AlphaRecord;
  runs: RunSummary[];
  initialRunId?: string | null;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(initialRunId ?? runs[0]?.id ?? null);
  const [detail, setDetail] = useState<RunDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(alpha.status);

  const load = async (id: string) => {
    setSelected(id);
    setLoading(true);
    try {
      const json = await fetch(`/api/runs/${id}`).then((r) => r.json());
      setDetail(json?.run ?? null);
    } finally {
      setLoading(false);
    }
  };

  // open the most recent stored run straight away so the comparison with T-RexSim is visible
  useEffect(() => {
    if (selected) void load(selected);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const patch = async (body: Record<string, unknown>) => {
    await fetch(`/api/alphas/${alpha.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    router.refresh();
  };

  const asResult = (r: RunDetail): BacktestResult => ({
    ok: r.status === "ok",
    error: r.error ? { message: r.error, pos: 0, snippet: r.expression.slice(0, 64) } : undefined,
    expression: r.expression,
    config: r.config,
    variablesUsed: r.variablesUsed,
    metrics: r.metrics,
    curves: r.curves,
    quantileReturns: r.quantileReturns,
    icSeries: r.icSeries,
    monthlyReturns: r.monthlyReturns,
    positions: r.positions,
    signal: r.signal ?? { min: 0, max: 0, mean: 0, coverage: r.metrics.signalCoverage },
    durationMs: r.durationMs,
  });

  return (
    <div className="space-y-4">
      <header className="rounded-xl border border-white/7 bg-ink-900/60 px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Link href="/alphas" className="font-mono text-[11px] text-mist-500 transition hover:text-flare-300">← library</Link>
              <span className="text-mist-600 text-mist-500">/</span>
              <h1 className="truncate text-[15px] font-semibold text-mist-100">{alpha.name}</h1>
              <button onClick={() => patch({ favorite: !alpha.favorite })} className={cx("text-[13px] transition", alpha.favorite ? "text-warn" : "text-mist-600 hover:text-warn")}>
                {alpha.favorite ? "★" : "☆"}
              </button>
            </div>
            <p className="num mt-1 truncate text-[11px] text-mist-500">{alpha.expression.split("\n").filter((l) => !l.trim().startsWith("#")).slice(-1)[0]}</p>
            {alpha.hypothesis && <p className="mt-1 max-w-3xl text-[11.5px] italic leading-relaxed text-mist-400">{alpha.hypothesis}</p>}
            {alpha.notes && <p className="mt-1 max-w-4xl whitespace-pre-line font-mono text-[10.5px] leading-relaxed text-mist-500">{alpha.notes}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select value={status} onChange={(e) => { setStatus(e.target.value); patch({ status: e.target.value }); }} className={cx(selectClass, "w-36")}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <Badge tone="slate">{alpha.runCount} runs</Badge>
            <Badge tone="teal">{alpha.tags || "untagged"}</Badge>
            <Button
              variant="danger"
              size="sm"
              onClick={async () => {
                if (!confirm("Delete this alpha and all of its runs?")) return;
                await fetch(`/api/alphas/${alpha.id}`, { method: "DELETE" });
                router.push("/alphas");
                router.refresh();
              }}
            >
              delete
            </Button>
          </div>
        </div>
      </header>

      <LabClient
        alphaId={alpha.id}
        initialExpression={alpha.expression}
        initialConfig={alpha.config}
        initialName={alpha.name}
        initialHypothesis={alpha.hypothesis}
        initialTags={alpha.tags}
        initialNotes={alpha.notes}
        reference={alpha.reference}
      />

      <Panel title="Stored runs" subtitle="every simulation persisted for this alpha" pad={false}>
        <div className="overflow-x-auto">
          <table className="w-full text-[12px]">
            <thead className="border-b border-white/7 font-mono text-[10px] uppercase tracking-[0.12em] text-mist-500">
              <tr>
                <th className="px-3 py-2 text-left">run</th>
                <th className="px-2 py-2 text-left">config</th>
                <th className="px-2 py-2 text-right">sharpe</th>
                <th className="px-2 py-2 text-right">return</th>
                <th className="px-2 py-2 text-right">max dd</th>
                <th className="px-2 py-2 text-right">IC</th>
                <th className="px-2 py-2 text-right">turnover</th>
                <th className="px-2 py-2 text-right">fitness</th>
                <th className="px-2 py-2 text-right">ms</th>
                <th className="px-3 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {runs.map((r) => (
                <tr key={r.id} className={cx("border-b border-white/4 transition last:border-0 hover:bg-white/3", selected === r.id && "bg-flare-500/8")}>
                  <td className="px-3 py-2">
                    <span className="block font-mono text-[11px] text-mist-200">{new Date(r.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
                    <span className="block font-mono text-[10px] text-mist-500">{r.id.slice(0, 8)}</span>
                  </td>
                  <td className="num px-2 py-2 text-[10.5px] text-mist-500">
                    {r.config.stocks}×{r.config.days} · Q{r.config.quantiles} · {r.config.neutralization} · d{r.config.decay} · {r.config.costBps}bp
                  </td>
                  <td className={cx("num px-2 py-2 text-right font-semibold", signClass(r.metrics.sharpe))}>{fmt(r.metrics.sharpe)}</td>
                  <td className={cx("num px-2 py-2 text-right", signClass(r.metrics.totalReturn))}>{fmtPct(r.metrics.totalReturn, 1)}</td>
                  <td className="num px-2 py-2 text-right text-neg/85">{fmtPct(r.metrics.maxDrawdown, 1)}</td>
                  <td className={cx("num px-2 py-2 text-right", signClass(r.metrics.icMean))}>{fmt(r.metrics.icMean, 4)}</td>
                  <td className="num px-2 py-2 text-right text-mist-400">{fmt(r.metrics.turnoverDaily, 1)}%</td>
                  <td className="num px-2 py-2 text-right text-flare-300">{fmt(r.metrics.fitness)}</td>
                  <td className="num px-2 py-2 text-right text-mist-500">{r.durationMs}</td>
                  <td className="px-3 py-2 text-right">
                    <button onClick={() => load(r.id)} className="rounded border border-white/10 px-2 py-1 font-mono text-[10.5px] text-mist-300 transition hover:border-flare-500/40 hover:text-flare-300">
                      {selected === r.id ? "viewing" : "view"}
                    </button>
                  </td>
                </tr>
              ))}
              {!runs.length && (
                <tr>
                  <td colSpan={10} className="px-3 py-8 text-center text-[12px] text-mist-500">no stored runs yet — run the expression above and press “save run”</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      {selected && (
        <Panel title="Archived run" subtitle={loading ? "loading…" : selected}>
          {detail ? <ResultsPanel result={asResult(detail)} reference={alpha.reference} /> : <p className="text-[12px] text-mist-500">loading stored run…</p>}
        </Panel>
      )}
    </div>
  );
}
