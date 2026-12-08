"use client";

import { useState } from "react";
import type { BacktestResult, Metrics } from "@/lib/engine/backtest";
import type { Reference } from "@/lib/alpha-library";
import { BarChart, Heatmap, LineChart } from "./charts";
import { Badge, Button, KV, Panel, Stat, Tabs, cx, fmt, fmtPct, signClass } from "./ui";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type TabId = "performance" | "risk" | "ic" | "quantiles" | "monthly" | "positions";

export function assessment(r: BacktestResult): { tone: "good" | "watch" | "bad"; headline: string; notes: string[] } {
  const m = r.metrics;
  const notes: string[] = [];
  let score = 0;
  if (!r.ok) return { tone: "bad", headline: "run failed", notes: [r.error?.message ?? "unknown error"] };
  if (Math.abs(m.icTStat) >= 3) { score += 2; notes.push(`IC t-stat ${m.icTStat.toFixed(2)} — the signal/return link is statistically meaningful in-sample.`); }
  else if (Math.abs(m.icTStat) >= 2) { score += 1; notes.push(`IC t-stat ${m.icTStat.toFixed(2)} — suggestive but thin; extend the window or widen the universe.`); }
  else notes.push(`IC t-stat ${m.icTStat.toFixed(2)} — indistinguishable from noise on this sample.`);

  if (m.turnoverDaily > 120) notes.push(`Daily turnover ${m.turnoverDaily.toFixed(0)}% eats ${m.costDrag.toFixed(1)}% of gross return; add decay or a slower rebalance.`);
  else if (m.turnoverDaily > 50) notes.push(`TVR ${m.tvr.toFixed(2)} is workable but cost-sensitive above 10 bps.`);
  else { score += 1; notes.push(`TVR ${m.tvr.toFixed(3)} — capacity friendly.`); }

  const irAnn = Number.isFinite(m.irAnn) ? m.irAnn : 0;
  if (m.ir >= 0.1) { score += 1; notes.push(`IR ${m.ir.toFixed(3)} per day (${irAnn.toFixed(2)} annualised) — strong for a dollar-neutral book.`); }
  else if (m.ir <= -0.03) notes.push(`IR ${m.ir.toFixed(3)} per day is clearly negative — the sign of the expression may be flipped.`);
  if (m.tvr > 0)
    notes.push(`IR / √TVR = ${m.irPerSqrtTvr.toFixed(3)} (TVR ${m.tvr.toFixed(3)} = Σ|Δw| / Σ|w|). Above ~0.2 the edge is cheap to express; near zero the book churns faster than it learns.`);
  if (r.dataQuality?.some((d) => d.status === "unavailable"))
    notes.push(`No real data exists for ${r.dataQuality.filter((d) => d.status === "unavailable").map((d) => d.name).join(", ")} — those legs are NaN and contribute nothing.`);

  const qv = r.quantileReturns.values;
  if (qv.length >= 3) {
    const monotone = qv.every((v, i) => i === 0 || v >= qv[i - 1] - 0.5);
    const reverse = qv.every((v, i) => i === 0 || v <= qv[i - 1] + 0.5);
    if (monotone) { score += 1; notes.push("Quantile returns increase monotonically — the signal orders the cross-section, not just the tails."); }
    else if (reverse) notes.push("Quantile returns decrease monotonically — flip the sign of the expression.");
    else notes.push("Quantile returns are non-monotonic — the edge may live only in the extreme buckets.");
  }
  if (m.sharpe > 1.5 && m.maxDrawdown > -15) { score += 1; notes.push(`Sharpe ${m.sharpe.toFixed(2)} with ${m.maxDrawdown.toFixed(1)}% drawdown — strong risk-adjusted profile.`); }
  if (m.signalCoverage < 0.4) notes.push(`Signal coverage is ${(m.signalCoverage * 100).toFixed(0)}% of the panel — many names never get a position (check descriptor coverage).`);
  if (m.avgPositions < 20) notes.push(`Only ~${m.avgPositions} names held on average; concentration risk is high.`);

  const tone = score >= 3 ? "good" : score >= 1 ? "watch" : "bad";
  const headline = score >= 3 ? "promising" : score >= 1 ? "mixed" : "weak";
  return { tone, headline, notes };
}

