"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AlphaEditor, { EditorVariable } from "@/editor/AlphaEditor";
import ConfigPanel from "./ConfigPanel";
import Dashboard from "./Dashboard";
import { api, fmt, type AlphaRow, type BacktestConfig, type DatasetRow, type OperatorDoc, type RegistryItem, type RunResponse, type ValidationResult } from "@/api/client";
import { Badge, Button, Card, Empty, Spinner, inputCls } from "./ui";

const DEFAULT_FORMULA = `# Short-term reversal, industry-neutralised and scaled to unit gross.
# Ctrl/Cmd+Enter runs the backtest.
reversal = -ts_mean(ret1, 5)
alpha = cs_scale(cs_indneut(reversal, industry))
`;

const EXAMPLES: { name: string; formula: string }[] = [
  { name: "Reversal (industry-neutral)", formula: DEFAULT_FORMULA },
  { name: "Momentum 12-1", formula: `# 12-month momentum skipping the most recent month\nmom = ts_delay(ret20, 20) + ts_delay(ret20, 40) + ts_delay(ret20, 60) + ts_delay(ret20, 80) + ts_delay(ret20, 100) + ts_delay(ret20, 120) + ts_delay(ret20, 140) + ts_delay(ret20, 160) + ts_delay(ret20, 180) + ts_delay(ret20, 200) + ts_delay(ret20, 220)\nalpha = cs_rank(mom) - 0.5\n` },
  { name: "Volume-scaled reversal", formula: `adv = ts_mean(volume, 20)\nvol_ratio = volume / adv\nrev = -ts_sum(ret1, 3)\nalpha = cs_zscore(cs_winsor(rev * vol_ratio, 3))\n` },
  { name: "Low volatility", formula: `vol = ts_std(ret1, 60)\nalpha = cs_factorneut(-cs_rank(vol), log(mktcap))\n` },
  { name: "Earnings yield (size-neutral)", formula: `ey = ts_fill(earnings_yield, 90)\nalpha = cs_indneut(cs_rank(ey), sector)\n` },
];

