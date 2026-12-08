"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api, fmt, type ExperimentRow } from "@/api/client";
import { Heatmap, TimeSeriesChart, COLORS } from "@/charts/charts";
import { Badge, Card, Empty, Spinner } from "./ui";

type Cmp = Awaited<ReturnType<typeof api.compare>>;

export default function CompareView() {
  const search = useSearchParams();
  const [all, setAll] = useState<ExperimentRow[]>([]);
  const [ids, setIds] = useState<number[]>(() => (search.get("ids") ?? "").split(",").map(Number).filter((n) => n > 0));
  const [cmp, setCmp] = useState<Cmp | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.experiments().then((r) => setAll(r.experiments.filter((e) => e.status === "success"))).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (ids.length < 1) {
        setCmp(null);
        return;
      }
      setLoading(true);
      try {
        const r = await api.compare(ids);
        if (!cancelled) setCmp(r);
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      } finally {
        if (!cancelled) setLoading(false);
      }
      window.history.replaceState(null, "", `/compare?ids=${ids.join(",")}`);
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [ids]);

  const labels = useMemo(() => (cmp?.experiments ?? []).map((e) => `#${e.id} ${e.alphaName}`), [cmp]);
  const cumRows = useMemo(() => {
    if (!cmp) return [];
    const n = cmp.dates.length;
    const step = Math.max(1, Math.floor(n / 1000));
    const out: Record<string, number | string | null>[] = [];
    for (let i = 0; i < n; i += step) {
      const row: Record<string, number | string | null> = { date: cmp.dates[i] };
      cmp.cumulative.forEach((c, k) => (row[`e${k}`] = c[i]));
      out.push(row);
    }
    return out;
  }, [cmp]);

  const metricCols: { key: string; label: string; pct?: boolean; d?: number }[] = [
    { key: "ir", label: "IR" },
    { key: "irOverSqrtTvr", label: "IR/√TVR" },
    { key: "maxDrawdown", label: "Max DD", pct: true, d: 1 },
    { key: "sharpe", label: "Sharpe" },
    { key: "tvr", label: "Turnover", pct: true, d: 1 },
    { key: "annualizedReturn", label: "Net ann. return", pct: true },
    { key: "annualizedVol", label: "Ann. vol", pct: true },
    { key: "winRate", label: "Win rate", pct: true, d: 1 },
    { key: "totalCosts", label: "Total costs", pct: true },
    { key: "numDays", label: "Days" },
  ];

  const redundant = useMemo(() => {
    if (!cmp) return [];
    const out: { a: string; b: string; c: number }[] = [];
    cmp.correlation.forEach((row, i) => row.forEach((c, j) => { if (j > i && c !== null && Math.abs(c) >= 0.7) out.push({ a: labels[i], b: labels[j], c }); }));
    return out.sort((x, y) => Math.abs(y.c) - Math.abs(x.c));
  }, [cmp, labels]);

  return (
    <div className="grid gap-4 xl:grid-cols-[320px_minmax(0,1fr)]">
      <Card title="Select experiments" subtitle={`${ids.length} selected · successful runs only`}>
        {error && <p className="text-xs text-rose-700">{error}</p>}
        <div className="max-h-[70vh] space-y-1 overflow-auto">
          {all.map((e) => (
            <label key={e.id} className={`flex cursor-pointer items-start gap-2 rounded px-2 py-1 text-xs hover:bg-slate-50 ${ids.includes(e.id) ? "bg-indigo-50" : ""}`}>
              <input type="checkbox" className="mt-0.5" checked={ids.includes(e.id)} onChange={() => setIds((s) => (s.includes(e.id) ? s.filter((x) => x !== e.id) : [...s, e.id]))} />
              <span className="min-w-0 flex-1">
                <span className="font-medium">#{e.id} {e.alphaName}</span>
                <span className="block truncate font-mono text-[10px] text-slate-500">{e.formula.split("\n").filter((l) => l.trim() && !l.trim().startsWith("#")).join(" ; ")}</span>
                <span className="text-slate-500">IR {fmt.num(e.ir)} · {e.datasetId}</span>
              </span>
            </label>
          ))}
          {all.length === 0 && <Empty>No successful experiments yet.</Empty>}
        </div>
      </Card>
      <div className="space-y-4">
        {loading && <Spinner />}
        {!cmp && !loading && <Empty>Select two or more experiments to compare them side by side.</Empty>}
        {cmp && (
          <>
            <Card title="Side-by-side metrics" subtitle="Headline metrics as persisted with each experiment">
              <div className="overflow-auto">
                <table className="w-full text-xs">
                  <thead className="text-slate-500">
                    <tr>
                      <th className="px-2 py-1 text-left">Metric</th>
                      {cmp.experiments.map((e, k) => (
                        <th key={e.id} className="px-2 py-1 text-right">
                          <Link href={`/experiments/${e.id}`} className="hover:underline" style={{ color: COLORS[k % COLORS.length] }}>
                            #{e.id} {e.alphaName}
                          </Link>
                          {e.formulaVersion ? <span className="text-slate-400"> v{e.formulaVersion}</span> : null}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="font-mono">
                    {metricCols.map((c) => {
                      const vals = cmp.experiments.map((e) => e.metrics?.[c.key] ?? null);
                      const best = c.key === "maxDrawdown" || c.key === "tvr" || c.key === "totalCosts" || c.key === "annualizedVol" ? Math.max(...vals.map((v) => (v === null ? -Infinity : c.key === "maxDrawdown" ? v : -v))) : Math.max(...vals.map((v) => v ?? -Infinity));
                      return (
                        <tr key={c.key} className="border-t border-slate-100">
                          <td className="px-2 py-1 font-sans text-slate-600">{c.label}</td>
                          {vals.map((v, k) => {
                            const isBest = v !== null && (c.key === "maxDrawdown" ? v === best : c.key === "tvr" || c.key === "totalCosts" || c.key === "annualizedVol" ? -v === best : v === best) && c.key !== "numDays";
                            return (
                              <td key={k} className={`px-2 py-1 text-right ${isBest ? "font-semibold text-emerald-700" : ""}`}>
                                {c.key === "numDays" ? fmt.int(v) : c.pct ? fmt.pct(v, c.d ?? 2) : fmt.num(v)}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                    <tr className="border-t border-slate-100">
                      <td className="px-2 py-1 font-sans text-slate-600">Period</td>
                      {cmp.experiments.map((e) => (
                        <td key={e.id} className="px-2 py-1 text-right text-[10px]">
                          {e.startDate} → {e.endDate}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>
            <Card title="Cumulative net returns (common dates)" subtitle={`${cmp.commonDates} overlapping return days`}>
              <TimeSeriesChart data={cumRows} percent zeroLine height={300} series={cmp.experiments.map((e, k) => ({ key: `e${k}`, label: `#${e.id} ${e.alphaName}`, color: COLORS[k % COLORS.length] }))} />
            </Card>
            <div className="grid gap-4 xl:grid-cols-2">
              <Card title="Pairwise correlation of daily net returns" subtitle="Pearson correlation on overlapping dates; |ρ| ≥ 0.7 flags likely redundant signals">
                <Heatmap labels={labels} matrix={cmp.correlation} />
              </Card>
              <Card title="Redundancy flags" subtitle="Pairs with |ρ| ≥ 0.7">
                {redundant.length === 0 ? (
                  <Badge tone="good">No highly correlated pairs</Badge>
                ) : (
                  <ul className="space-y-1 text-xs">
                    {redundant.map((r, i) => (
                      <li key={i} className="flex items-center justify-between rounded border border-amber-200 bg-amber-50 px-2 py-1">
                        <span>
                          {r.a} ↔ {r.b}
                        </span>
                        <b className="font-mono">{r.c.toFixed(3)}</b>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
