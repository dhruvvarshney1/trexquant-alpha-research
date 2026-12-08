"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { VariableRecord } from "@/lib/store";
import { Badge, Panel, cx, fmtCompact, inputClass, selectClass } from "./ui";

const CATEGORY_TONE: Record<string, "teal" | "amber" | "green" | "blue" | "slate"> = {
  Technical: "blue",
  Fundamental: "amber",
  Seasonality: "slate",
  Macro: "green",
  ETF: "teal",
};

type SortKey = "name" | "dataset" | "observations" | "periodicity" | "range";

const STATUS_TONE: Record<string, "green" | "teal" | "amber" | "red" | "slate"> = {
  real: "green",
  derived: "teal",
  approx: "amber",
  unavailable: "red",
  synthetic: "amber",
};

export function CatalogClient({ initial, initialDataset }: { initial: VariableRecord[]; initialDataset?: string }) {
  const [query, setQuery] = useState("");
  const [dataset, setDataset] = useState(initialDataset ?? "all");
  const [category, setCategory] = useState("all");
  const [dimension, setDimension] = useState("all");
  const [source, setSource] = useState("all");
  const [sort, setSort] = useState<SortKey>("dataset");
  const [selected, setSelected] = useState<VariableRecord | null>(null);

  const datasets = useMemo(() => ["all", ...new Set(initial.map((v) => v.dataset))], [initial]);
  const categories = useMemo(() => ["all", ...new Set(initial.map((v) => v.category))], [initial]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = initial.filter((v) => {
      if (dataset !== "all" && v.dataset !== dataset) return false;
      if (category !== "all" && v.category !== category) return false;
      if (dimension !== "all" && v.dimension !== dimension) return false;
      if (source !== "all" && v.provenance?.status !== source) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.label.toLowerCase().includes(q) ||
        v.dataset.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      switch (sort) {
        case "name": return a.name.localeCompare(b.name);
        case "observations": return (b.observations ?? 0) - (a.observations ?? 0);
        case "periodicity": return (a.periodicity ?? 0) - (b.periodicity ?? 0);
        case "range": return Math.abs(b.maxValue ?? 0) - Math.abs(a.maxValue ?? 0);
        default: return a.dataset.localeCompare(b.dataset) || a.name.localeCompare(b.name);
      }
    });
  }, [initial, query, dataset, category, dimension, source, sort]);

  const shown = filtered.slice(0, 260);

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-flare-400">data catalogue</p>
          <h1 className="mt-1 text-xl font-semibold text-mist-100">{initial.length} T-RexSim descriptors</h1>
          <p className="mt-1 max-w-3xl text-[12px] leading-relaxed text-mist-500">
            Every row of your descriptor sheet. Each carries a <span className="num text-mist-300">data</span> badge: <span className="text-pos">real</span> (Yahoo / SEC /
            FRED), <span className="text-flare-300">derived</span> (formula over real inputs), <span className="text-warn">approx</span> (proxy) or{" "}
            <span className="text-neg">unavailable</span> (no free source — evaluates to NaN).
          </p>
        </div>
        <Link href="/lab" className="rounded-md border border-white/10 bg-white/4 px-3.5 py-2 text-[12px] text-mist-200 transition hover:border-flare-500/40 hover:text-flare-300">
          ⌁ open lab
        </Link>
      </header>

      <div className="flex flex-wrap gap-1.5">
        {datasets.filter((d) => d !== "all").map((d) => {
          const count = initial.filter((v) => v.dataset === d).length;
          return (
            <button
              key={d}
              onClick={() => setDataset(dataset === d ? "all" : d)}
              className={cx(
                "rounded-md border px-2.5 py-1 font-mono text-[10.5px] transition",
                dataset === d ? "border-flare-500/50 bg-flare-500/12 text-flare-300" : "border-white/8 bg-white/3 text-mist-400 hover:text-mist-100",
              )}
            >
              {d.replace("GROUP_", "")} <span className="text-mist-500">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_400px]">
        <Panel pad={false}>
          <div className="flex flex-wrap items-center gap-2 border-b border-white/6 p-3">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="search name, label, description…" className={cx(inputClass, "min-w-[200px] flex-1")} />
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={cx(selectClass, "w-36")}>
              {categories.map((c) => <option key={c} value={c}>{c === "all" ? "any category" : c}</option>)}
            </select>
            <select value={dimension} onChange={(e) => setDimension(e.target.value)} className={cx(selectClass, "w-28")}>
              <option value="all">any dim</option>
              <option value="2D">2D panel</option>
              <option value="1D">1D series</option>
            </select>
            <select value={source} onChange={(e) => setSource(e.target.value)} className={cx(selectClass, "w-36")}>
              <option value="all">any source</option>
              <option value="real">real</option>
              <option value="derived">derived</option>
              <option value="approx">approximate</option>
              <option value="unavailable">unavailable</option>
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className={cx(selectClass, "w-40")}>
              <option value="dataset">sort · dataset</option>
              <option value="name">sort · name</option>
              <option value="observations">sort · history</option>
              <option value="periodicity">sort · update cadence</option>
              <option value="range">sort · value range</option>
            </select>
          </div>
          <div className="max-h-[640px] overflow-auto">
            <table className="w-full text-[11.5px]">
              <thead className="sticky top-0 z-10 bg-ink-900 font-mono text-[9.5px] uppercase tracking-[0.12em] text-mist-500">
                <tr className="border-b border-white/7">
                  <th className="px-3 py-2 text-left">variable</th>
                  <th className="px-2 py-2 text-left">dataset</th>
                  <th className="px-2 py-2 text-left">cat</th>
                  <th className="px-2 py-2 text-left">data</th>
                  <th className="px-2 py-2 text-right">dim</th>
                  <th className="px-2 py-2 text-right">history</th>
                  <th className="px-2 py-2 text-right">cadence</th>
                  <th className="px-2 py-2 text-right">min</th>
                  <th className="px-2 py-2 text-right">max</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((v) => (
                  <tr
                    key={`${v.dataset}:${v.name}`}
                    onClick={() => setSelected(v)}
                    className={cx(
                      "cursor-pointer border-b border-white/4 transition last:border-0 hover:bg-white/3",
                      selected && selected.name === v.name && selected.dataset === v.dataset && "bg-flare-500/8",
                    )}
                  >
                    <td className="px-3 py-1.5">
                      <span className="num block truncate text-mist-100">{v.name}</span>
                      <span className="block truncate text-[10px] text-mist-500">{v.label}</span>
                    </td>
                    <td className="num px-2 py-1.5 text-[10px] text-mist-500">{v.dataset.replace("GROUP_", "")}</td>
                    <td className="px-2 py-1.5"><Badge tone={CATEGORY_TONE[v.category] ?? "slate"}>{v.category}</Badge></td>
                    <td className="px-2 py-1.5">{v.provenance && <Badge tone={STATUS_TONE[v.provenance.status] ?? "slate"}>{v.provenance.status}</Badge>}</td>
                    <td className="num px-2 py-1.5 text-right text-mist-400">{v.dimension}</td>
                    <td className="num px-2 py-1.5 text-right text-mist-400">{v.observations ?? "—"}</td>
                    <td className="num px-2 py-1.5 text-right text-mist-400">{v.periodicity === null ? "—" : v.periodicity < 1.5 ? "daily" : `${v.periodicity.toFixed(0)}d`}</td>
                    <td className="num px-2 py-1.5 text-right text-mist-500">{fmtCompact(v.minValue)}</td>
                    <td className="num px-2 py-1.5 text-right text-mist-500">{fmtCompact(v.maxValue)}</td>
                  </tr>
                ))}
                {!shown.length && (
                  <tr>
                    <td colSpan={9} className="px-3 py-10 text-center text-mist-500">no descriptor matches “{query}”</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {filtered.length > shown.length && (
            <div className="border-t border-white/6 px-3 py-2 font-mono text-[10px] text-mist-500">
              showing {shown.length} of {filtered.length} matches — refine the search to see the rest
            </div>
          )}
        </Panel>

        <div className="xl:sticky xl:top-4 xl:self-start">
          {selected ? (
            <Panel
              title={<span className="num text-flare-300">{selected.name}</span>}
              subtitle={`${selected.dataset} · ${selected.label}`}
              right={<Badge tone={CATEGORY_TONE[selected.category] ?? "slate"}>{selected.category}</Badge>}
            >
              <p className="text-[12.5px] leading-relaxed text-mist-300">{selected.description}</p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                <Badge>{selected.dimension}</Badge>
                <Badge>{selected.valueType}</Badge>
                <Badge tone={selected.covered ? "green" : "slate"}>{selected.covered ? "covered" : "partial"}</Badge>
                <Badge tone="blue">{selected.adjustment === "—" ? "unadjusted" : selected.adjustment}</Badge>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                {[
                  { k: "observations", v: selected.observations === null ? "—" : selected.observations.toLocaleString() },
                  { k: "update cadence", v: selected.periodicity === null ? "—" : selected.periodicity < 1.5 ? "every day" : `≈ ${selected.periodicity.toFixed(1)} days` },
                  { k: "median", v: selected.median === null ? "—" : fmtCompact(selected.median) },
                  { k: "range", v: `${fmtCompact(selected.minValue)} … ${fmtCompact(selected.maxValue)}` },
                ].map((s) => (
                  <div key={s.k} className="rounded-md border border-white/6 bg-ink-850/70 px-2.5 py-2">
                    <div className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-mist-500">{s.k}</div>
                    <div className="num mt-0.5 text-[12px] text-mist-100">{s.v}</div>
                  </div>
                ))}
              </div>

              {selected.provenance && (
                <div className="mt-4 rounded-md border border-white/6 bg-ink-850/50 p-3">
                  <div className="flex items-center gap-2">
                    <Badge tone={STATUS_TONE[selected.provenance.status] ?? "slate"}>{selected.provenance.status}</Badge>
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-mist-500">data source</span>
                  </div>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-mist-300">{selected.provenance.source}</p>
                  {selected.provenance.note && <p className="mt-1 break-words text-[11px] leading-relaxed text-mist-500">{selected.provenance.note}</p>}
                  {typeof selected.provenance.coverage === "number" && (
                    <p className="mt-1 font-mono text-[10.5px] text-mist-400">{(selected.provenance.coverage * 100).toFixed(0)}% of names have at least one filing</p>
                  )}
                </div>
              )}

              <div className="mt-4 space-y-1.5">
                <div className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-mist-500">quick tests</div>
                {[
                  { label: `rank(${selected.name})`, expr: `rank(${selected.name})` },
                  { label: `-ts_rank(${selected.name}, 60)`, expr: `-ts_rank(${selected.name}, 60)` },
                  { label: `ts_zscore(${selected.name}, 120)`, expr: `ts_zscore(${selected.name}, 120)` },
                  { label: `neutralize(rank(${selected.name}), subindustry)`, expr: `neutralize(rank(${selected.name}), subindustry)` },
                ].map((t) => (
                  <Link
                    key={t.expr}
                    href={`/lab?expr=${encodeURIComponent(t.expr)}`}
                    className="num block truncate rounded border border-white/6 bg-ink-950/50 px-2 py-1.5 text-[11px] text-mist-300 transition hover:border-flare-500/40 hover:text-flare-300"
                  >
                    {t.label}
                  </Link>
                ))}
              </div>
            </Panel>
          ) : (
            <Panel title="Descriptor detail" subtitle="select a row">
              <p className="text-[12px] leading-relaxed text-mist-500">
                Click any descriptor to see its full definition, the statistics from your sheet, how the simulation engine calibrates it, and
                one-click starter expressions for the Alpha Lab.
              </p>
              <div className="mt-4 space-y-2 border-t border-white/6 pt-3">
                <div className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-mist-500">metadata columns</div>
                {[
                  ["observations", "days of history present in the reference panel"],
                  ["periodicity", "average trading days between two updates"],
                  ["median", "median value where reported (— when unavailable)"],
                  ["min / max", "observed value range used to bound the synthesis"],
                  ["adjustment", "corporate-action adjustment applied (CAX_*)"],
                  ["coverage", "whether the descriptor is flagged as fully covered"],
                ].map(([k, v]) => (
                  <div key={k} className="flex gap-2 text-[11px]">
                    <span className="num w-28 shrink-0 text-mist-300">{k}</span>
                    <span className="text-mist-500">{v}</span>
                  </div>
                ))}
              </div>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
