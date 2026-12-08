import Link from "next/link";
import { overview } from "@/lib/store";
import { CATALOG, DATASETS } from "@/lib/catalog";
import { Badge, Panel, Stat, cx, fmt, fmtPct, signClass } from "@/components/ui";

export const dynamic = "force-dynamic";

const CATEGORY_TONE: Record<string, "teal" | "amber" | "green" | "blue" | "slate"> = {
  Technical: "blue",
  Fundamental: "amber",
  Seasonality: "slate",
  Macro: "green",
  ETF: "teal",
};

export default async function OverviewPage() {
  const o = await overview();
  const categoryCounts = CATALOG.reduce<Record<string, number>>((acc, c) => {
    acc[c.category] = (acc[c.category] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      <header className="grid-backdrop relative overflow-hidden rounded-xl border border-white/7 bg-ink-900/60 px-5 py-6">
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-flare-400">trexsim alpha workbench</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-mist-100">Test your alphas against real market data</h1>
            <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-mist-400">
              Write T-RexSim-style scripts over the {o.variableCount} descriptors in your sheet. Prices, volume and dividends come from Yahoo Finance, fundamentals
              from SEC EDGAR XBRL (dated by the 8-K earnings release), classification from SIC codes and macro from FRED — so IR, TVR and drawdown mean something
              before you spend a slot on the production engine.
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/lab"
              className="rounded-md bg-flare-500 px-4 py-2.5 text-[12px] font-semibold text-ink-950 shadow-[0_0_28px_-8px_rgba(23,201,168,0.9)] transition hover:bg-flare-400"
            >
              ⌁ open alpha lab
            </Link>
            <Link href="/catalog" className="rounded-md border border-white/10 bg-white/4 px-4 py-2.5 text-[12px] text-mist-200 transition hover:border-flare-500/40 hover:text-flare-300">
              browse descriptors
            </Link>
          </div>
        </div>
      </header>

      {o.data.available ? (
        <div className="rounded-lg border border-pos/20 bg-pos/6 px-4 py-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-pos">real data loaded</span>
            <span className="num text-[12px] text-mist-200">
              {o.data.names} US equities · {o.data.start} → {o.data.end} · {o.data.days} trading days
            </span>
            <Link href="/docs#data" className="ml-auto font-mono text-[11px] text-flare-400 hover:underline">sources &amp; caveats →</Link>
          </div>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-mist-400">
            Universe = currently listed Nasdaq/NYSE names ranked by liquidity, so results carry survivorship bias. First/last-hour fields cover only the last ~2 years;
            skew / std / trade-count intraday fields have no free source and are NaN (see each alpha&apos;s data-provenance panel).
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-warn/30 bg-warn/8 px-4 py-3 text-[12px] text-warn">
          No real dataset found in ./data — the engine is falling back to a simulated panel. Run <span className="num">node scripts/ingest.mjs</span>.
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-8">
        <Stat label="alphas saved" value={o.alphaCount} tone="accent" sub={`${o.runCount} simulation runs`} />
        <Stat label="best sharpe" value={fmt(o.bestSharpe)} tone={o.bestSharpe >= 1 ? "pos" : "neutral"} sub="across library" />
        <Stat label="mean sharpe" value={fmt(o.avgSharpe)} sub="all successful runs" />
        <Stat label="best IR (daily)" value={fmt(o.bestIr, 3)} tone={o.bestIr >= 0.05 ? "pos" : o.bestIr < 0 ? "neg" : "neutral"} sub={`mean ${fmt(o.avgIr, 3)}`} />
        <Stat label="best IR / √TVR" value={fmt(o.bestIrPerTvr, 3)} tone="accent" sub="information per unit of trading" />
        <Stat label="mean IC" value={fmt(o.avgIc, 4)} tone={o.avgIc >= 0 ? "pos" : "neg"} sub="signal vs next-day return" />
        <Stat label="descriptors" value={o.variableCount} sub={`${o.datasetCount} datasets`} />
        <Stat label="execution" value="delay 1" sub="positions from t → return at t+1" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Panel
          title="Leaderboard"
          subtitle="best run per alpha, ranked by Sharpe"
          right={<Link href="/alphas" className="font-mono text-[11px] text-flare-400 hover:underline">all alphas →</Link>}
          pad={false}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead className="border-b border-white/7 font-mono text-[10px] uppercase tracking-[0.12em] text-mist-500">
                <tr>
                  <th className="px-3 py-2 text-left">#</th>
                  <th className="px-3 py-2 text-left">expression</th>
                  <th className="px-3 py-2 text-right">sharpe</th>
                  <th className="px-3 py-2 text-right" title="information ratio vs the equal-weight universe">IR</th>
                  <th className="px-3 py-2 text-right" title="IR divided by the square root of average daily turnover (%)">IR/√TVR</th>
                  <th className="px-3 py-2 text-right">return</th>
                  <th className="px-3 py-2 text-right">max dd</th>
                  <th className="px-3 py-2 text-right">IC</th>
                  <th className="px-3 py-2 text-right">t-stat</th>
                  <th className="px-3 py-2 text-right">turnover</th>
                  <th className="px-3 py-2 text-right">fitness</th>
                </tr>
              </thead>
              <tbody>
                {o.leaderboard.map((r, i) => (
                  <tr key={r.id} className="border-b border-white/4 transition last:border-0 hover:bg-white/3">
                    <td className="num px-3 py-2 text-mist-500">{i + 1}</td>
                    <td className="px-3 py-2">
                      <Link href={r.alphaId ? `/alphas/${r.alphaId}` : `/lab?expr=${encodeURIComponent(r.expression)}`} className="group block max-w-[380px]">
                        <span className="block truncate text-[12px] text-mist-200 group-hover:text-flare-300">{r.name}</span>
                        <span className="num block truncate text-[10.5px] text-mist-500">{r.expression}</span>
                      </Link>
                    </td>
                    <td className={cx("num px-3 py-2 text-right font-semibold", signClass(r.metrics.sharpe))}>{fmt(r.metrics.sharpe)}</td>
                    <td className={cx("num px-3 py-2 text-right", signClass(r.metrics.ir))}>{Number.isFinite(r.metrics.ir) ? fmt(r.metrics.ir, 3) : "—"}</td>
                    <td className="num px-3 py-2 text-right text-flare-300/90">
                      {Number.isFinite(r.metrics.irPerSqrtTvr) ? fmt(r.metrics.irPerSqrtTvr, 3) : "—"}
                    </td>
                    <td className={cx("num px-3 py-2 text-right", signClass(r.metrics.totalReturn))}>{fmtPct(r.metrics.totalReturn, 1)}</td>
                    <td className="num px-3 py-2 text-right text-neg/90">{fmtPct(r.metrics.maxDrawdown, 1)}</td>
                    <td className={cx("num px-3 py-2 text-right", signClass(r.metrics.icMean))}>{fmt(r.metrics.icMean, 4)}</td>
                    <td className="num px-3 py-2 text-right text-mist-400">{fmt(r.metrics.icTStat, 1)}</td>
                    <td className="num px-3 py-2 text-right text-mist-400">{fmt(r.metrics.turnoverDaily, 1)}%</td>
                    <td className="num px-3 py-2 text-right text-flare-300">{fmt(r.metrics.fitness)}</td>
                  </tr>
                ))}
                {!o.leaderboard.length && (
                  <tr>
                    <td colSpan={11} className="px-3 py-10 text-center text-[12px] text-mist-500">
                      no successful runs yet — <Link href="/lab" className="text-flare-400 hover:underline">run your first alpha</Link>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title="Descriptor coverage" subtitle="variables per dataset group">
            <div className="space-y-2">
              {DATASETS.map((d) => {
                const pct = (d.count / CATALOG.length) * 100;
                return (
                  <div key={d.name}>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="num truncate text-[11px] text-mist-300">{d.name.replace("GROUP_", "")}</span>
                      <span className="num shrink-0 text-[10px] text-mist-500">{d.count}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/5">
                      <div className="h-full rounded-full bg-flare-500/70" style={{ width: `${Math.max(3, pct)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-white/6 pt-3">
              {Object.entries(categoryCounts).map(([k, v]) => (
                <Badge key={k} tone={CATEGORY_TONE[k] ?? "slate"}>
                  {k} · {v}
                </Badge>
              ))}
            </div>
          </Panel>

          <Panel title="Recent runs" subtitle="newest first" pad={false}>
            <div className="divide-y divide-white/4">
              {o.recent.slice(0, 8).map((r) => (
                <div key={r.id} className="flex items-center gap-2 px-3 py-2">
                  <span className={cx("h-1.5 w-1.5 shrink-0 rounded-full", r.status === "ok" ? "bg-pos" : "bg-neg")} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[11.5px] text-mist-200">{r.name}</div>
                    <div className="num truncate text-[10px] text-mist-500">{r.expression}</div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className={cx("num text-[11px]", signClass(r.metrics.sharpe))}>{fmt(r.metrics.sharpe)}</div>
                    <div className="num text-[9.5px] text-mist-500">{r.durationMs} ms</div>
                  </div>
                </div>
              ))}
              {!o.recent.length && <p className="px-3 py-6 text-center text-[11px] text-mist-500">nothing run yet</p>}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