export default function Workspace() {
  const router = useRouter();
  const search = useSearchParams();
  const [operators, setOperators] = useState<OperatorDoc[]>([]);
  const [metricDefs, setMetricDefs] = useState<Record<string, { label: string; unit: string; definition: string }>>({});
  const [datasets, setDatasets] = useState<DatasetRow[]>([]);
  const [datasetId, setDatasetId] = useState<string>("");
  const [registry, setRegistry] = useState<RegistryItem[]>([]);
  const [config, setConfig] = useState<BacktestConfig | null>(null);
  const [formula, setFormula] = useState(DEFAULT_FORMULA);
  const [alphaName, setAlphaName] = useState("Reversal 5d (indneut)");
  const [alpha, setAlpha] = useState<AlphaRow | null>(null);
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [response, setResponse] = useState<RunResponse | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    (async () => {
      const [ops, cfg, ds] = await Promise.all([api.operators(), api.config(), api.datasets()]);
      setOperators(ops.operators);
      setMetricDefs(ops.metricDefinitions);
      setDatasets(ds.datasets);
      const initialDataset = ds.datasets.find((d) => d.id === "real_us_equities_2009_2021") ?? ds.datasets[0];
      const initialBenchmark = initialDataset?.fields?.includes("ret1_spy") ? "ret1_spy" : initialDataset?.fields?.includes("ret1_spx") ? "ret1_spx" : "none";
      setConfig({ ...cfg.defaults, benchmark: initialBenchmark });
      setDatasetId(initialDataset?.id ?? "");
      const alphaId = search.get("alpha");
      if (alphaId) {
        const a = await api.alpha(Number(alphaId));
        setAlpha(a.alpha);
        setFormula(a.alpha.formula);
        setAlphaName(a.alpha.name);
      }
    })().catch((e) => setFlash(String(e.message ?? e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!datasetId) return;
    api.registry({ datasetId }).then((r) => setRegistry(r.items)).catch(() => {});
  }, [datasetId]);

  const dataset = datasets.find((d) => d.id === datasetId) ?? null;
  const datasetFields = useMemo(() => dataset?.fields ?? [], [dataset]);

  const editorVars: EditorVariable[] = useMemo(() => {
    const regNames = new Set(registry.map((r) => r.name));
    const vars: EditorVariable[] = registry.map((r) => ({ name: r.name, description: r.description, loaded: r.loaded, category: r.category, type: r.type }));
    for (const f of datasetFields) if (!regNames.has(f)) vars.push({ name: f, description: "Dataset field (not in descriptor registry)", loaded: true });
    return vars;
  }, [registry, datasetFields]);

  // Live validation (debounced)
  useEffect(() => {
    if (!datasetId) return;
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => {
      api.validate(formula, datasetId).then(setValidation).catch(() => {});
    }, 350);
    return () => {
      if (debounce.current) clearTimeout(debounce.current);
    };
  }, [formula, datasetId]);

  const run = useCallback(
    async (save = true) => {
      if (!config || !datasetId || running) return;
      setRunning(true);
      setFlash(null);
      try {
        const res = await api.run({ formula, datasetId, config, alphaId: alpha?.id ?? null, alphaName, formulaVersion: alpha && alpha.formula === formula ? alpha.currentVersion : null, save });
        setResponse(res);
        if (res.validation) setValidation(res.validation);
        if (res.ok && res.experimentId) setFlash(`Saved experiment #${res.experimentId} in ${res.durationMs} ms`);
      } catch (e) {
        setFlash(String((e as Error).message));
      } finally {
        setRunning(false);
      }
    },
    [config, datasetId, running, formula, alpha, alphaName],
  );

  const saveAlpha = async () => {
    setSaving(true);
    try {
      if (alpha) {
        const r = await api.updateAlpha(alpha.id, { name: alphaName, formula });
        setAlpha(r.alpha);
        setFlash(`Saved ${r.alpha.name} as v${r.alpha.currentVersion}`);
      } else {
        const r = await api.createAlpha({ name: alphaName, formula });
        setAlpha(r.alpha);
        router.replace(`/?alpha=${r.alpha.id}`);
        setFlash(`Created alpha #${r.alpha.id}`);
      }
    } catch (e) {
      setFlash(String((e as Error).message));
    } finally {
      setSaving(false);
    }
  };

  const duplicate = async () => {
    if (!alpha) return;
    const r = await api.duplicateAlpha(alpha.id);
    setAlpha(r.alpha);
    setAlphaName(r.alpha.name);
    router.replace(`/?alpha=${r.alpha.id}`);
    setFlash(`Duplicated as #${r.alpha.id}`);
  };

  const errors = validation?.diagnostics.filter((d) => d.severity === "error") ?? [];
  const warnings = validation?.diagnostics.filter((d) => d.severity === "warning") ?? [];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Card
          title={
            <div className="flex items-center gap-2">
              <span>Alpha formula</span>
              {alpha && <Badge tone="info">#{alpha.id} · v{alpha.currentVersion}{alpha.formula !== formula ? " · modified" : ""}</Badge>}
              {validation && (validation.ok ? <Badge tone="good">valid</Badge> : <Badge tone="bad">{errors.length} error(s)</Badge>)}
            </div>
          }
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <select className="rounded-md border border-slate-300 px-2 py-1 text-xs" value="" onChange={(e) => { const ex = EXAMPLES.find((x) => x.name === e.target.value); if (ex) { setFormula(ex.formula); setAlphaName(ex.name); setAlpha(null); router.replace("/"); } }}>
                <option value="">Load example…</option>
                {EXAMPLES.map((x) => (
                  <option key={x.name} value={x.name}>
                    {x.name}
                  </option>
                ))}
              </select>
              <Button variant="secondary" onClick={() => { setAlpha(null); setFormula("alpha = \n"); setAlphaName("Untitled alpha"); setResponse(null); router.replace("/"); }}>
                New
              </Button>
            </div>
          }
        >
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <input className={`${inputCls} max-w-xs`} value={alphaName} onChange={(e) => setAlphaName(e.target.value)} placeholder="Alpha name" />
            <Button variant="secondary" onClick={saveAlpha} disabled={saving || !formula.trim()}>
              {saving ? <Spinner /> : null} {alpha ? (alpha.formula !== formula ? "Save new version" : "Save") : "Save alpha"}
            </Button>
            {alpha && (
              <Button variant="ghost" onClick={duplicate}>
                Duplicate
              </Button>
            )}
            {alpha && (
              <a className="text-xs text-indigo-600 hover:underline" href={`/alphas?open=${alpha.id}`}>
                versions ({alpha.versions?.length ?? alpha.currentVersion})
              </a>
            )}
          </div>
          <AlphaEditor value={formula} onChange={setFormula} operators={operators} variables={editorVars} diagnostics={validation?.diagnostics ?? []} height={300} onRun={() => run(true)} />
          <div className="mt-2 space-y-1">
            {errors.map((d, i) => (
              <div key={i} className="rounded border border-rose-200 bg-rose-50 px-2 py-1 text-xs text-rose-800">
                <b>Error</b>
                {d.pos ? ` (line ${d.pos.line}, col ${d.pos.column})` : ""}: {d.message}
              </div>
            ))}
            {warnings.map((d, i) => (
              <div key={i} className="rounded border border-amber-200 bg-amber-50 px-2 py-1 text-xs text-amber-800">
                <b>Warning</b>
                {d.pos ? ` (line ${d.pos.line})` : ""}: {d.message}
              </div>
            ))}
            {validation?.ok && (
              <div className="text-xs text-slate-500">
                Signal: <b>{validation.outputName}</b> · reads {validation.referencedFields.join(", ") || "—"} · intermediates {validation.intermediates.join(", ") || "—"}
              </div>
            )}
          </div>
        </Card>

        <Card
          title="Backtest configuration"
          subtitle={dataset ? `${dataset.name} · ${dataset.numSecurities} names · ${dataset.numDates} days${dataset.metadata?.backtestable === false ? " · context-only (no return series)" : ""}` : "Select a dataset"}
          actions={
            <Button onClick={() => run(true)} disabled={running || !config || !datasetId || dataset?.metadata?.backtestable === false || (validation !== null && !validation.ok)} title="Ctrl/Cmd+Enter">
              {running ? <Spinner /> : "▶"} Run & save
            </Button>
          }
        >
          <div className="mb-3">
            <label className="block text-xs">
              <span className="mb-1 block font-medium text-slate-600">Dataset</span>
              <select
                className={inputCls}
                value={datasetId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  const nextDataset = datasets.find((d) => d.id === nextId);
                  const benchmark = nextDataset?.fields?.includes("ret1_spy") ? "ret1_spy" : nextDataset?.fields?.includes("ret1_spx") ? "ret1_spx" : "none";
                  setDatasetId(nextId);
                  setConfig((current) => (current ? { ...current, benchmark } : current));
                  setResponse(null);
                }}
              >
                {datasets.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.startDate} → {d.endDate})
                  </option>
                ))}
              </select>
            </label>
            {dataset?.metadata?.backtestable === false && (
              <p className="mt-1 rounded border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] text-amber-900">
                This FRED panel is context-only: observations are revised and not point-in-time; it has no asset returns, so portfolio backtests are disabled. Use point-in-time releases before joining macro data to a tradable dataset.
              </p>
            )}
          </div>
          {config && <ConfigPanel config={config} onChange={setConfig} datasetFields={datasetFields} datasetRange={dataset ? { start: dataset.startDate ?? "", end: dataset.endDate ?? "" } : null} />}
          <div className="mt-3 flex gap-2">
            <Button variant="secondary" onClick={() => run(false)} disabled={running || !config || dataset?.metadata?.backtestable === false}>
              Run without saving
            </Button>
          </div>
        </Card>
      </div>

      {flash && <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">{flash}</div>}

      {response && !response.ok && response.error && (
        <Card title="Run failed">
          <div className="rounded border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            <b className="capitalize">{response.error.phase} error</b>
            {response.error.pos && typeof response.error.pos === "object" && "line" in (response.error.pos as object) ? ` at line ${(response.error.pos as { line: number }).line}` : ""}: {response.error.message}
          </div>
        </Card>
      )}

      {response?.ok && response.result && response.signal && (
        <>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <Badge tone="good">Run OK · {response.durationMs} ms</Badge>
            {response.experimentId && (
              <a className="text-indigo-600 hover:underline" href={`/experiments/${response.experimentId}`}>
                experiment #{response.experimentId}
              </a>
            )}
            <span>
              Signal coverage {fmt.pct(response.signal.coverage, 1)} · missing {fmt.pct(response.signal.missingPct, 1)} · warm-up {response.signal.warmupDays}d
            </span>
          </div>
          <Dashboard result={response.result} config={response.config} metricDefinitions={metricDefs} />
        </>
      )}
      {!response && <Empty>Write a formula, configure the portfolio, and press Run (or Ctrl/Cmd+Enter) to backtest it against the selected dataset.</Empty>}
    </div>
  );
}
