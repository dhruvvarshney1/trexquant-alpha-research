"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { BacktestConfig, BacktestResult } from "@/lib/engine/backtest";
import {
  CONFIG_LIMITS,
  DEFAULT_CONFIG,
  EXAMPLE_IDEAS,
  NEUTRALIZATION_LABELS,
  NEUTRALIZATIONS,
  PORTFOLIO_LABELS,
  PORTFOLIOS,
  UNIVERSE_PRESETS,
} from "@/lib/config-meta";
import type { VariableRecord } from "@/lib/store";
import { ExpressionEditor, type Completion, type EditorHandle } from "./ExpressionEditor";
import type { Reference } from "@/lib/alpha-library";
import { DataBanner } from "./DataBanner";
import { ResultsPanel } from "./ResultsPanel";
import { SweepPanel } from "./SweepPanel";
import { Badge, Button, Field, Panel, cx, fmtCompact, inputClass, selectClass } from "./ui";

type OperatorMeta = {
  name: string;
  aliases: string[];
  signature: string;
  category: string;
  description: string;
  example: string;
  minArgs: number;
  maxArgs: number;
};

export function LabClient({
  initialExpression = "",
  initialConfig,
  alphaId = null,
  initialName = "",
  initialHypothesis = "",
  initialTags = "",
  initialNotes = "",
  reference = null,
}: {
  initialExpression?: string;
  initialConfig?: Partial<BacktestConfig>;
  alphaId?: string | null;
  initialName?: string;
  initialHypothesis?: string;
  initialTags?: string;
  initialNotes?: string;
  reference?: Reference | null;
}) {
  const [expression, setExpression] = useState(initialExpression || EXAMPLE_IDEAS[0].expression);
  const [config, setConfig] = useState<BacktestConfig>({ ...DEFAULT_CONFIG, ...(initialConfig ?? {}) });
  const [name, setName] = useState(initialName);
  const [hypothesis, setHypothesis] = useState(initialHypothesis);
  const [tags, setTags] = useState(initialTags);
  const [notes, setNotes] = useState(initialNotes);
  const [result, setResult] = useState<BacktestResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [savedAlphaId, setSavedAlphaId] = useState<string | null>(alphaId);
  const [savedRunId, setSavedRunId] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [variables, setVariables] = useState<VariableRecord[]>([]);
  const [operators, setOperators] = useState<OperatorMeta[]>([]);
  const [pickerQuery, setPickerQuery] = useState("");
  const [pickerDataset, setPickerDataset] = useState("all");
  const [history, setHistory] = useState<{ id: string; label: string; sharpe: number }[]>([]);
  const editorRef = useRef<EditorHandle>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([fetch("/api/variables").then((r) => r.json()), fetch("/api/operators").then((r) => r.json())])
      .then(([v, o]) => {
        if (!alive) return;
        setVariables(v.variables ?? []);
        setOperators(o.operators ?? []);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!savedAlphaId) return;
    fetch(`/api/runs?alphaId=${savedAlphaId}&limit=8`)
      .then((r) => r.json())
      .then((d) =>
        setHistory(
          (d.runs ?? []).map((r: { id: string; createdAt: string; metrics: { sharpe: number } }) => ({
            id: r.id,
            label: new Date(r.createdAt).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }),
            sharpe: r.metrics?.sharpe ?? 0,
          })),
        ),
      )
      .catch(() => undefined);
  }, [savedAlphaId, savedRunId]);

  const completions = useMemo<Completion[]>(
    () => [
      ...operators.map((o) => ({
        label: o.name,
        kind: "operator" as const,
        detail: `${o.signature} — ${o.description}`,
        insert: o.minArgs > 0 ? `${o.name}(` : `${o.name}()`,
      })),
      ...variables.map((v) => ({
        label: v.name,
        kind: "variable" as const,
        detail: `${v.dataset} · ${v.category} · ${v.label}`,
      })),
    ],
    [operators, variables],
  );

  const run = useCallback(async () => {
    setBusy(true);
    setDirty(false);
    try {
      const res = await fetch("/api/backtest", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ expression, config }),
      });
      const json = await res.json();
      if (json?.result) {
        setResult(json.result);
        setSavedRunId(json.runId ?? null);
      } else {
        setResult({ ok: false, error: { message: json?.error ?? "request failed", pos: 0, snippet: expression.slice(0, 64) } } as BacktestResult);
      }
    } catch (err) {
      setResult({
        ok: false,
        error: { message: err instanceof Error ? err.message : "network error", pos: 0, snippet: expression.slice(0, 64) },
      } as BacktestResult);
    } finally {
      setBusy(false);
    }
  }, [expression, config]);

  const save = useCallback(async () => {
    setBusy(true);
    try {
      let id = savedAlphaId;
      if (!id) {
        const created = await fetch("/api/alphas", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ name: name || expression.slice(0, 48), expression, config, hypothesis, tags, notes, status: "research" }),
        }).then((r) => r.json());
        id = created?.alpha?.id ?? null;
        setSavedAlphaId(id);
      }
      const res = await fetch("/api/backtest", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ expression, config, save: true, alphaId: id, name: name || undefined, hypothesis, tags, notes }),
      }).then((r) => r.json());
      if (res?.result) {
        setResult(res.result);
        setSavedRunId(res.runId ?? null);
      }
      if (!name) setName(res?.result?.expression?.slice(0, 48) ?? "");
    } finally {
      setBusy(false);
    }
  }, [savedAlphaId, name, expression, config, hypothesis, tags, notes]);

  const datasets = useMemo(() => ["all", ...new Set(variables.map((v) => v.dataset))], [variables]);
  const filteredVars = useMemo(() => {
    const q = pickerQuery.toLowerCase();
    return variables
      .filter((v) => (pickerDataset === "all" ? true : v.dataset === pickerDataset))
      .filter((v) => (q ? v.name.includes(q) || v.label.toLowerCase().includes(q) || v.description.toLowerCase().includes(q) : true))
      .slice(0, 90);
  }, [variables, pickerQuery, pickerDataset]);

  const patch = (p: Partial<BacktestConfig>) => {
    setConfig((c) => ({ ...c, ...p }));
    setDirty(true);
  };

  return (
    <div className="space-y-4">
      <DataBanner />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4">
          <Panel
            pad={false}
            title={
              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={name}
                  onChange={(e) => { setName(e.target.value); setDirty(true); }}
                  placeholder={savedAlphaId ? "alpha name" : "name this alpha (optional)"}
                  className="w-64 rounded border border-transparent bg-transparent px-1 py-0.5 text-[13px] font-semibold text-mist-100 outline-none transition placeholder:font-normal placeholder:text-mist-600 placeholder:text-mist-500/60 focus:border-white/10 focus:bg-ink-850"
                />
                {savedAlphaId && <Badge tone="teal">library · {savedAlphaId.slice(0, 8)}</Badge>}
                {dirty && <Badge tone="amber">unsaved</Badge>}
              </div>
            }
            subtitle="expression → simulated vector panel → portfolio → statistics"
            right={
              <div className="flex items-center gap-2">
                <Button onClick={run} variant="primary" disabled={busy}>
                  {busy ? "simulating…" : "▶ run backtest"}
                </Button>
                <Button onClick={save} variant="ghost" disabled={busy}>
                  {savedAlphaId ? "save run" : "save alpha"}
                </Button>
                {savedAlphaId && (
                  <Link href={`/alphas/${savedAlphaId}`} className="rounded-md border border-white/10 px-2.5 py-2 text-[12px] text-mist-400 transition hover:text-flare-300">
                    open ↗
                  </Link>
                )}
              </div>
            }
          >
            <div className="space-y-3 p-4">
              <ExpressionEditor
                ref={editorRef}
                value={expression}
                onChange={(v) => { setExpression(v); setDirty(true); }}
                onSubmit={run}
                completions={completions}
                error={result && !result.ok ? result.error ?? null : null}
                busy={busy}
                rows={13}
              />
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-mist-500">starter ideas</span>
                {EXAMPLE_IDEAS.map((ex) => (
                  <button
                    key={ex.label}
                    onClick={() => { setExpression(ex.expression); setDirty(true); }}
                    className="rounded border border-white/8 bg-white/3 px-2 py-0.5 text-[11px] text-mist-300 transition hover:border-flare-500/40 hover:text-flare-300"
                  >
                    {ex.label}
                  </button>
                ))}
              </div>
              <input
                value={hypothesis}
                onChange={(e) => { setHypothesis(e.target.value); setDirty(true); }}
                placeholder="hypothesis — what economic behaviour are you betting on?"
                className={inputClass}
              />
            </div>
          </Panel>

          <ResultsPanel result={result} busy={busy} saved={false} reference={reference} />

          {(!result || result.ok) && <SweepPanel expression={expression} config={config} />}

          {!result && (
            <Panel title="No run yet" subtitle="press ▶ run backtest or ⌘/ctrl + ⏎">
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { k: "1", t: "Write an expression", d: "Any descriptor from the catalogue plus the operator set. Unknown names are underlined in red as you type." },
                  { k: "2", t: "Pick simulation settings", d: "Universe size, history length, neutralisation, decay, rebalance cadence, quantiles and trading costs." },
                  { k: "3", t: "Read the diagnostics", d: "Equity vs universe, drawdown, IC series, quantile monotonicity, monthly heatmap and the last simulated book." },
                ].map((s) => (
                  <div key={s.k} className="rounded-md border border-white/6 bg-ink-850/60 p-3">
                    <div className="num text-lg text-flare-400">{s.k}</div>
                    <div className="mt-1 text-[12px] font-semibold text-mist-100">{s.t}</div>
                    <p className="mt-1 text-[11px] leading-relaxed text-mist-500">{s.d}</p>
                  </div>
                ))}
              </div>
            </Panel>
          )}
        </div>

        <div className="space-y-4">
          <Panel title="Simulation settings" subtitle="delay-1 execution · 252-day annualisation">
            <div className="grid grid-cols-2 gap-3">
              <Field label="universe" hint={config.stocks >= 2000 ? "slow" : undefined}>
                <div className="flex gap-1">
                  <select className={selectClass} value={config.stocks} onChange={(e) => patch({ stocks: Number(e.target.value) })}>
                    {CONFIG_LIMITS.stocks.map((v) => <option key={v} value={v}>{v} names</option>)}
                  </select>
                </div>
              </Field>
              <div className="col-span-2 -mt-1">
                <div className="flex flex-wrap gap-1">
                  {UNIVERSE_PRESETS.map((u) => (
                    <button
                      key={u.stocks}
                      onClick={() => patch({ stocks: u.stocks })}
                      title={u.note}
                      className={cx(
                        "rounded border px-1.5 py-0.5 font-mono text-[9.5px] transition",
                        config.stocks === u.stocks ? "border-flare-500/50 bg-flare-500/12 text-flare-300" : "border-white/8 bg-white/3 text-mist-500 hover:text-mist-200",
                      )}
                    >
                      {u.label}
                    </button>
                  ))}
                </div>
              </div>
              <Field label="history">
                <select className={selectClass} value={config.days} onChange={(e) => patch({ days: Number(e.target.value) })}>
                  {CONFIG_LIMITS.days.map((v) => <option key={v} value={v}>{v} days</option>)}
                </select>
              </Field>
              <Field label="portfolio">
                <select className={selectClass} value={config.portfolio} onChange={(e) => patch({ portfolio: e.target.value as BacktestConfig["portfolio"] })}>
                  {PORTFOLIOS.map((v) => <option key={v} value={v}>{PORTFOLIO_LABELS[v]}</option>)}
                </select>
              </Field>
              <Field label="neutralisation">
                <select className={selectClass} value={config.neutralization} onChange={(e) => patch({ neutralization: e.target.value as BacktestConfig["neutralization"] })}>
                  {NEUTRALIZATIONS.map((v) => <option key={v} value={v}>{NEUTRALIZATION_LABELS[v]}</option>)}
                </select>
              </Field>
              <Field label="quantiles">
                <select className={selectClass} value={config.quantiles} onChange={(e) => patch({ quantiles: Number(e.target.value) })}>
                  {CONFIG_LIMITS.quantiles.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </Field>
              <Field label="rebalance (days)">
                <select className={selectClass} value={config.rebalance} onChange={(e) => patch({ rebalance: Number(e.target.value) })}>
                  {CONFIG_LIMITS.rebalance.map((v) => <option key={v} value={v}>{v === 1 ? "daily" : v === 5 ? "weekly (5)" : v === 21 ? "monthly (21)" : v === 63 ? "quarterly (63)" : `${v}`}</option>)}
                </select>
              </Field>
              <Field label="decay (days)">
                <select className={selectClass} value={config.decay} onChange={(e) => patch({ decay: Number(e.target.value) })}>
                  {CONFIG_LIMITS.decay.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </Field>
              <Field label="cost (bps / side)">
                <select className={selectClass} value={config.costBps} onChange={(e) => patch({ costBps: Number(e.target.value) })}>
                  {CONFIG_LIMITS.costBps.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </Field>
              <Field label="truncation" hint="max |weight|">
                <select className={selectClass} value={config.truncation} onChange={(e) => patch({ truncation: Number(e.target.value) })}>
                  {CONFIG_LIMITS.truncation.map((v) => <option key={v} value={v}>{v === 0 ? "off" : `${(v * 100).toFixed(0)}%`}</option>)}
                </select>
              </Field>
              <Field label="seed" hint="reproducible">
                <div className="flex gap-1">
                  <input className={inputClass} type="number" value={config.seed} onChange={(e) => patch({ seed: Number(e.target.value) })} />
                  <Button size="sm" variant="ghost" onClick={() => patch({ seed: Math.floor(Math.random() * 900000) + 1000 })} title="random seed">
                    ⤨
                  </Button>
                </div>
              </Field>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-white/6 pt-2">
              <span className="font-mono text-[10px] text-mist-500">
                panel ≈ {fmtCompact(config.stocks * config.days)} cells · {variables.length} descriptors available
              </span>
              <Button size="sm" variant="subtle" onClick={() => { setConfig({ ...DEFAULT_CONFIG }); setDirty(true); }}>
                reset
              </Button>
            </div>
          </Panel>

          {history.length > 0 && (
            <Panel title="Run history" subtitle={`last ${history.length} runs of this alpha`}>
              <div className="space-y-1">
                {history.map((h) => (
                  <Link key={h.id} href={`/alphas/${savedAlphaId}?run=${h.id}`} className="flex items-center justify-between rounded px-2 py-1 text-[11px] transition hover:bg-white/4">
                    <span className="font-mono text-mist-400">{h.label}</span>
                    <span className={cx("num", h.sharpe >= 0 ? "text-pos" : "text-neg")}>{h.sharpe.toFixed(2)}</span>
                  </Link>
                ))}
              </div>
            </Panel>
          )}

          <Panel
            title="Descriptor picker"
            subtitle={`${filteredVars.length} of ${variables.length} shown · click to insert`}
            right={<Badge tone="slate">2D · 1D</Badge>}
          >
            <div className="space-y-2">
              <input value={pickerQuery} onChange={(e) => setPickerQuery(e.target.value)} placeholder="search descriptors…" className={inputClass} />
              <select value={pickerDataset} onChange={(e) => setPickerDataset(e.target.value)} className={selectClass}>
                {datasets.map((d) => <option key={d} value={d}>{d === "all" ? "all datasets" : d}</option>)}
              </select>
              <div className="max-h-[420px] space-y-0.5 overflow-auto pr-1">
                {filteredVars.map((v) => (
                  <button
                    key={`${v.dataset}:${v.name}`}
                    onClick={() => editorRef.current?.insert(v.name)}
                    className="group block w-full rounded px-2 py-1 text-left transition hover:bg-flare-500/10"
                    title={v.description}
                  >
                    <span className="num block truncate text-[11.5px] text-mist-200 group-hover:text-flare-300">{v.name}</span>
                    <span className="flex items-center gap-1.5 font-mono text-[9.5px] text-mist-500">
                      <span className={cx("rounded px-1", v.category === "Technical" ? "bg-info/10 text-info" : v.category === "Fundamental" ? "bg-warn/10 text-warn" : v.category === "Macro" ? "bg-pos/10 text-pos" : "bg-white/5 text-mist-400")}>
                        {v.category}
                      </span>
                      <span className="truncate">{v.dataset.replace("GROUP_", "")}</span>
                      <span className="ml-auto shrink-0">{v.dimension}</span>
                    </span>
                  </button>
                ))}
                {!filteredVars.length && <p className="px-2 py-6 text-center text-[11px] text-mist-500">no descriptor matches “{pickerQuery}”</p>}
              </div>
            </div>
          </Panel>

          <Panel title="Operator cheatsheet" subtitle="click to insert">
            <div className="flex flex-wrap gap-1">
              {operators.slice(0, 60).map((o) => (
                <button
                  key={o.name}
                  onClick={() => editorRef.current?.insert(o.minArgs > 0 ? `${o.name}(` : `${o.name}()`)}
                  title={`${o.signature} — ${o.description}`}
                  className="num rounded border border-white/8 bg-white/3 px-1.5 py-0.5 text-[10.5px] text-mist-300 transition hover:border-flare-500/40 hover:text-flare-300"
                >
                  {o.name}
                </button>
              ))}
            </div>
            <Link href="/docs" className="mt-3 inline-block font-mono text-[11px] text-flare-400 hover:underline">
              full operator reference →
            </Link>
          </Panel>
        </div>
      </div>
    </div>
  );
}