export function ResultsPanel({
  result,
  onSave,
  saved,
  busy,
  reference,
}: {
  result: BacktestResult | null;
  onSave?: () => void;
  saved?: boolean;
  busy?: boolean;
  reference?: Reference | null;
}) {
  const [tab, setTab] = useState<TabId>("performance");
  if (!result) return null;
  const m = result.metrics;
  const a = assessment(result);

  if (!result.ok) {
    return (
      <Panel title="Run failed" subtitle={result.error ? `char ${result.error.pos}` : undefined}>
        <div className="rounded-md border border-neg/30 bg-neg/8 p-4">
          <p className="text-[13px] text-mist-100">{result.error?.message}</p>
          {result.error?.snippet && (
            <pre className="num mt-2 overflow-x-auto rounded bg-ink-950/70 px-2 py-1.5 text-[11px] text-neg/90">{result.error.snippet}</pre>
          )}
          <p className="mt-3 text-[11px] leading-relaxed text-mist-500">
            Unknown identifiers are underlined in the editor. Check the exact descriptor name in the Data Catalogue — operators are listed under
            Operators.
          </p>
        </div>
      </Panel>
    );
  }

  const c = result.curves;
  const equitySeries = [
    { name: "alpha (net)", color: "var(--color-flare-400)", values: c.equity, fill: true, width: 1.8 },
    { name: "gross", color: "var(--color-mist-400)", values: c.gross, dashed: true, width: 1 },
    { name: "universe EW", color: "var(--color-info)", values: c.benchmark, dashed: true, width: 1.2 },
  ];

  return (
    <div className="space-y-4">
      {result.dataMode === "synthetic" && (
        <div className="rounded-md border border-warn/30 bg-warn/8 px-3 py-2 text-[12px] text-warn">
          Simulated panel — no real dataset is loaded, so these statistics are not meaningful. Run <span className="num">node scripts/ingest.mjs</span>.
        </div>
      )}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-7">
        <Stat label="IR" value={fmt(m.ir, 3)} tone={m.ir >= 0.05 ? "pos" : m.ir < 0 ? "neg" : "neutral"} sub={`annualised ${fmt(m.irAnn)}`} hint="Daily information ratio of the book's PnL: mean / std of daily PnL (T-RexSim convention)" />
        <Stat label="Ret" value={fmt(m.ret, 3)} tone={m.ret >= 0 ? "pos" : "neg"} sub={`cagr ${fmtPct(m.cagr)}`} hint="Annualised mean daily PnL per unit of the one-side book" />
        <Stat label="TVR" value={fmt(m.tvr, 3)} sub={`cost drag ${fmt(m.costDrag, 2)}%`} hint="Average daily turnover: Σ|Δw| / Σ|w| (2.0 = whole book replaced)" />
        <Stat label="DD" value={fmt(Math.abs(m.maxDrawdown), 1)} tone="neg" sub={`calmar ${fmt(m.calmar)}`} hint="Maximum drawdown, %" />
        <Stat label="IR / √TVR" value={fmt(m.irPerSqrtTvr, 3)} tone={m.irPerSqrtTvr >= 0.15 ? "pos" : m.irPerSqrtTvr < 0 ? "neg" : "neutral"} sub={`TVR ${fmt(m.tvr, 3)}`} hint="Information per unit of trading: IR divided by the square root of TVR" />
        <Stat label="Book" value={`${fmt(m.longBook, 2)}x${fmt(m.shortBook, 2)}`} sub={`avg gross ${fmt(m.longBook + m.shortBook, 2)}`} hint="Average long × short book size" />
        <Stat label="Stocks" value={`${m.longCount}x${m.shortCount}`} sub={`${m.tradingDays} days · cov ${(m.signalCoverage * 100).toFixed(0)}%`} hint="Average number of long × short names held" />
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="sharpe (ann.)" value={fmt(m.sharpe)} tone={m.sharpe >= 1 ? "pos" : m.sharpe < 0 ? "neg" : "neutral"} sub={`sortino ${fmt(m.sortino)}`} />
        <Stat label="fitness" value={fmt(m.fitness)} tone="accent" sub={`margin ${fmt(m.margin)}`} />
        <Stat label="IC mean" value={fmt(m.icMean, 4)} tone={m.icMean >= 0 ? "pos" : "neg"} sub={`rank IC ${fmt(m.rankIcMean, 4)}`} />
        <Stat label="IC t-stat" value={fmt(m.icTStat)} tone={Math.abs(m.icTStat) >= 2 ? "pos" : "neutral"} sub={`IR ${fmt(m.icIr)}`} />
      </div>
      {reference && <ReferenceTable m={m} reference={reference} />}

      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <Panel
          pad={false}
          title={<span className="flex items-center gap-2">results <Badge tone={a.tone === "good" ? "green" : a.tone === "watch" ? "amber" : "red"}>{a.headline}</Badge></span>}
          subtitle={`${result.config.stocks} names · ${result.config.days} days · seed ${result.config.seed} · ${result.durationMs} ms`}
          right={
            onSave && (
              <Button size="sm" variant={saved ? "subtle" : "primary"} onClick={onSave} disabled={busy}>
                {saved ? "✓ saved" : "save to library"}
              </Button>
            )
          }
        >
          <div className="px-4 pt-3">
            <Tabs
              active={tab}
              onChange={setTab}
              tabs={[
                { id: "performance", label: "Performance" },
                { id: "risk", label: "Risk" },
                { id: "ic", label: "IC analysis" },
                { id: "quantiles", label: "Quantiles", badge: String(result.quantileReturns.values.length) },
                { id: "monthly", label: "Monthly" },
                { id: "positions", label: "Holdings", badge: String(result.positions.long.length + result.positions.short.length) },
              ]}
            />
          </div>
          <div className="p-4">
            {tab === "performance" && (
              <div className="space-y-5">
                <div>
                  <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-mist-500">cumulative net return (growth of 1)</div>
                  <LineChart labels={c.dates} series={equitySeries} height={260} yDigits={2} />
                </div>
                <div>
                  <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-mist-500">drawdown</div>
                  <LineChart
                    labels={c.dates}
                    series={[{ name: "drawdown", color: "var(--color-neg)", values: c.drawdown, fill: true, width: 1.2 }]}
                    height={120}
                    yDigits={1}
                    ySuffix="%"
                    zeroLine
                  />
                </div>
              </div>
            )}

            {tab === "risk" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-md border border-white/6 bg-ink-850/60 p-3">
                  <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-mist-500">return distribution</div>
                  <KV k="average daily pnl" v={`${fmt(m.avgDailyPnl, 2)} bp`} />
                  <KV k="annualised volatility" v={`${fmt(m.volatility)}%`} />
                  <KV k="best day" v={<span className="text-pos">{fmtPct(m.bestDay)}</span>} />
                  <KV k="worst day" v={<span className="text-neg">{fmtPct(m.worstDay)}</span>} />
                  <KV k="positive days" v={`${fmt(m.hitRate, 1)}%`} />
                  <KV k="skewness" v={fmt(m.skew)} />
                  <KV k="excess kurtosis" v={fmt(m.kurtosis)} />
                </div>
                <div className="rounded-md border border-white/6 bg-ink-850/60 p-3">
                  <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-mist-500">relative to universe</div>
                  <KV k="IR (daily)" v={<span className={signClass(m.ir)}>{fmt(m.ir, 3)}</span>} />
                  <KV k="IR (annualised)" v={<span className={signClass(m.irAnn)}>{fmt(m.irAnn)}</span>} />
                  <KV k="TVR  Σ|Δw| / Σ|w|" v={fmt(m.tvr, 3)} />
                  <KV k="IR / √TVR" v={<span className={signClass(m.irPerSqrtTvr)}>{fmt(m.irPerSqrtTvr, 3)}</span>} />
                  <KV k="tracking error vs universe (ann.)" v={`${fmt(m.trackingError)}%`} />
                  <KV k="universe return" v={`${fmt(m.benchmarkReturn)}%`} />
                  <KV k="alpha vs universe" v={<span className={signClass(m.alphaVsBenchmark)}>{fmt(m.alphaVsBenchmark)} pts</span>} />
                  <p className="mt-2 text-[10.5px] leading-relaxed text-mist-500">
                    IR = mean(daily PnL) / std(daily PnL) — the T-RexSim daily figure. TVR = Σ|Δw| / Σ|w|. IR/√TVR discounts signals that only
                    work by trading the whole book every day.
                  </p>
                </div>
                <div className="rounded-md border border-white/6 bg-ink-850/60 p-3">
                  <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-mist-500">exposure & cost</div>
                  <KV k="long/short spread (ann.)" v={<span className={signClass(m.longShortSpread)}>{fmtPct(m.longShortSpread)}</span>} />
                  <KV k="daily turnover" v={`${fmt(m.turnoverDaily, 2)}%`} />
                  <KV k="cost drag" v={`${fmt(m.costDrag, 2)}%`} />
                  <KV k="avg positions held" v={String(m.avgPositions)} />
                  <KV k="trading days evaluated" v={String(m.tradingDays)} />
                  <KV k="signal coverage" v={`${fmt(m.signalCoverage * 100, 1)}%`} />
                </div>
              </div>
            )}

            {tab === "ic" && (
              <div className="space-y-5">
                <div>
                  <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-mist-500">daily information coefficient</div>
                  <BarChart labels={result.icSeries.dates} values={result.icSeries.ic} height={130} yDigits={3} ySuffix="" showValues={false} />
                </div>
                <div>
                  <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-mist-500">cumulative IC</div>
                  <LineChart
                    labels={result.icSeries.dates}
                    series={[
                      { name: "Σ IC", color: "var(--color-flare-400)", values: result.icSeries.cumulative, fill: true, width: 1.8 },
                      { name: "rank IC", color: "var(--color-info)", values: result.icSeries.rankIc, dashed: true, width: 1 },
                    ]}
                    height={170}
                    yDigits={3}
                    zeroLine
                  />
                </div>
                <div className="grid gap-2 sm:grid-cols-4">
                  <Stat label="IC mean" value={fmt(m.icMean, 4)} tone={m.icMean >= 0 ? "pos" : "neg"} />
                  <Stat label="IC std" value={fmt(m.icStd, 4)} />
                  <Stat label="IC IR" value={fmt(m.icIr)} tone={m.icIr >= 0.05 ? "pos" : "neutral"} />
                  <Stat label="IC > 0" value={`${fmt(m.icPositivePct, 1)}%`} />
                </div>
              </div>
            )}

            {tab === "quantiles" && (
              <div className="space-y-4">
                <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-mist-500">
                  annualised mean next-day return by signal quantile · unhedged, so every bucket carries the market beta ({result.config.portfolio.replace(/_/g, " ")})
                </div>
                <BarChart labels={result.quantileReturns.labels} values={result.quantileReturns.values} height={200} />
                <div className="grid gap-2 sm:grid-cols-3">
                  <Stat label={`long leg (Q${result.config.quantiles})`} value={fmtPct(result.quantileReturns.values.at(-1) ?? 0)} tone={(result.quantileReturns.values.at(-1) ?? 0) >= 0 ? "pos" : "neg"} />
                  <Stat label="short leg (Q1)" value={fmtPct(result.quantileReturns.values[0] ?? 0)} tone={(result.quantileReturns.values[0] ?? 0) <= 0 ? "pos" : "neg"} />
                  <Stat label="spread" value={fmtPct(m.longShortSpread)} tone={m.longShortSpread >= 0 ? "pos" : "neg"} />
                </div>
                <p className="font-mono text-[10px] leading-relaxed text-mist-500">
                  observations per bucket: {result.quantileReturns.counts.map((c2) => c2.toLocaleString()).join(" · ")}
                  {result.config.rebalance > 1 && (
                    <>
                      {" "}
                      · buckets are re-sorted daily while the traded book is rebalanced every {result.config.rebalance} days, so the realised
                      spread can diverge from Q{result.config.quantiles}−Q1 when the signal moves fast
                    </>
                  )}
                </p>
              </div>
            )}

            {tab === "monthly" && <Heatmap years={result.monthlyReturns.years} values={result.monthlyReturns.values} monthLabels={MONTHS} />}

            {tab === "positions" && (
              <div className="space-y-4">
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-mist-500">last simulated book · {result.positions.date}</div>
                <div className="grid gap-4 lg:grid-cols-2">
                  {[
                    { title: "long", rows: result.positions.long, tone: "text-pos" },
                    { title: "short", rows: result.positions.short, tone: "text-neg" },
                  ].map((leg) => (
                    <div key={leg.title} className="overflow-hidden rounded-md border border-white/6">
                      <table className="w-full text-[11px]">
                        <thead className="bg-white/3 font-mono text-[10px] uppercase tracking-wider text-mist-500">
                          <tr>
                            <th className="px-2 py-1.5 text-left">{leg.title}</th>
                            <th className="px-2 py-1.5 text-right">weight</th>
                            <th className="px-2 py-1.5 text-right">signal</th>
                            <th className="px-2 py-1.5 text-right">sec/ind</th>
                            <th className="px-2 py-1.5 text-right">close</th>
                            <th className="px-2 py-1.5 text-right">next ret</th>
                          </tr>
                        </thead>
                        <tbody>
                          {leg.rows.length === 0 && (
                            <tr>
                              <td colSpan={6} className="px-2 py-4 text-center text-mist-500">no positions on this leg</td>
                            </tr>
                          )}
                          {leg.rows.map((p) => (
                            <tr key={p.ticker} className="border-t border-white/4">
                              <td className={cx("num px-2 py-1 font-semibold", leg.tone)}>{p.ticker}</td>
                              <td className="num px-2 py-1 text-right text-mist-200">{(p.weight * 100).toFixed(2)}%</td>
                              <td className="num px-2 py-1 text-right text-mist-400">{fmt(p.signal, 4)}</td>
                              <td className="num px-2 py-1 text-right text-mist-500">{p.sector}/{p.industry}</td>
                              <td className="num px-2 py-1 text-right text-mist-400">{fmt(p.close)}</td>
                              <td className={cx("num px-2 py-1 text-right", signClass(p.ret1))}>{fmtPct(p.ret1 * 100)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title="Assessment" subtitle="rule-based read of this run">
            <ul className="space-y-2">
              {a.notes.map((note, i) => (
                <li key={i} className="flex gap-2 text-[12px] leading-relaxed text-mist-300">
                  <span className={cx("mt-1 h-1.5 w-1.5 shrink-0 rounded-full", a.tone === "good" ? "bg-pos" : a.tone === "watch" ? "bg-warn" : "bg-neg")} />
                  {note}
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Signal profile" subtitle="output of the expression">
            <KV k="min" v={fmt(result.signal.min, 4)} />
            <KV k="mean" v={fmt(result.signal.mean, 4)} />
            <KV k="max" v={fmt(result.signal.max, 4)} />
            <KV k="coverage" v={`${fmt(result.signal.coverage * 100, 1)}%`} />
            <div className="mt-3">
              <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-mist-500">descriptors used</div>
              <div className="flex flex-wrap gap-1">
                {result.variablesUsed.length === 0 && <span className="text-[11px] text-mist-500">none (constant expression)</span>}
                {result.variablesUsed.map((v) => (
                  <span key={v} className="num rounded border border-white/8 bg-white/4 px-1.5 py-0.5 text-[10px] text-mist-200">
                    {v}
                  </span>
                ))}
              </div>
            </div>
          </Panel>
          {result.dataQuality && result.dataQuality.length > 0 && (
            <Panel title="Data provenance" subtitle={result.universe ? `${result.universe.names} US names · ${result.universe.start} → ${result.universe.end}` : undefined}>
              <ul className="space-y-1.5">
                {result.dataQuality.map((d) => (
                  <li key={d.name} className="flex items-start gap-2" title={`${d.source}${d.note ? " — " + d.note : ""}`}>
                    <Badge tone={STATUS_TONE[d.status]}>{d.status}</Badge>
                    <span className="min-w-0">
                      <span className="num block truncate text-[11px] text-mist-200">{d.name}</span>
                      <span className="block truncate text-[10px] text-mist-500">
                        {d.source}
                        {typeof d.coverage === "number" ? ` · ${(d.coverage * 100).toFixed(0)}% of names` : ""}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
              {result.usedAlphaVariable && <p className="mt-2 font-mono text-[10px] text-mist-500">ran the variable named <span className="text-flare-300">alpha</span></p>}
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}

const STATUS_TONE: Record<string, "green" | "teal" | "amber" | "red" | "slate"> = {
  real: "green",
  derived: "teal",
  approx: "amber",
  unavailable: "red",
  synthetic: "amber",
};

function ReferenceTable({ m, reference }: { m: Metrics; reference: Reference }) {
  const rows: { k: string; ours: number; theirs: number; digits: number; sign?: boolean }[] = [
    { k: "IR", ours: m.ir, theirs: reference.ir, digits: 3, sign: true },
    { k: "Ret", ours: m.ret, theirs: reference.ret, digits: 3, sign: true },
    { k: "TVR", ours: m.tvr, theirs: reference.tvr, digits: 3 },
    { k: "DD", ours: Math.abs(m.maxDrawdown), theirs: reference.dd, digits: 1 },
    { k: "IR / √TVR", ours: m.irPerSqrtTvr, theirs: reference.irPerSqrtTvr, digits: 3, sign: true },
  ];
  const sameSign = Math.sign(m.ir) === Math.sign(reference.ir) || Math.abs(m.ir) < 0.005;
  return (
    <Panel
      title="vs production T-RexSim"
      subtitle={`reported · Book ${reference.book} · Stocks ${reference.stocks}${reference.liq ? ` · Liq ${reference.liq}/${reference.liqN}` : ""}`}
      right={<Badge tone={sameSign ? "green" : "red"}>{sameSign ? "same IR sign" : "IR sign differs"}</Badge>}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-[12px]">
          <thead className="font-mono text-[10px] uppercase tracking-[0.12em] text-mist-500">
            <tr>
              <th className="px-2 py-1 text-left">metric</th>
              <th className="px-2 py-1 text-right">vector lab</th>
              <th className="px-2 py-1 text-right">t-rexsim</th>
              <th className="px-2 py-1 text-right">Δ</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.k} className="border-t border-white/5">
                <td className="px-2 py-1 font-mono text-[11px] text-mist-300">{r.k}</td>
                <td className={cx("num px-2 py-1 text-right", r.sign ? signClass(r.ours) : "text-mist-100")}>{fmt(r.ours, r.digits)}</td>
                <td className={cx("num px-2 py-1 text-right", r.sign ? signClass(r.theirs) : "text-mist-100")}>{fmt(r.theirs, r.digits)}</td>
                <td className="num px-2 py-1 text-right text-mist-500">{fmt(r.ours - r.theirs, r.digits)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[10.5px] leading-relaxed text-mist-500">
        Public data cannot reproduce a vendor panel exactly: names, free-float, classification, fundamental restatements and the intraday bars all differ.
        TVR and the sign of IR are the most portable checks; level differences in IR are expected.
      </p>
      {Math.abs(m.ir) > 0 && Math.abs(m.ir / reference.ir) < 0.5 && (
        <p className="mt-1.5 rounded border border-info/25 bg-info/8 px-2 py-1.5 text-[11px] leading-relaxed text-info">
          IR is {Math.abs(m.ir / reference.ir).toFixed(2)}× the reference. The most common cause is universe composition: reversal and
          size effects are far stronger in small/mid caps, so a narrow mega-cap universe produces a much lower IR than a TOP3000-style one.
          Try a broader universe preset above — TVR is almost unaffected, which is why it still matches.
        </p>
      )}
    </Panel>
  );
}
