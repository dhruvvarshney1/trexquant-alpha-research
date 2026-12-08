import Link from "next/link";
import { OP_CATEGORIES, OPERATORS } from "@/lib/engine/operators";
import { CATALOG, DATASETS } from "@/lib/catalog";
import { Badge, Panel } from "@/components/ui";

export const metadata = { title: "Operator reference — Vector Lab" };

export default function DocsPage() {
  return (
    <div className="space-y-5">
      <header className="rounded-xl border border-white/7 bg-ink-900/60 px-5 py-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-flare-400">language reference</p>
        <h1 className="mt-2 text-xl font-semibold text-mist-100">Expression grammar &amp; operator set</h1>
        <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-mist-400">
          {OPERATORS.length} operators over {CATALOG.length} descriptors. Everything is evaluated on a dense time × cross-section
          matrix, exactly like a T-RexSim vector: <span className="num text-mist-200">data[t][n]</span>. Missing observations are{" "}
          <span className="num text-mist-200">NaN</span> and propagate through arithmetic while being ignored by cross-sectional and
          rolling statistics.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Grammar">
          <ul className="space-y-2 text-[12.5px] leading-relaxed text-mist-300">
            <li><span className="num text-flare-300">arithmetic</span> — <span className="num">+ - * / % ^</span>, where <span className="num">^</span> is a signed power</li>
            <li><span className="num text-flare-300">comparison</span> — <span className="num">&gt; &gt;= &lt; &lt;= == !=</span> evaluate to 1 / 0</li>
            <li><span className="num text-flare-300">logic</span> — <span className="num">&amp;&amp; || !</span> or the words <span className="num">and / or / not</span></li>
            <li><span className="num text-flare-300">ternary</span> — <span className="num">cond ? a : b</span> or <span className="num">if(cond, a, b)</span></li>
            <li><span className="num text-flare-300">statements</span> — <span className="num">a = rank(ret5); b = ts_rank(volume, 20); a * b</span></li>
            <li><span className="num text-flare-300">comments</span> — <span className="num">// …</span> or <span className="num"># …</span></li>
            <li><span className="num text-flare-300">group labels</span> — <span className="num">market, sector, industry, subindustry</span> feed the group operators</li>
            <li><span className="num text-flare-300">1D variables</span> — macro series (<span className="num">close_vix</span>, <span className="num">cpi_*</span>) broadcast across the cross-section</li>
          </ul>
          <div className="mt-4 space-y-2 border-t border-white/6 pt-3">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-mist-500">worked examples</div>
            {[
              "alpha = -cs_rank(ret1)",
              "alpha = cs_indneut(cs_rank(earnings_yield), industry)",
              "r = ts_norm(ts_fill(asset_to_equity_ratio), 250); alpha = cs_scale(cs_indneut(cs_rank(r), industry))",
              "alpha = close_vix > 22 ? -cs_rank(ret5) : cs_rank(ret20)",
              "alpha = cs_factorneut(cs_rank(ret20), [cs_rank(log(mktcap))], int_factors=[industry])",
              "alpha = -cs_zscore(cs_indneut(ret5, industry)) * (trading_days_until_next_earnings_announcement <= 7)",
            ].map((e) => (
              <Link key={e} href={`/lab?expr=${encodeURIComponent(e)}`} className="num block truncate rounded border border-white/6 bg-ink-950/50 px-2 py-1.5 text-[11.5px] text-mist-200 transition hover:border-flare-500/40 hover:text-flare-300">
                {e}
              </Link>
            ))}
          </div>
        </Panel>

        <div id="data">
        <Panel title="Where the data comes from" subtitle="real, point-in-time, free sources">
          <ol className="space-y-2.5 text-[12.5px] leading-relaxed text-mist-300">
            <li><span className="num text-flare-300">Prices &amp; volume.</span> Yahoo Finance daily bars, split- and dividend-adjusted. <span className="num">mktcap</span> = unadjusted close × the SEC cover-page share count.</li>
            <li><span className="num text-flare-300">Fundamentals.</span> SEC EDGAR XBRL <span className="num">companyfacts</span>. Flow items are converted to standalone quarters (cumulative 6M/9M/FY facts are differenced). Each quarter becomes usable the <b className="text-mist-100">trading day after its 8-K earnings release</b> (Item 2.02) — falling back to the 10-Q/10-K filing — so nothing is seen early.</li>
            <li><span className="num text-flare-300">Ratios.</span> Every ratio / growth / per-share / valuation descriptor is a formula over those real inputs (see each descriptor in the Catalogue); TTM variants sum the last four standalone quarters.</li>
            <li><span className="num text-flare-300">Classification.</span> SEC SIC codes: <span className="num">industry</span> = SIC major group, <span className="num">subindustry</span> = 4-digit SIC, <span className="num">sector</span> = 13 SIC buckets.</li>
            <li><span className="num text-flare-300">Earnings clock.</span> <span className="num">trading_days_until_next_earnings_announcement</span> uses real 8-K Item 2.02 dates; the final stretch (next date not yet filed) is NaN.</li>
            <li><span className="num text-flare-300">Calendar.</span> Computed from the real NYSE trading days (holidays = missing weekdays) and the Fed&apos;s published FOMC decision dates.</li>
            <li><span className="num text-flare-300">Macro.</span> FRED series (CPI, GDP, unemployment, WTI…) lagged to their publication date; SPX, VIX and GLD from Yahoo Finance.</li>
            <li><span className="num text-flare-300">Intraday.</span> Yahoo 1-hour bars: first hour = 09:30–10:30; &ldquo;last hour&rdquo; is the final 15:30–16:00 bar (30 min). Only ~2 years exist; skew / std / information-ratio / trade-count fields need tick data and are <b className="text-neg">NaN</b>.</li>
          </ol>
          <p className="mt-3 rounded border border-warn/25 bg-warn/8 px-3 py-2 text-[11.5px] leading-relaxed text-warn/90">
            Caveats: the universe is today&apos;s listed Nasdaq/NYSE names (survivorship bias), vendor classification / free-float / restatement handling differ, and
            the intraday coverage is partial. Treat TVR and the sign and rough size of IR as the portable checks — see the &ldquo;vs production T-RexSim&rdquo; table on alphas that carry reference stats.
          </p>
        </Panel>
        </div>
      </div>

      <Panel title="Matching your T-RexSim numbers" subtitle="what transfers, what does not">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-mist-500">why IR is usually lower here</div>
            <ol className="space-y-2 text-[12px] leading-relaxed text-mist-300">
              <li><b className="text-mist-100">Universe composition.</b> Reversal, size and liquidity effects are far stronger in small/mid caps. A narrow mega-cap universe can cut IR by 3–5×. Use the broadest universe preset to compare against a TOP3000-style competition.</li>
              <li><b className="text-mist-100">Sample period.</b> Your reference statistics cover whatever window the competition used. Reversal strength swings a lot year to year, so a different window alone moves IR substantially.</li>
              <li><b className="text-mist-100">Field definitions.</b> Vendor ratios (net debt, ROE, EV, TTM) are computed on restated vendor data; public XBRL is as-filed and tag coverage varies by filer.</li>
              <li><b className="text-mist-100">Missing legs.</b> Intraday skew / std / trade-count and free-float have no free source and are NaN, so alphas leaning on them lose signal.</li>
            </ol>
          </div>
          <div>
            <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-mist-500">measured: 3-day CLV reversal, IR by universe slice</div>
            <table className="w-full text-[12px]">
              <thead className="font-mono text-[10px] uppercase tracking-[0.1em] text-mist-500">
                <tr><th className="px-2 py-1 text-left">universe (200 names)</th><th className="px-2 py-1 text-right">IR</th><th className="px-2 py-1 text-right">Ret</th><th className="px-2 py-1 text-right">TVR</th></tr>
              </thead>
              <tbody>
                {[
                  ["most liquid", "0.019", "0.047", "0.750"],
                  ["mid", "0.050", "0.100", "0.754"],
                  ["least liquid", "0.065", "0.116", "0.751"],
                ].map((r) => (
                  <tr key={r[0]} className="border-t border-white/5">
                    <td className="px-2 py-1 text-mist-300">{r[0]}</td>
                    <td className="num px-2 py-1 text-right text-mist-100">{r[1]}</td>
                    <td className="num px-2 py-1 text-right text-mist-100">{r[2]}</td>
                    <td className="num px-2 py-1 text-right text-mist-100">{r[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-[11px] leading-relaxed text-mist-500">
              TVR barely moves (0.750 → 0.751) while IR triples — which is why <b className="text-mist-300">TVR is the reliable cross-check</b> that the
              signal and the book construction are right, and IR level differences should be read as universe/period effects rather than bugs.
            </p>
          </div>
        </div>
      </Panel>

      <Panel title="Backtest mechanics" subtitle="what happens between signal and statistics">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { t: "Conditioning", d: "Optional decay_linear(decay) → neutralisation against market / sector / industry / subindustry means → 5σ cross-sectional winsorisation." },
            { t: "Portfolio", d: "Default T-RexSim book: the final `alpha` is demeaned and each side scaled to sum to 1 (a 1.00 × 1.00 book). Alternatives: quantile spread, z-score dollar-neutral, long-only or short-only. Rebalanced every N days, weights held in between, optional per-name truncation with gross re-scaling." },
            { t: "Execution", d: "The signal at close of day t sets weights for day t+1, which earns ret1[t+1]. One-way turnover × cost bps is charged on rebalance days." },
            { t: "Statistics", d: "252-day annualisation. Sharpe, Sortino, Calmar, max drawdown, and WQ-style fitness = √|return| · Sharpe / max(turnover, 12.5%)." },
            { t: "IR, TVR, IR/√TVR", d: "T-RexSim conventions: IR = mean(daily PnL) / std(daily PnL) (not annualised; the annualised figure is shown beside it). TVR = Σ|Δw| / Σ|w| per day, so a book that is entirely replaced every day has TVR 2.0. IR/√TVR discounts edges that only survive by trading the whole book." },
            { t: "Information coefficient", d: "Daily Pearson and Spearman correlation between the conditioned signal at t and realised ret1 at t+1, plus cumulative IC and an IC t-statistic." },
            { t: "Quantile analysis", d: "Names are bucketed by signal rank; the mean next-day return per bucket is annualised so you can see whether the signal orders the whole cross-section or only the tails." },
          ].map((s) => (
            <div key={s.t} className="rounded-md border border-white/6 bg-ink-850/60 p-3">
              <div className="text-[12px] font-semibold text-mist-100">{s.t}</div>
              <p className="mt-1 text-[11.5px] leading-relaxed text-mist-500">{s.d}</p>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="T-RexSim script conventions" subtitle="what the parser and the built-in operators assume">
        <ul className="grid gap-x-8 gap-y-2 text-[12.5px] leading-relaxed text-mist-300 md:grid-cols-2">
          <li>The variable named <span className="num text-flare-300">alpha</span> is the alpha — wherever it sits in the script. Without one, the last statement runs.</li>
          <li>Lines pasted from the T-RexSim UI that end in <span className="num">-&gt;</span> are re-joined (the UI hard-wraps long lines mid-token).</li>
          <li><span className="num text-flare-300">cs_rank</span> and <span className="num text-flare-300">ts_rank</span> return values in [1, 2]; <span className="num text-flare-300">cs_scale</span> min-max scales into [1, 2] — hence <span className="num">cs_rank(x) &lt;= 1.5</span> selects the bottom half.</li>
          <li><span className="num text-flare-300">ts_mean_exp(A, days, f)</span> weights the k-th most recent day by (1 − f)<sup>k</sup>.</li>
          <li><span className="num text-flare-300">ts_norm</span> centres on the window mean; <span className="num text-flare-300">ts_std_normalized</span> divides by the window std; <span className="num text-flare-300">ts_zscore</span> does both.</li>
          <li><span className="num text-flare-300">ts_diff(A, n)</span> is the n-th discrete difference (n = 1 → x<sub>t</sub> − x<sub>t−1</sub>).</li>
          <li><span className="num text-flare-300">cs_winsor(A, p, remove)</span> clips beyond the p / 1−p percentiles — or sets them NaN when remove = True. <span className="num text-flare-300">cs_remove_middle(A, p)</span> blanks the middle p share.</li>
          <li><span className="num text-flare-300">cs_booksize</span>, <span className="num text-flare-300">cs_shrink_balance</span>, <span className="num text-flare-300">cs_poslimit</span> work on a book where each side sums to the book size (poslimit caps |w| per name, redistributing the excess).</li>
          <li><span className="num text-flare-300">cs_factorneut(x, [f…], int_factors=[g…])</span>: daily OLS residual; integer factors are removed by group-demeaning; a factor missing for a stock counts as its average exposure.</li>
          <li>Python-isms work: <span className="num">True</span>/<span className="num">False</span>, <span className="num">np.abs(…)</span>, <span className="num">#</span> comments, <span className="num">&amp;</span> / <span className="num">|</span>, list literals and keyword arguments.</li>
        </ul>
      </Panel>

      {OP_CATEGORIES.map((cat) => (
        <Panel key={cat} title={`${cat} operators`} subtitle={`${OPERATORS.filter((o) => o.category === cat).length} functions`}>
          <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            {OPERATORS.filter((o) => o.category === cat).map((o) => (
              <div key={o.name} className="rounded-md border border-white/6 bg-ink-850/50 p-2.5">
                <div className="num text-[12px] text-flare-300">{o.signature}</div>
                <p className="mt-1 text-[11.5px] leading-relaxed text-mist-400">{o.description}</p>
                {o.example && <div className="num mt-1.5 truncate rounded bg-ink-950/60 px-1.5 py-1 text-[10.5px] text-mist-500">{o.example}</div>}
                {o.aliases.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {o.aliases.map((a) => <Badge key={a}>{a}</Badge>)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Panel>
      ))}

      <Panel title="Datasets" subtitle={`${DATASETS.length} groups · ${CATALOG.length} descriptors`}>
        <div className="flex flex-wrap gap-2">
          {DATASETS.map((d) => (
            <Link key={d.name} href={`/catalog?dataset=${encodeURIComponent(d.name)}`} className="rounded-md border border-white/8 bg-white/3 px-2.5 py-1.5 transition hover:border-flare-500/40">
              <span className="num text-[11.5px] text-mist-200">{d.name}</span>
              <span className="ml-2 font-mono text-[10px] text-mist-500">{d.count} · {d.category}</span>
            </Link>
          ))}
        </div>
      </Panel>
    </div>
  );
}
