"use client";
import { useMemo, useState } from "react";
import type { BacktestResult, BacktestConfig } from "@/api/client";
import { fmt } from "@/api/client";
import { Card, Stat, Badge, inputCls } from "./ui";
import { BarList, Histogram, TimeSeriesChart, COLORS } from "@/charts/charts";

interface Props {
  result: BacktestResult;
  config: BacktestConfig;
  metricDefinitions?: Record<string, { label: string; unit: string; definition: string }>;
}

function rangeStats(net: number[], af: number) {
  const n = net.length;
  if (!n) return null;
  const m = net.reduce((a, b) => a + b, 0) / n;
  const v = n > 1 ? Math.sqrt(net.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1)) : 0;
  let e = 1,
    peak = 1,
    mdd = 0;
  for (const r of net) {
    e *= 1 + r;
    if (e > peak) peak = e;
    mdd = Math.min(mdd, e / peak - 1);
  }
  return { days: n, sharpe: v > 0 ? (m / v) * Math.sqrt(af) : null, annRet: Math.pow(e, af / n) - 1, vol: v * Math.sqrt(af), mdd, total: e - 1 };
}

export default function Dashboard({ result, config, metricDefinitions }: Props) {
  const { dates, series, metrics: m, diagnostics: d } = result;
  const [start, setStart] = useState(dates[0] ?? "");
  const [end, setEnd] = useState(dates[dates.length - 1] ?? "");
  const [page, setPage] = useState(0);
  const [showDefs, setShowDefs] = useState(false);

  const idx = useMemo(() => {
    let a = 0,
      b = dates.length;
    while (a < dates.length && dates[a] < start) a++;
    while (b > a && dates[b - 1] > end) b--;
    return [a, b] as const;
  }, [dates, start, end]);

  const rows = useMemo(() => {
    const [a, b] = idx;
    const out: Record<string, number | string | null>[] = [];
    let cg = 1,
      cn = 1,
      cb = 1,
      cl = 1,
      cs = 1,
      ca = 1,
      cc = 0,
      peak = 1;
    for (let i = a; i < b; i++) {
      cg *= 1 + series.gross[i];
      cn *= 1 + series.net[i];
      cl *= 1 + series.long[i];
      cs *= 1 + series.short[i];
      cc += series.cost[i];
      if (series.benchmark) cb *= 1 + (series.benchmark[i] || 0);
      if (series.active) ca *= 1 + (series.active[i] || 0);
      if (cn > peak) peak = cn;
      out.push({
        date: dates[i],
        gross: series.gross[i],
        net: series.net[i],
        cost: series.cost[i],
        cumGross: cg - 1,
        cumNet: cn - 1,
        cumBenchmark: series.benchmark ? cb - 1 : null,
        cumActive: series.active ? ca - 1 : null,
        cumLong: cl - 1,
        cumShort: cs - 1,
        cumCost: cc,
        equity: cn,
        drawdown: cn / peak - 1,
        turnover: series.turnover[i],
        rollingSharpe: Number.isFinite(series.rollingSharpe[i]) ? series.rollingSharpe[i] : null,
        rollingIr: Number.isFinite(series.rollingIr[i]) ? series.rollingIr[i] : null,
        nLong: series.nLong[i],
        nShort: series.nShort[i],
        grossExposure: series.grossExposure[i],
        netExposure: series.netExposure[i],
        benchmark: series.benchmark ? series.benchmark[i] : null,
        long: series.long[i],
        short: series.short[i],
      });
    }
    return out;
  }, [idx, dates, series]);

  const rs = useMemo(() => rangeStats(series.net.slice(idx[0], idx[1]), config.annualizationFactor), [series.net, idx, config.annualizationFactor]);
  const isFull = idx[0] === 0 && idx[1] === dates.length;
  const pageSize = 25;
  const tableRows = rows.slice().reverse().slice(page * pageSize, (page + 1) * pageSize);

  const quantileRows = d.quantiles.map((q) => ({ label: q.label, annualizedReturn: q.annualizedReturn, sharpe: q.sharpe }));
  const quantileCum = useMemo(() => {
    const n = d.quantiles[0]?.cum.length ?? 0;
    const step = Math.max(1, Math.floor(n / 800));
    const out: Record<string, number | string | null>[] = [];
    // quantile cum series are indexed by signal date (t) -> return date t+L; approximate with dates offset
    const off = dates.length - n;
    for (let i = 0; i < n; i += step) {
      const row: Record<string, number | string | null> = { date: dates[Math.min(dates.length - 1, Math.max(0, i + off))] };
      d.quantiles.forEach((q, k) => (row[`q${k}`] = Number.isFinite(q.cum[i]) ? q.cum[i] : null));
      out.push(row);
    }
    return out;
  }, [d.quantiles, dates]);

  const def = (k: string) => metricDefinitions?.[k]?.definition;
  const tone = (v: number | null, good: number, bad: number) => (v === null ? "neutral" : v >= good ? "good" : v <= bad ? "bad" : "neutral");

  return (
    <div className="space-y-4">
      {/* Summary */}
      <Card
        title="Performance summary"
        subtitle={`${dates[0]} → ${dates[dates.length - 1]} · ${m.numDays} return days · AF ${config.annualizationFactor} · ${config.compounding}`}
        actions={
          <button className="text-xs text-indigo-600 hover:underline" onClick={() => setShowDefs((s) => !s)}>
            {showDefs ? "Hide" : "Show"} metric definitions & conventions
          </button>
        }
      >
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-8">
          <Stat label={m.irIsMeanToVol ? "IR (mean/vol, no benchmark)" : "Information ratio"} value={fmt.num(m.ir)} tone={tone(m.ir, 1, 0)} hint={result.metricNotes.ir ? "no benchmark" : `vs ${config.benchmark}`} title={def("ir")} />
          <Stat label="IR / √TVR" value={fmt.num(m.irOverSqrtTvr)} tone={tone(m.irOverSqrtTvr, 1.5, 0)} hint={`TVR ${fmt.pct(m.tvr, 1)} ${config.tvrBasis === "annualized" ? "/yr" : "/day"}`} title={def("irOverSqrtTvr")} />
          <Stat label="Max drawdown" value={fmt.pct(m.maxDrawdown, 1)} tone={tone(m.maxDrawdown, -0.05, -0.2)} hint={m.drawdownDurationDays !== null ? `${m.drawdownDurationDays}d to trough · ${m.drawdownRecoveryDays === null ? "not recovered" : `${m.drawdownRecoveryDays}d recovery`}` : undefined} title={def("maxDrawdown")} />
          <Stat label="Sharpe" value={fmt.num(m.sharpe)} tone={tone(m.sharpe, 1, 0)} hint={`gross ${fmt.num(m.grossSharpe)}`} title={def("sharpe")} />
          <Stat label="Annualised return" value={fmt.pct(m.annualizedReturn)} tone={tone(m.annualizedReturn, 0.05, 0)} hint={`gross ${fmt.pct(m.grossAnnualizedReturn)}`} title={def("annualizedReturn")} />
          <Stat label="Annualised vol" value={fmt.pct(m.annualizedVol)} title={def("annualizedVol")} />
          <Stat label="Turnover" value={fmt.pct(m.tvrDaily, 1)} hint={`${fmt.num(m.annualizedTurnover, 1)}× / yr · ${config.turnoverConvention}`} title={def("tvr")} />
          <Stat label="Net after costs" value={fmt.pct(m.netTotalReturn, 1)} tone={tone(m.netTotalReturn, 0.1, 0)} hint={`costs ${fmt.pct(m.totalCosts, 2)} of book`} title={def("totalCosts")} />
        </div>
        {(result.metricNotes.ir || result.metricNotes.irOverSqrtTvr) && (
          <div className="mt-3 space-y-1">
            {result.metricNotes.ir && <p className="text-xs text-amber-700">⚠ {result.metricNotes.ir}</p>}
            {result.metricNotes.irOverSqrtTvr && <p className="text-xs text-amber-700">⚠ {result.metricNotes.irOverSqrtTvr}</p>}
          </div>
        )}
        <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1 text-xs text-slate-600 md:grid-cols-4">
          <span>Avg daily return: <b className="font-mono">{fmt.pct(m.avgDailyReturn, 3)}</b></span>
          <span>Win rate: <b className="font-mono">{fmt.pct(m.winRate, 1)}</b></span>
          <span>Tracking error: <b className="font-mono">{fmt.pct(m.trackingError)}</b></span>
          <span>Benchmark ann.: <b className="font-mono">{fmt.pct(m.benchmarkAnnualizedReturn)}</b></span>
          <span>Long side ann.: <b className="font-mono">{fmt.pct(m.longAnnualizedReturn)}</b></span>
          <span>Short side ann.: <b className="font-mono">{fmt.pct(m.shortAnnualizedReturn)}</b></span>
          <span>Skew / ex-kurt: <b className="font-mono">{fmt.num(m.skewness)} / {fmt.num(m.excessKurtosis)}</b></span>
          <span>Best / worst day: <b className="font-mono">{fmt.pct(m.bestDay)} / {fmt.pct(m.worstDay)}</b></span>
          <span>Avg positions L/S: <b className="font-mono">{fmt.num(m.avgLongPositions, 1)} / {fmt.num(m.avgShortPositions, 1)}</b></span>
          <span>Avg gross / net exposure: <b className="font-mono">{fmt.num(m.avgGrossExposure)} / {fmt.num(m.avgNetExposure, 3)}</b></span>
          <span>Rebalances / skipped: <b className="font-mono">{fmt.int(m.rebalances)} / {fmt.int(m.skippedDates)}</b></span>
          <span>Current drawdown: <b className="font-mono">{fmt.pct(m.currentDrawdown)}</b></span>
        </div>
        {showDefs && (
          <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 text-xs md:grid-cols-2">
            <div>
              <h4 className="mb-1 font-semibold text-slate-700">Execution conventions</h4>
              <ul className="space-y-1 text-slate-600">
                {Object.entries(result.convention).map(([k, v]) => (
                  <li key={k}>
                    <span className="font-medium text-slate-800">{k}:</span> {v}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="mb-1 font-semibold text-slate-700">Metric definitions</h4>
              <ul className="space-y-1 text-slate-600">
                {Object.entries(metricDefinitions ?? {}).map(([k, v]) => (
                  <li key={k}>
                    <span className="font-medium text-slate-800">{v.label}</span> <span className="text-slate-400">[{v.unit}]</span>: {v.definition}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Card>

      {/* Date range */}
      <Card title="Date range" subtitle="Filters the charts and daily table; headline metrics above always cover the full evaluation period.">
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-xs">
            <span className="mb-1 block text-slate-600">From</span>
            <input type="date" className={inputCls} value={start} min={dates[0]} max={dates[dates.length - 1]} onChange={(e) => { setStart(e.target.value); setPage(0); }} />
          </label>
          <label className="text-xs">
            <span className="mb-1 block text-slate-600">To</span>
            <input type="date" className={inputCls} value={end} min={dates[0]} max={dates[dates.length - 1]} onChange={(e) => { setEnd(e.target.value); setPage(0); }} />
          </label>
          <button className="rounded-md border border-slate-300 px-2 py-1.5 text-xs" onClick={() => { setStart(dates[0]); setEnd(dates[dates.length - 1]); }}>
            Reset
          </button>
          {rs && !isFull && (
            <div className="flex flex-wrap gap-2 text-xs text-slate-700">
              <Badge tone="info">{rs.days} days</Badge>
              <Badge>Sharpe {fmt.num(rs.sharpe)}</Badge>
              <Badge>Ann. {fmt.pct(rs.annRet)}</Badge>
              <Badge>Vol {fmt.pct(rs.vol)}</Badge>
              <Badge tone="warn">MDD {fmt.pct(rs.mdd, 1)}</Badge>
              <Badge>Total {fmt.pct(rs.total, 1)}</Badge>
            </div>
          )}
        </div>
      </Card>

      {/* Charts */}
      <div className="grid gap-4 xl:grid-cols-2">
        <Card title="Cumulative returns" subtitle="Compounded; gross vs net of costs (and benchmark if available)">
          <TimeSeriesChart data={rows} percent zeroLine series={[{ key: "cumNet", label: "Net" }, { key: "cumGross", label: "Gross", dashed: true }, ...(series.benchmark ? [{ key: "cumBenchmark", label: `Benchmark (${config.benchmark})`, color: "#64748b" }] : [])]} />
        </Card>
        <Card title="Equity curve (net)" subtitle="Starts at 1.0 at the first return date of the selected range">
          <TimeSeriesChart data={rows} series={[{ key: "equity", label: "Equity", color: "#0f766e" }]} />
        </Card>
        <Card title="Drawdown" subtitle={`Max ${fmt.pct(m.maxDrawdown, 1)} · longest underwater ${m.longestUnderwaterDays} days`}>
          <TimeSeriesChart data={rows} percent area series={[{ key: "drawdown", label: "Drawdown", color: "#e11d48" }]} />
        </Card>
        <Card title={`Rolling IR & Sharpe (${config.rollingWindow}d)`} subtitle="Annualised; IR uses active returns when a benchmark is set">
          <TimeSeriesChart data={rows} zeroLine series={[{ key: "rollingSharpe", label: "Rolling Sharpe" }, { key: "rollingIr", label: "Rolling IR", color: "#0891b2" }]} />
        </Card>
        <Card title="Turnover over time" subtitle={`${config.turnoverConvention} traded fraction of book on each return date`}>
          <TimeSeriesChart data={rows} percent series={[{ key: "turnover", label: "Turnover", color: "#d97706" }]} />
        </Card>
        <Card title="Daily net return distribution" subtitle={`skew ${fmt.num(m.skewness)} · excess kurtosis ${fmt.num(m.excessKurtosis)}`}>
          <Histogram edges={d.returnHistogram.edges} counts={d.returnHistogram.counts} percent />
        </Card>
        <Card title="Long vs short performance" subtitle="Cumulative contribution of each leg (gross)">
          <TimeSeriesChart data={rows} percent zeroLine series={[{ key: "cumLong", label: "Long leg", color: "#16a34a" }, { key: "cumShort", label: "Short leg", color: "#e11d48" }]} />
        </Card>
        {series.active ? (
          <Card title="Benchmark-relative performance" subtitle={`Cumulative active return (net − ${config.benchmark}) · TE ${fmt.pct(m.trackingError)}`}>
            <TimeSeriesChart data={rows} percent zeroLine series={[{ key: "cumActive", label: "Active", color: "#7c3aed" }]} />
          </Card>
        ) : (
          <Card title="Benchmark-relative performance" subtitle="Set a benchmark field (e.g. ret1_spx) in the configuration to enable">
            <div className="flex h-[260px] items-center justify-center text-sm text-slate-400">No benchmark configured</div>
          </Card>
        )}
      </div>

      {/* Diagnostics */}
      <Card title="Signal diagnostics" subtitle="Coverage is measured against the live universe (securities with a return on that date)">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-8">
          <Stat label="Coverage" value={fmt.pct(d.signal.coverage, 1)} tone={d.signal.coverage > 0.8 ? "good" : d.signal.coverage > 0.5 ? "warn" : "bad"} />
          <Stat label="Missing" value={fmt.pct(d.signal.missingPct, 1)} />
          <Stat label="Exact zeros" value={fmt.pct(d.signal.zeroPct, 1)} />
          <Stat label="Avg names / day" value={fmt.num(d.signal.avgNamesPerDate, 1)} />
          <Stat label="Warm-up" value={`${d.signal.warmupDays}d`} hint={d.signal.firstValidDate ?? ""} />
          <Stat label="Rank autocorr." value={fmt.num(d.rankAutocorrelation, 3)} hint="day-to-day rank stability" />
          <Stat label="Signal mean / std" value={<span className="text-sm">{fmt.num(d.signal.mean, 4)} / {fmt.num(d.signal.std, 4)}</span>} />
          <Stat label="Missing returns held" value={fmt.int(d.missingReturnsOnHeld)} hint="position-days with ret=NaN → 0" />
        </div>
        <div className="mt-4 grid gap-4 xl:grid-cols-2">
          <div>
            <h4 className="mb-1 text-xs font-semibold text-slate-600">Alpha value distribution (clipped at ±4σ)</h4>
            <Histogram edges={d.signalHistogram.edges} counts={d.signalHistogram.counts} />
          </div>
          <div>
            <h4 className="mb-1 text-xs font-semibold text-slate-600">Cross-sectional rank distribution (uniform ⇒ no tie clusters)</h4>
            <Histogram edges={d.rankHistogram.edges} counts={d.rankHistogram.counts} color="#0891b2" />
          </div>
        </div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card title={`Quantile portfolios (${config.numQuantiles} buckets)`} subtitle="Equal-weighted, rebalanced daily by cross-sectional rank, same lag as the strategy; gross of costs">
          <BarList rows={quantileRows} valueKey="annualizedReturn" labelKey="label" />
          <div className="mt-2">
            <TimeSeriesChart data={quantileCum} percent zeroLine height={220} series={d.quantiles.map((q, k) => ({ key: `q${k}`, label: q.label, color: COLORS[k % COLORS.length] }))} />
          </div>
        </Card>
        <Card title={d.groupExposure ? `Exposure by ${d.groupExposure.field}` : "Exposure by group"} subtitle="Average long / short weight per group over the evaluation period">
          {d.groupExposure ? (
            <>
              <BarList rows={d.groupExposure.rows.map((r) => ({ group: r.group, avgNet: r.avgNet, avgLong: r.avgLong, avgShort: r.avgShort }))} valueKey="avgNet" labelKey="group" />
              <div className="mt-2 max-h-48 overflow-auto">
                <table className="w-full text-xs">
                  <thead className="text-slate-500">
                    <tr>
                      <th className="text-left">Group</th>
                      <th className="text-right">Avg long</th>
                      <th className="text-right">Avg short</th>
                      <th className="text-right">Avg net</th>
                      <th className="text-right">Avg gross</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono">
                    {d.groupExposure.rows.map((r) => (
                      <tr key={r.group} className="border-t border-slate-100">
                        <td>{r.group}</td>
                        <td className="text-right">{fmt.pct(r.avgLong, 2)}</td>
                        <td className="text-right">{fmt.pct(r.avgShort, 2)}</td>
                        <td className="text-right">{fmt.pct(r.avgNet, 2)}</td>
                        <td className="text-right">{fmt.pct(r.avgGross, 2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="text-sm text-slate-400">No sector / industry / subindustry field in the dataset.</div>
          )}
        </Card>
      </div>

      <Card title="Turnover & transaction-cost analysis" subtitle={`${config.transactionCostBps} bps cost + ${config.slippageBps} bps slippage on traded notional, charged on the first return date after each rebalance`}>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
          <Stat label="Daily mean turnover" value={fmt.pct(m.tvrDaily, 2)} />
          <Stat label="Annualised turnover" value={`${fmt.num(m.annualizedTurnover, 1)}×`} />
          <Stat label="Total costs" value={fmt.pct(m.totalCosts, 2)} />
          <Stat label="Avg daily cost" value={fmt.pct(m.avgDailyCost, 4)} />
          <Stat label="Cost drag (ann.)" value={fmt.pct(m.grossAnnualizedReturn !== null && m.annualizedReturn !== null ? m.grossAnnualizedReturn - m.annualizedReturn : null, 2)} />
        </div>
        <div className="mt-3">
          <TimeSeriesChart data={rows} percent height={200} series={[{ key: "cumCost", label: "Cumulative costs", color: "#d97706" }]} />
        </div>
      </Card>

      <Card title="Daily values" subtitle="Most recent first within the selected range">
        <div className="overflow-auto">
          <table className="w-full text-xs">
            <thead className="text-slate-500">
              <tr>
                {["Date", "Gross", "Net", "Cost", "Cum net", "Drawdown", "Turnover", "Long", "Short", "#L", "#S", "Bench", "Roll. Sharpe"].map((h) => (
                  <th key={h} className="whitespace-nowrap px-2 py-1 text-right first:text-left">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="font-mono">
              {tableRows.map((r) => (
                <tr key={r.date as string} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-2 py-1">{r.date}</td>
                  <td className={`px-2 text-right ${(r.gross as number) < 0 ? "text-rose-700" : "text-emerald-700"}`}>{fmt.pct(r.gross as number, 3)}</td>
                  <td className={`px-2 text-right ${(r.net as number) < 0 ? "text-rose-700" : "text-emerald-700"}`}>{fmt.pct(r.net as number, 3)}</td>
                  <td className="px-2 text-right">{fmt.pct(r.cost as number, 4)}</td>
                  <td className="px-2 text-right">{fmt.pct(r.cumNet as number, 2)}</td>
                  <td className="px-2 text-right">{fmt.pct(r.drawdown as number, 2)}</td>
                  <td className="px-2 text-right">{fmt.pct(r.turnover as number, 1)}</td>
                  <td className="px-2 text-right">{fmt.pct(r.long as number, 3)}</td>
                  <td className="px-2 text-right">{fmt.pct(r.short as number, 3)}</td>
                  <td className="px-2 text-right">{r.nLong}</td>
                  <td className="px-2 text-right">{r.nShort}</td>
                  <td className="px-2 text-right">{fmt.pct(r.benchmark as number | null, 3)}</td>
                  <td className="px-2 text-right">{fmt.num(r.rollingSharpe as number | null)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-slate-600">
          <span>
            {rows.length} rows · page {page + 1} / {Math.max(1, Math.ceil(rows.length / pageSize))}
          </span>
          <div className="flex gap-2">
            <button className="rounded border border-slate-300 px-2 py-1 disabled:opacity-40" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
              Prev
            </button>
            <button className="rounded border border-slate-300 px-2 py-1 disabled:opacity-40" disabled={(page + 1) * pageSize >= rows.length} onClick={() => setPage((p) => p + 1)}>
              Next
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}
