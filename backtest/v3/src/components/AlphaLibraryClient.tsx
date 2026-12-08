"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { AlphaRecord, RunDetail } from "@/lib/store";
import { LineChart } from "./charts";
import { Badge, Button, Empty, Panel, cx, fmt, fmtPct, inputClass, selectClass, signClass } from "./ui";

type SortKey = "updated" | "sharpe" | "ir" | "irPerSqrtTvr" | "totalReturn" | "icMean" | "turnoverDaily" | "fitness" | "name";

const COLORS = ["var(--color-flare-400)", "var(--color-info)", "var(--color-warn)", "#c084fc"];

export function AlphaLibraryClient({ initial }: { initial: AlphaRecord[] }) {
  const [rows, setRows] = useState<AlphaRecord[]>(initial);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("sharpe");
  const [status, setStatus] = useState("all");
  const [compare, setCompare] = useState<string[]>([]);
  const [curves, setCurves] = useState<Record<string, RunDetail | null>>({});
  const [loadingCompare, setLoadingCompare] = useState(false);

  useEffect(() => setRows(initial), [initial]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    const list = rows.filter((a) => {
      if (status !== "all" && a.status !== status) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.expression.toLowerCase().includes(q) ||
        a.tags.toLowerCase().includes(q) ||
        a.hypothesis.toLowerCase().includes(q)
      );
    });
    const val = (a: AlphaRecord) => {
      const m = a.lastRun?.metrics;
      switch (sort) {
        case "name": return a.name;
        case "updated": return a.updatedAt;
        case "sharpe": return m?.sharpe ?? -999;
        case "ir": return m && Number.isFinite(m.ir) ? m.ir : -999;
        case "irPerSqrtTvr": return m && Number.isFinite(m.irPerSqrtTvr) ? m.irPerSqrtTvr : -999;
        case "totalReturn": return m?.totalReturn ?? -1e9;
        case "icMean": return m?.icMean ?? -999;
        case "turnoverDaily": return m?.turnoverDaily ?? -1;
        case "fitness": return m?.fitness ?? -1e9;
      }
    };
    return [...list].sort((a, b) => {
      const x = val(a);
      const y = val(b);
      if (typeof x === "string" && typeof y === "string") return sort === "name" ? x.localeCompare(y) : y.localeCompare(x);
      return (y as number) - (x as number);
    });
  }, [rows, query, sort, status]);

  const toggleCompare = (a: AlphaRecord) => {
    const runId = a.lastRun?.id;
    if (!runId) return;
    setCompare((c) => (c.includes(a.id) ? c.filter((x) => x !== a.id) : c.length >= 4 ? [...c.slice(1), a.id] : [...c, a.id]));
  };

  useEffect(() => {
    const ids = compare.map((id) => rows.find((r) => r.id === id)?.lastRun?.id).filter(Boolean) as string[];
    if (ids.length < 2) return;
    setLoadingCompare(true);
    Promise.all(
      ids.map((id) =>
        curves[id]
          ? Promise.resolve(curves[id])
          : fetch(`/api/runs/${id}`)
              .then((r) => r.json())
              .then((d) => (d.run as RunDetail) ?? null)
              .catch(() => null),
      ),
    )
      .then((fetched) => {
        setCurves((prev) => {
          const next = { ...prev };
          fetched.forEach((f, i) => { if (f) next[ids[i]] = f; });
          return next;
        });
      })
      .finally(() => setLoadingCompare(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compare, rows]);

  const patch = async (id: string, body: Record<string, unknown>) => {
    setRows((rs) => rs.map((r) => (r.id === id ? ({ ...r, ...body } as AlphaRecord) : r)));
    await fetch(`/api/alphas/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => undefined);
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this alpha and all of its runs?")) return;
    setRows((rs) => rs.filter((r) => r.id !== id));
    setCompare((c) => c.filter((x) => x !== id));
    await fetch(`/api/alphas/${id}`, { method: "DELETE" }).catch(() => undefined);
  };

  const compareSeries = compare
    .map((id, i) => {
      const alpha = rows.find((r) => r.id === id);
      const run = alpha?.lastRun ? curves[alpha.lastRun.id] : null;
      if (!alpha || !run) return null;
      return { name: alpha.name.slice(0, 28), color: COLORS[i % COLORS.length], values: run.curves.equity, labels: run.curves.dates };
    })
    .filter(Boolean) as { name: string; color: string; values: number[]; labels: string[] }[];

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-flare-400">alpha library</p>
          <h1 className="mt-1 text-xl font-semibold text-mist-100">{rows.length} saved alphas</h1>
          <p className="mt-1 text-[12px] text-mist-500">Every alpha keeps its configuration and the full metric set of its most recent simulation.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/lab" className="rounded-md bg-flare-500 px-3.5 py-2 text-[12px] font-semibold text-ink-950 transition hover:bg-flare-400">
            ⌁ new alpha
          </Link>
        </div>
      </header>

      {compareSeries.length >= 2 && (
        <Panel
          title="Equity overlay"
          subtitle={loadingCompare ? "loading stored runs…" : `${compareSeries.length} alphas, each on its own last run configuration`}
          right={<Button size="sm" variant="subtle" onClick={() => setCompare([])}>clear</Button>}
        >
          <LineChart
            labels={compareSeries[0].labels}
            series={compareSeries.map((s) => ({ name: s.name, color: s.color, values: s.values, width: 1.6 }))}
            height={260}
            yDigits={2}
          />
        </Panel>
      )}

      <Panel pad={false}>
        <div className="flex flex-wrap items-center gap-2 border-b border-white/6 p-3">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="search name, expression, tag, hypothesis…" className={cx(inputClass, "max-w-sm flex-1")} />
          <select value={status} onChange={(e) => setStatus(e.target.value)} className={cx(selectClass, "w-40")}>
            <option value="all">any status</option>
            <option value="draft">draft</option>
            <option value="research">research</option>
            <option value="candidate">candidate</option>
            <option value="production">production</option>
            <option value="retired">retired</option>
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className={cx(selectClass, "w-44")}>
            <option value="sharpe">sort · sharpe</option>
            <option value="ir">sort · IR</option>
            <option value="irPerSqrtTvr">sort · IR / √TVR</option>
            <option value="fitness">sort · fitness</option>
            <option value="totalReturn">sort · return</option>
            <option value="icMean">sort · IC</option>
            <option value="turnoverDaily">sort · turnover</option>
            <option value="updated">sort · updated</option>
            <option value="name">sort · name</option>
          </select>
          <span className="ml-auto font-mono text-[10px] text-mist-500">{filtered.length} shown · tick ☐ to overlay up to 4</span>
        </div>

        {filtered.length === 0 ? (
          <div className="p-4">
            <Empty title="No alphas match this filter" body="Clear the search box or run a new expression in the Alpha Lab." action={<Link href="/lab" className="rounded-md border border-flare-500/40 px-3 py-1.5 text-[12px] text-flare-300">open lab</Link>} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead className="border-b border-white/7 font-mono text-[10px] uppercase tracking-[0.12em] text-mist-500">
                <tr>
                  <th className="w-8 px-2 py-2"></th>
                  <th className="px-3 py-2 text-left">alpha</th>
                  <th className="px-2 py-2 text-left">status</th>
                  <th className="px-2 py-2 text-right">sharpe</th>
                  <th className="px-2 py-2 text-right" title="information ratio vs the equal-weight universe">IR</th>
                  <th className="px-2 py-2 text-right" title="IR divided by the square root of average daily turnover (%)">IR/√TVR</th>
                  <th className="px-2 py-2 text-right">return</th>
                  <th className="px-2 py-2 text-right">max dd</th>
                  <th className="px-2 py-2 text-right">IC</th>
                  <th className="px-2 py-2 text-right">t-stat</th>
                  <th className="px-2 py-2 text-right">turnover</th>
                  <th className="px-2 py-2 text-right">fitness</th>
                  <th className="px-2 py-2 text-right">runs</th>
                  <th className="px-3 py-2 text-right">actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => {
                  const m = a.lastRun?.metrics;
                  return (
                    <tr key={a.id} className={cx("border-b border-white/4 transition last:border-0 hover:bg-white/3", compare.includes(a.id) && "bg-flare-500/6")}>
                      <td className="px-2 py-2 text-center">
                        <input
                          type="checkbox"
                          checked={compare.includes(a.id)}
                          disabled={!a.lastRun}
                          onChange={() => toggleCompare(a)}
                          className="h-3.5 w-3.5 accent-flare-500 disabled:opacity-30"
                          title={a.lastRun ? "compare equity curve" : "no run stored yet"}
                        />
                      </td>
                      <td className="px-3 py-2">
                        <Link href={`/alphas/${a.id}`} className="group block max-w-[420px]">
                          <span className="flex items-center gap-1.5">
                            {a.favorite && <span className="text-warn">★</span>}
                            <span className="truncate text-[12.5px] font-medium text-mist-100 group-hover:text-flare-300">{a.name}</span>
                          </span>
                          <span className="num block truncate text-[10.5px] text-mist-500">{a.expression}</span>
                        </Link>
                      </td>
                      <td className="px-2 py-2">
                        <Badge tone={a.status === "production" ? "green" : a.status === "candidate" ? "teal" : a.status === "retired" ? "red" : "slate"}>{a.status}</Badge>
                      </td>
                      <td className={cx("num px-2 py-2 text-right font-semibold", signClass(m?.sharpe))}>{m ? fmt(m.sharpe) : "—"}</td>
                      <td className={cx("num px-2 py-2 text-right", signClass(m?.ir))}>
                        {m && Number.isFinite(m.ir) ? fmt(m.ir, 3) : "—"}
                        {a.reference && <span className="block text-[9px] text-mist-500">ref {a.reference.ir}</span>}
                      </td>
                      <td className="num px-2 py-2 text-right text-flare-300/90">
                        {m && Number.isFinite(m.irPerSqrtTvr) ? fmt(m.irPerSqrtTvr, 3) : "—"}
                        {a.reference && <span className="block text-[9px] text-mist-500">ref {a.reference.irPerSqrtTvr}</span>}
                      </td>
                      <td className={cx("num px-2 py-2 text-right", signClass(m?.totalReturn))}>{m ? fmtPct(m.totalReturn, 1) : "—"}</td>
                      <td className="num px-2 py-2 text-right text-neg/85">{m ? fmtPct(m.maxDrawdown, 1) : "—"}</td>
                      <td className={cx("num px-2 py-2 text-right", signClass(m?.icMean))}>{m ? fmt(m.icMean, 4) : "—"}</td>
                      <td className="num px-2 py-2 text-right text-mist-400">{m ? fmt(m.icTStat, 1) : "—"}</td>
                      <td className="num px-2 py-2 text-right text-mist-400">
                        {m && Number.isFinite(m.tvr) ? fmt(m.tvr, 3) : "—"}
                        {a.reference && <span className="block text-[9px] text-mist-500">ref {a.reference.tvr}</span>}
                      </td>
                      <td className="num px-2 py-2 text-right text-flare-300">{m ? fmt(m.fitness) : "—"}</td>
                      <td className="num px-2 py-2 text-right text-mist-500">{a.runCount}</td>
                      <td className="px-3 py-2">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => patch(a.id, { favorite: !a.favorite })} title="favourite" className="rounded px-1.5 py-1 text-[12px] text-mist-500 transition hover:text-warn">
                            {a.favorite ? "★" : "☆"}
                          </button>
                          <Link href={`/lab?alpha=${a.id}&expr=${encodeURIComponent(a.expression)}&name=${encodeURIComponent(a.name)}`} title="edit in lab" className="rounded px-1.5 py-1 font-mono text-[11px] text-mist-400 transition hover:text-flare-300">
                            edit
                          </Link>
                          <button onClick={() => remove(a.id)} title="delete" className="rounded px-1.5 py-1 text-[12px] text-mist-500 transition hover:text-neg">
                            ✕
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
