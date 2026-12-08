"use client";
import { useEffect, useMemo, useState } from "react";
import { api, fmt, type DatasetRow, type OperatorDoc, type RegistryItem } from "@/api/client";
import { Badge, Button, Card, Empty, Field, Spinner, inputCls } from "./ui";

type DatasetDetail = Awaited<ReturnType<typeof api.dataset>>;

export default function DataView() {
  const [datasets, setDatasets] = useState<DatasetRow[]>([]);
  const [selected, setSelected] = useState<string>("");
  const [detail, setDetail] = useState<DatasetDetail | null>(null);
  const [registry, setRegistry] = useState<{ items: RegistryItem[]; categories: string[]; duplicates: string[]; unregisteredLoaded: string[]; total: number } | null>(null);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [onlyLoaded, setOnlyLoaded] = useState(false);
  const [files, setFiles] = useState<{ name: string; sizeBytes: number; format: string }[]>([]);
  const [reg, setReg] = useState({ id: "", name: "", file: "", dateColumn: "", securityColumn: "" });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [operators, setOperators] = useState<OperatorDoc[]>([]);
  const [tab, setTab] = useState<"registry" | "fields" | "operators">("registry");

  const loadDatasets = async () => {
    const r = await api.datasets();
    setDatasets(r.datasets);
    if (!selected && r.datasets[0]) setSelected(r.datasets.find((d) => d.id === "real_us_equities_2009_2021")?.id ?? r.datasets[0].id);
  };
  useEffect(() => {
    loadDatasets().catch((e) => setMsg(e.message));
    api.marketFiles().then((r) => setFiles(r.files)).catch(() => {});
    api.operators().then((r) => setOperators(r.operators)).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!selected) return;
    api.dataset(selected).then(setDetail).catch((e) => setMsg(e.message));
  }, [selected]);
  useEffect(() => {
    const t = setTimeout(() => {
      api.registry({ q, category: category || undefined, datasetId: selected || undefined }).then(setRegistry).catch(() => {});
    }, 200);
    return () => clearTimeout(t);
  }, [q, category, selected]);

  const items = useMemo(() => (registry?.items ?? []).filter((i) => !onlyLoaded || i.loaded), [registry, onlyLoaded]);
  const loadedCount = registry?.items.filter((i) => i.loaded).length ?? 0;
  const selectedDataset = datasets.find((d) => d.id === selected) ?? null;
  const selectedMetadata = selectedDataset?.metadata ?? null;
  const selectedLimitations = Array.isArray(selectedMetadata?.limitations) ? selectedMetadata.limitations.filter((x): x is string => typeof x === "string") : [];

  const upload = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    try {
      const r = await api.upload(f);
      setMsg(`Uploaded ${r.file} (${(r.sizeBytes / 1e6).toFixed(2)} MB) to data/market`);
      setFiles((await api.marketFiles()).files);
      setReg((s) => ({ ...s, file: r.file, id: s.id || r.file.replace(/\.(csv|parquet)$/i, ""), name: s.name || r.file }));
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const register = async () => {
    setBusy(true);
    try {
      const r = await api.registerDataset({ id: reg.id, name: reg.name, file: reg.file, dateColumn: reg.dateColumn || undefined, securityColumn: reg.securityColumn || undefined });
      setMsg(`Registered dataset '${r.dataset.id}': ${r.dataset.numSecurities} securities × ${r.dataset.numDates} dates`);
      await loadDatasets();
      setSelected(r.dataset.id);
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_420px]">
        <Card title="Datasets" subtitle="Locally cached real-data panels plus the deterministic synthetic sample. Registered descriptors are usable only when their data is present in the selected dataset.">
          {msg && <p className="mb-2 rounded bg-slate-50 px-2 py-1 text-xs text-slate-700">{msg}</p>}
          <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            <b>Real data is ready locally:</b> Yahoo Finance historical OHLCV for a curated equity basket and ETFs, plus a separate FRED macro context file. The security baskets are retrospective survivors—not point-in-time universes. Macro history is revised/not vintage-correct. Review each dataset’s provenance and caveats before interpreting a backtest.
          </div>
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-slate-500">
              <tr>
                <th className="py-1">Dataset</th>
                <th>Format</th>
                <th>Period</th>
                <th>Securities</th>
                <th>Dates</th>
                <th>Fields</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {datasets.map((d) => (
                <tr key={d.id} className={`cursor-pointer border-t border-slate-100 ${selected === d.id ? "bg-indigo-50/60" : "hover:bg-slate-50"}`} onClick={() => setSelected(d.id)}>
                  <td className="py-2">
                    <div className="font-medium">{d.name}</div>
                    <div className="font-mono text-[11px] text-slate-500">{d.id} · {String(d.metadata?.provider ?? d.source)}</div>
                    <div className="mt-0.5 flex gap-1">
                      {d.metadata?.backtestable === false && <Badge tone="warn">context only · no returns</Badge>}
                      {(d.metadata?.pointInTimeConstituents === false || d.metadata?.pointInTime === false) && <Badge tone="warn">not point-in-time</Badge>}
                      {typeof d.metadata?.retrievalTimestamp === "string" && <span className="text-[10px] text-slate-400">retrieved {String(d.metadata.retrievalTimestamp).slice(0, 10)}</span>}
                    </div>
                  </td>
                  <td>
                    <Badge tone={d.format === "sample" ? "warn" : "info"}>{d.format}</Badge>
                  </td>
                  <td className="font-mono text-xs">{d.startDate} → {d.endDate}</td>
                  <td className="font-mono">{d.numSecurities}</td>
                  <td className="font-mono">{d.numDates}</td>
                  <td className="font-mono">{d.fields?.length}</td>
                  <td className="text-right">
                    {d.format !== "sample" && !d.metadata?.provider && (
                      <Button variant="ghost" className="!px-2 !py-1 !text-xs text-rose-700" onClick={() => { if (confirm(`Remove dataset '${d.id}'? The file stays in data/market.`)) api.deleteDataset(d.id).then(loadDatasets).catch((e) => setMsg(e.message)); }}>
                        remove
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {detail && (
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-700 md:grid-cols-5">
              <span>Raw rows: <b className="font-mono">{fmt.int(detail.stats.rows)}</b></span>
              <span>Duplicates dropped: <b className="font-mono">{fmt.int(detail.stats.duplicatesDropped)}</b></span>
              <span>Invalid numbers → NaN: <b className="font-mono">{fmt.int(detail.stats.invalidNumbersCoerced)}</b></span>
              <span>Rows missing key: <b className="font-mono">{fmt.int(detail.stats.rowsMissingKey)}</b></span>
              <span>Securities (first): <b className="font-mono">{detail.securities.slice(0, 5).join(", ")}…</b></span>
            </div>
          )}
          {selectedMetadata && (
            <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
              <div className="flex flex-wrap items-center gap-2">
                <b>{String(selectedMetadata.provider ?? "Local source")}</b>
                {typeof selectedMetadata.sourceDocumentation === "string" && (
                  <a href={selectedMetadata.sourceDocumentation} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">source documentation ↗</a>
                )}
                {typeof selectedMetadata.sourceUrl === "string" && <code className="max-w-full break-all text-[10px] text-slate-500">{selectedMetadata.sourceUrl}</code>}
              </div>
              {Array.isArray(selectedMetadata.symbols) && <p className="mt-1"><b>Symbols / series:</b> {(selectedMetadata.symbols as unknown[]).map(String).join(", ")}</p>}
              {selectedLimitations.length > 0 && (
                <ul className="mt-2 list-disc space-y-1 pl-4 text-amber-900">
                  {selectedLimitations.map((lim, i) => <li key={i}>{lim}</li>)}
                </ul>
              )}
            </div>
          )}
        </Card>

        <Card title="Import your own data" subtitle="CSV or Parquet in long format: one row per (date, security) with numeric columns named after registry descriptors (close, volume, ret1, industry, …).">
          <div className="space-y-2">
            <Field label="Upload file to data/market">
              <input type="file" accept=".csv,.parquet" className="text-xs" disabled={busy} onChange={(e) => upload(e.target.files?.[0])} />
            </Field>
            <Field label="File in data/market">
              <select className={inputCls} value={reg.file} onChange={(e) => setReg((s) => ({ ...s, file: e.target.value, id: s.id || e.target.value.replace(/\.(csv|parquet)$/i, ""), name: s.name || e.target.value }))}>
                <option value="">Select…</option>
                {files.map((f) => (
                  <option key={f.name} value={f.name}>
                    {f.name} ({(f.sizeBytes / 1e6).toFixed(1)} MB)
                  </option>
                ))}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Dataset id">
                <input className={inputCls} value={reg.id} onChange={(e) => setReg((s) => ({ ...s, id: e.target.value }))} />
              </Field>
              <Field label="Display name">
                <input className={inputCls} value={reg.name} onChange={(e) => setReg((s) => ({ ...s, name: e.target.value }))} />
              </Field>
              <Field label="Date column" hint="auto: date, trade_date, …">
                <input className={inputCls} value={reg.dateColumn} onChange={(e) => setReg((s) => ({ ...s, dateColumn: e.target.value }))} />
              </Field>
              <Field label="Security column" hint="auto: security, ticker, sid, …">
                <input className={inputCls} value={reg.securityColumn} onChange={(e) => setReg((s) => ({ ...s, securityColumn: e.target.value }))} />
              </Field>
            </div>
            <Button onClick={register} disabled={busy || !reg.file || !reg.id}>
              {busy ? <Spinner /> : null} Register dataset
            </Button>
            <p className="text-[11px] text-slate-500">If <code>ret1</code> is absent it is derived from <code>close</code>. Columns constant across securities on each date (e.g. <code>ret1_spx</code>) are auto-detected as benchmark/macro fields. Duplicate (date, security) rows: last wins. Inf/non-numeric → NaN.</p>
          </div>
        </Card>
      </div>

      <Card
        title={
          <div className="flex gap-1">
            {(["registry", "fields", "operators"] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`rounded-md px-3 py-1 text-xs font-medium ${tab === t ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}>
                {t === "registry" ? `Variable registry (${registry?.total ?? "…"})` : t === "fields" ? `Loaded fields (${detail?.stats.fields.length ?? "…"})` : `Operators (${operators.length})`}
              </button>
            ))}
          </div>
        }
        subtitle={tab === "registry" ? `Source of truth: data/descriptors/data_description.csv · ${loadedCount} of ${registry?.total ?? 0} descriptors have data in '${selected}'${registry?.duplicates.length ? ` · duplicate descriptor names in CSV (first kept): ${registry.duplicates.join(", ")}` : ""}` : tab === "fields" ? `Fields physically present in '${selected}' with coverage statistics` : "Allowlisted operators with documented semantics (hover in the editor shows the same text)"}
        actions={
          tab === "registry" ? (
            <div className="flex items-center gap-2">
              <input className={`${inputCls} w-56`} placeholder="Search name / description" value={q} onChange={(e) => setQ(e.target.value)} />
              <select className={inputCls} value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">All categories</option>
                {registry?.categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <label className="flex items-center gap-1 whitespace-nowrap text-xs text-slate-600">
                <input type="checkbox" checked={onlyLoaded} onChange={(e) => setOnlyLoaded(e.target.checked)} /> loaded only
              </label>
            </div>
          ) : undefined
        }
      >
        {tab === "registry" && (
          <div className="max-h-[70vh] overflow-auto">
            {!registry ? (
              <Spinner />
            ) : items.length === 0 ? (
              <Empty>No descriptors match.</Empty>
            ) : (
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-white text-slate-500">
                  <tr>
                    <th className="px-2 py-1 text-left">Variable</th>
                    <th className="px-2 py-1 text-left">Dataset</th>
                    <th className="px-2 py-1 text-left">Dim / Type</th>
                    <th className="px-2 py-1 text-left">Category</th>
                    <th className="px-2 py-1 text-left">Adjustment</th>
                    <th className="px-2 py-1 text-left">Data</th>
                    <th className="px-2 py-1 text-left">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((d) => (
                    <tr key={d.name} className="border-t border-slate-100 align-top hover:bg-slate-50">
                      <td className="px-2 py-1.5 font-mono font-medium">{d.name}</td>
                      <td className="px-2 py-1.5 text-slate-600">{d.dataset}</td>
                      <td className="px-2 py-1.5 text-slate-600">{d.dimension} / {d.type}</td>
                      <td className="px-2 py-1.5">
                        <Badge>{d.category}</Badge>
                      </td>
                      <td className="px-2 py-1.5 font-mono text-[10px] text-slate-500">{d.adjustment ?? "—"}</td>
                      <td className="px-2 py-1.5">
                        {d.loaded ? <Badge tone="good">loaded · {fmt.pct(d.loadedStats?.coverage, 0)}</Badge> : <Badge tone="warn">registered only</Badge>}
                        <div className="mt-0.5 text-[10px] text-slate-400">
                          doc: n={d.meta.count ?? "—"} min={d.meta.min ?? "—"} max={d.meta.max ?? "—"} {d.coverageFlag ? "· cov ✓" : ""}
                        </div>
                      </td>
                      <td className="max-w-xl px-2 py-1.5 text-slate-700">
                        <span className="font-medium">{d.meta.label}</span> — {d.description}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {registry?.unregisteredLoaded.length ? <p className="mt-2 text-xs text-slate-500">Loaded fields not in the registry (usable, but undocumented): {registry.unregisteredLoaded.join(", ")}</p> : null}
          </div>
        )}
        {tab === "fields" && detail && (
          <div className="max-h-[70vh] overflow-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-white text-slate-500">
                <tr>
                  <th className="px-2 py-1 text-left">Field</th>
                  <th className="px-2 py-1 text-right">Coverage</th>
                  <th className="px-2 py-1 text-right">Non-null</th>
                  <th className="px-2 py-1 text-right">Min</th>
                  <th className="px-2 py-1 text-right">Mean</th>
                  <th className="px-2 py-1 text-right">Max</th>
                  <th className="px-2 py-1 text-left">Flags</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {detail.stats.fields.map((f) => (
                  <tr key={f.name} className="border-t border-slate-100">
                    <td className="px-2 py-1">{f.name}</td>
                    <td className="px-2 py-1 text-right">{fmt.pct(f.coverage, 1)}</td>
                    <td className="px-2 py-1 text-right">{fmt.int(f.nonNull)}</td>
                    <td className="px-2 py-1 text-right">{f.min === null ? "—" : f.min.toPrecision(4)}</td>
                    <td className="px-2 py-1 text-right">{f.mean === null ? "—" : f.mean.toPrecision(4)}</td>
                    <td className="px-2 py-1 text-right">{f.max === null ? "—" : f.max.toPrecision(4)}</td>
                    <td className="px-2 py-1 font-sans">
                      {f.registered ? <Badge tone="good">registered</Badge> : <Badge tone="warn">unregistered</Badge>} {f.isBroadcast && <Badge tone="info">broadcast</Badge>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {tab === "operators" && (
          <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            {operators.map((o) => (
              <div key={o.name} className="rounded-lg border border-slate-200 p-3 text-xs">
                <div className="flex items-center justify-between">
                  <code className="font-semibold text-indigo-700">
                    {o.name}({o.args.map((a) => (a.optional ? `[${a.name}]` : a.name)).join(", ")})
                  </code>
                  <Badge>{o.category}</Badge>
                </div>
                <p className="mt-1 text-slate-700">{o.summary}</p>
                <p className="mt-1 text-slate-500">{o.semantics}</p>
                {o.args.some((a) => a.doc) && (
                  <ul className="mt-1 text-slate-500">
                    {o.args.filter((a) => a.doc).map((a) => (
                      <li key={a.name}>
                        <code>{a.name}</code> ({a.type}{a.default !== undefined ? `, default ${a.default}` : ""}): {a.doc}
                      </li>
                    ))}
                  </ul>
                )}
                {o.example && <code className="mt-1 block rounded bg-slate-900 px-2 py-1 text-slate-100">{o.example}</code>}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
