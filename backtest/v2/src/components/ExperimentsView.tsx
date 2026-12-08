"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api, fmt, type ExperimentRow } from "@/api/client";
import { Badge, Button, Card, Empty, Spinner, inputCls } from "./ui";

type SortKey = "id" | "alphaName" | "ir" | "irOverSqrtTvr" | "maxDrawdown" | "sharpe" | "turnover" | "netAnnualizedReturn" | "createdAt" | "datasetId" | "status";

const COLS: { key: SortKey; label: string; render: (e: ExperimentRow) => string; mono?: boolean }[] = [
  { key: "id", label: "#", render: (e) => String(e.id), mono: true },
  { key: "alphaName", label: "Alpha", render: (e) => e.alphaName },
  { key: "datasetId", label: "Dataset", render: (e) => e.datasetId },
  { key: "ir", label: "IR", render: (e) => fmt.num(e.ir), mono: true },
  { key: "irOverSqrtTvr", label: "IR/√TVR", render: (e) => fmt.num(e.irOverSqrtTvr), mono: true },
  { key: "maxDrawdown", label: "Max DD", render: (e) => fmt.pct(e.maxDrawdown, 1), mono: true },
  { key: "sharpe", label: "Sharpe", render: (e) => fmt.num(e.sharpe), mono: true },
  { key: "turnover", label: "TVR", render: (e) => fmt.pct(e.turnover, 1), mono: true },
  { key: "netAnnualizedReturn", label: "Net ann.", render: (e) => fmt.pct(e.netAnnualizedReturn, 2), mono: true },
  { key: "status", label: "Status", render: (e) => e.status },
  { key: "createdAt", label: "Run at", render: (e) => fmt.date(e.createdAt) },
];

export default function ExperimentsView() {
  const [rows, setRows] = useState<ExperimentRow[] | null>(null);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "createdAt", dir: -1 });
  const [selected, setSelected] = useState<number[]>([]);
  const [filter, setFilter] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = () => api.experiments(showArchived).then((r) => setRows(r.experiments)).catch((e) => setError(e.message));
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showArchived]);

  const view = useMemo(() => {
    if (!rows) return [];
    const q = filter.toLowerCase();
    const f = rows.filter((r) => !q || r.alphaName.toLowerCase().includes(q) || r.formula.toLowerCase().includes(q) || r.datasetId.includes(q) || String(r.id) === q);
    const k = sort.key;
    return f.sort((a, b) => {
      const va = a[k] as unknown;
      const vb = b[k] as unknown;
      if (va === null || va === undefined) return 1;
      if (vb === null || vb === undefined) return -1;
      if (typeof va === "number" && typeof vb === "number") return (va - vb) * sort.dir;
      return String(va).localeCompare(String(vb)) * sort.dir;
    });
  }, [rows, filter, sort]);

  const toggle = (id: number) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const header = (c: (typeof COLS)[number]) => (
    <th key={c.key} className="cursor-pointer select-none whitespace-nowrap px-2 py-1 text-left hover:text-indigo-700" onClick={() => setSort((s) => ({ key: c.key, dir: s.key === c.key ? ((s.dir * -1) as 1 | -1) : -1 }))}>
      {c.label} {sort.key === c.key ? (sort.dir === 1 ? "▲" : "▼") : ""}
    </th>
  );

  return (
    <Card
      title="Experiments"
      subtitle="Every run is stored as an immutable record (formula, version, dataset, period, configuration, metrics). Select rows to compare."
      actions={
        <div className="flex items-center gap-2">
          <input className={`${inputCls} w-56`} placeholder="Filter by alpha, formula, dataset, id" value={filter} onChange={(e) => setFilter(e.target.value)} />
          <label className="flex items-center gap-1 text-xs text-slate-600">
            <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} /> archived
          </label>
          <Link href={selected.length >= 2 ? `/compare?ids=${selected.join(",")}` : "#"} className={`rounded-md px-3 py-1.5 text-sm font-medium text-white ${selected.length >= 2 ? "bg-indigo-600 hover:bg-indigo-700" : "pointer-events-none bg-slate-300"}`}>
            Compare {selected.length ? `(${selected.length})` : ""}
          </Link>
        </div>
      }
    >
      {error && <p className="mb-2 text-xs text-rose-700">{error}</p>}
      {!rows ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <Empty>No experiments yet. Run a backtest from the Research workspace.</Empty>
      ) : (
        <div className="overflow-auto">
          <table className="w-full text-xs">
            <thead className="text-slate-500">
              <tr>
                <th className="px-2" />
                {COLS.map(header)}
                <th />
              </tr>
            </thead>
            <tbody>
              {view.map((e) => (
                <tr key={e.id} className={`border-t border-slate-100 hover:bg-slate-50 ${e.archived ? "opacity-60" : ""}`}>
                  <td className="px-2">
                    <input type="checkbox" checked={selected.includes(e.id)} onChange={() => toggle(e.id)} disabled={e.status !== "success"} />
                  </td>
                  {COLS.map((c) => (
                    <td key={c.key} className={`whitespace-nowrap px-2 py-1.5 ${c.mono ? "font-mono" : ""}`} title={c.key === "alphaName" ? e.formula : undefined}>
                      {c.key === "status" ? <Badge tone={e.status === "success" ? "good" : "bad"}>{e.status}</Badge> : c.key === "alphaName" ? (
                        <span>
                          {e.alphaName}
                          {e.formulaVersion ? <span className="text-slate-400"> v{e.formulaVersion}</span> : null}
                          <span className="block max-w-xs truncate font-mono text-[10px] text-slate-400">{e.formula.split("\n").filter((l) => l.trim() && !l.trim().startsWith("#")).join(" ; ")}</span>
                        </span>
                      ) : (
                        c.render(e)
                      )}
                    </td>
                  ))}
                  <td className="whitespace-nowrap px-2">
                    <div className="flex items-center gap-1">
                      <Link href={`/experiments/${e.id}`} className="text-indigo-600 hover:underline">
                        open
                      </Link>
                      <Button variant="ghost" className="!px-1.5 !py-0.5 !text-[11px]" onClick={() => api.archiveExperiment(e.id, !e.archived).then(load)}>
                        {e.archived ? "unarchive" : "archive"}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
