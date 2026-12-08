# TREXSIM Alpha Backtesting Engine

A local quantitative research platform for writing, executing, backtesting, evaluating and
comparing TREXSIM-style formulaic equity alphas.

```python
reversal = -ts_mean(ret1, 5)
alpha = cs_scale(cs_indneut(reversal, industry))
```

> **Stack note.** This build runs as a single **Next.js (App Router) + TypeScript** application
> backed by **PostgreSQL via Drizzle ORM** — the runtime this sandbox provides. The architecture
> mirrors the requested backend/frontend split: the computation engine is a dependency-free,
> framework-agnostic set of modules under `src/engine/*` (parser, operators, data, portfolio,
> backtest, metrics, experiments) exposed through REST routes under `src/app/api/*`, and the
> frontend (React + Tailwind + Monaco + Recharts) consumes only that REST API. The engine is
> vectorised over dense `Float64Array` panels (T dates × N securities) — a 13-year × 60-name
> universe evaluates a formula in ~50 ms and backtests in ~300 ms.

---

## 1. Quick start (Windows CMD)

Prerequisites: **Node.js 20+**, **PostgreSQL 14+** (local), Git.

```cmd
:: 1. install dependencies
npm install

:: 2. configure the database connection
copy .env.example .env
::    edit .env if your PostgreSQL user/password/db differ, e.g.
::    DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db
::    create the database once (psql):  CREATE DATABASE app_db;

:: 3. create / update the schema (idempotent)
scripts\init-db.cmd
::    (equivalent: npx drizzle-kit push)

:: 4. run the tests
scripts\run-tests.cmd
::    (equivalent: npm test)

:: 5. start the app
npm run dev
::    open http://localhost:3000
::    production: npm run build && npm run start
```

The first page load registers the built-in local datasets from `data/market/public-data-manifest.json`:

* `real_us_equities_2009_2021` — 12 Yahoo Finance equities (AAPL, MSFT, AMZN, JPM, JNJ, KO, XOM, WMT, DIS, IBM, PG, NVDA), 2009–2021, with adjusted OHLCV, ret1/5/10/20, static broad sector codes, and `ret1_spy` benchmark.
* `real_us_etfs_2009_2021` — 10 Yahoo Finance ETFs (SPY, QQQ, IWM, DIA, EFA, EEM, GLD, TLT, XLF, XLE), same period/fields and SPY benchmark.
* `real_fred_macro_2009_2021` — FRED CPI, 20+ unemployment (NSA), Fed Funds, 10-year Treasury, VIX close, industrial production, real GDP and WTI. **Context-only:** no portfolio return field; not backtestable alone and not merged into equities.
* `sample_2009_2021` — 60-security deterministic synthetic universe, 2009-01-02 → 2021-12-31.

The Research workspace selects the real equity basket by default. All downloaded CSVs are already in `data/market/` in this local workspace; the manifest records per-ticker coverage, extraction time, source URLs and caveats. To refresh / recreate them on your machine, from Windows CMD run:

```cmd
node scripts\\download-public-data.mjs
```

The downloader uses native Node `fetch`, no API keys or added packages. Yahoo/FRED may throttle or alter endpoints; failures are surfaced. `--start YYYY-MM-DD --end YYYY-MM-DD` controls the range (`--end` exclusive; default 2022-01-01). See **Real data provenance and limitations** below before using any results. You can immediately run example alphas, save them, and compare experiments. Monaco's editor assets are fetched from a CDN on first load (online required once; afterwards the browser caches them).

## 2. Project layout

```text
src/
├── engine/                 # framework-agnostic quant engine (pure TypeScript)
│   ├── parser/             # tokenizer, Pratt parser, AST, validator, evaluator
│   ├── operators/          # allowlisted operator registry (ts_*, cs_*, utility)
│   ├── data/               # Panel structure, CSV/Parquet loaders, registry, sample data, store
│   ├── portfolio/          # signal → weights (quantiles, neutrality, caps)
│   ├── backtest/           # config, engine (timing, costs, turnover, diagnostics), run orchestrator
│   ├── metrics/            # IR, IR/√TVR, drawdown, Sharpe, …, metric definitions
│   └── experiments/        # append-only experiment + alpha/version repository (Drizzle)
├── app/api/                # REST API (Next.js route handlers)
├── app/                    # pages: / (research), /alphas, /experiments, /compare, /data
├── components/, charts/, editor/, api/   # React UI, Recharts wrappers, Monaco language, API client
└── db/                     # Drizzle schema + connection
data/descriptors/data_description.csv     # variable registry source of truth
data/market/                              # your CSV / Parquet files
tests/                                    # vitest unit + integration tests
scripts/                                  # init-db.cmd, run-tests.cmd, export-sample-data.ts
```

## 3. Real data provenance, refresh and limitations

The repository contains the locally downloaded outputs (`data/market/real_*.csv`) and
`data/market/public-data-manifest.json`. The refresh script is `scripts/download-public-data.mjs`.

**Sources used**

1. **Yahoo Finance chart endpoint** (`query1.finance.yahoo.com/v8/finance/chart/{symbol}`), daily
   history, OHLCV, adjusted close, split/dividend events. It is an *unofficial* endpoint, not a
   documented/licensed API contract. Access can change or be rate-limited. Review Yahoo Finance's
   current terms for your use; this bundle does not grant redistribution or commercial-use rights.
   `close` is Yahoo adjusted close; OHLC is adjusted using `adjclose / quote.close`; `ret1`, `ret5`,
   `ret10`, `ret20` are calculated from adjusted close. `ret1_spy` is the total-return adjusted
   SPY ETF series—a practical S&P 500 proxy, **not the SPX index**.
2. **FRED public CSV download surface** (`fred.stlouisfed.org/graph/fredgraph.csv`) for CPIAUCSL,
   LNS14000024, FEDFUNDS, DGS10, VIXCLS, INDPRO, GDPC1 and DCOILWTICO. See the official
   [FRED download instructions](https://fredhelp.stlouisfed.org/fred/data/downloading/using-the-download-data-link/).
   Series IDs, per-series URLs, observation counts and periods are in the local manifest.

**Research caveats (do not treat these bundles as institutional-quality point-in-time data)**

* The 12 equities / 10 ETFs are a curated retrospective basket of symbols with available current
  history. They are **not** the historical membership of an index or an unbiased delisted-inclusive
  universe; survivorship and selection bias are substantial. Compare signals / test plumbing, not
  make performance claims from this basket.
* The `sector` numbers on the equity basket are static broad sector assignments, not point-in-time
  classifications. Neutralising by sector is useful for testing the engine but is not a historical
  classification backtest.
* Yahoo currently adjusts historical prices for corporate actions. Returns are built from adjusted
  close, and the retrieved adjusted history may change after future corporate actions. Price-level
  factors can therefore reflect retrospective scaling. Manifest records exact extraction timestamp.
* FRED history reflects today's revised series. The macro dataset keeps each observation at its
  observation date, native frequency and missing cells; it is explicitly **context-only** and has
  no `ret1`/`close`. Do not join macro values at their observation date in a historical backtest:
  release dates and revisions can leak information. Use point-in-time ALFRED vintages and actual
  release timestamps for a production-grade macro join. `LNS14000024` is named
  `unemployment_rate_20plus_nsa` to make its not-seasonally-adjusted nature explicit.
* Only FRED data is a public government-published source; each FRED series may have its own source
  attribution. Check source series pages and Yahoo terms before redistribution or commercial use.

The Data & Registry page shows each dataset's provider, documentation link, retrieval date, symbols
and limitations. Local datasets are registered from the manifest on first dataset-list request and
persist in PostgreSQL. Re-running the downloader replaces local CSVs but intentionally does **not**
silently replace already-registered DB provenance; remove the old dataset record in the UI and
refresh the page to register the refreshed snapshot.

## 4. Formula language

* Multiline programs; each line is `name = expression` or a bare expression. `#` starts a comment.
  Statements may span lines inside parentheses.
* The variable named **`alpha`** is the signal; if absent, the last assignment is used (warning).
* Operators: `+ - * / ^` (`**`), comparisons `< > <= >= == !=` (→ 1/0, NaN preserved), `&& || !`.
* Function calls only to the **allowlisted operator registry** (`src/engine/operators`). There is no
  way to reach the host language: no attribute access, indexing, strings, keywords or imports.
* Validation (live in the editor and before every run) checks: unknown variables (with suggestions),
  descriptors that are registered but **not loaded** in the selected dataset, unknown operators,
  argument counts, window arguments (positive integer literals), scalar constants, group arguments,
  assignment to field/operator names, scalar final signal.
* Division by zero and any non-finite intermediate → `NaN`.

### Operator semantics (summary — full text in the app's *Data & Registry → Operators* tab and in editor hovers)

**Time-series** (per security, chronological, strictly backward-looking):
window `d` at date *t* covers rows `[t-d+1, t]`; rows `t < d-1` are NaN (warm-up); NaNs inside the
window are skipped; result NaN unless ≥ `ceil(d/2)` valid observations (≥2 for std/corr/cov);
sample (ddof=1) variance.
`ts_mean ts_sum ts_std ts_min ts_max ts_rank ts_zscore ts_corr ts_covariance ts_delta ts_delay ts_argmax ts_argmin ts_norm ts_fill ts_decay_linear ts_mean_exp`
* `ts_delay`/`ts_delta` use the exact row `t-d` (no NaN skipping).
* `ts_rank` → `[0,1]` rank of today's value in its own window (average ties).
* `ts_argmax/argmin` → days since the window extreme (0 = today).
* `ts_norm` → min-max normalisation within the window (**assumption**: TREXSIM's exact definition not verified).
* `ts_fill(x, d)` → forward-fill from the last valid value at most `d` days old.
* `ts_decay_linear` weights `d, d-1, …, 1`; `ts_mean_exp(x, d, halflife=d/2)` weights `0.5^(age/halflife)`.

**Cross-sectional** (per date, across securities, NaNs excluded):
`cs_rank` (`[0,1]`, average ties, NaN if n<2) · `cs_zscore` · `cs_demean` · `cs_scale(x, target=1)` (Σ|x| = target) ·
`cs_winsor(x, k=3)` (clip at mean ± k·std) · `cs_indneut(x, group)` (subtract group mean) ·
`cs_factorneut(x, f)` (residual of per-date OLS on `[1, f]`, n≥3).

**Utility** (element-wise): `abs sign log sqrt exp power signed_power inverse min max if_else at_zero2nan at_nan2zero at_signlog`.

New TREXSIM operators are added by exporting an `OperatorSpec` (name, typed args, documented
semantics, implementation) and listing it in `src/engine/operators/registry.ts`; the parser,
validator, autocomplete, hover docs and docs page pick it up automatically.

## 5. Data and variable registry

* `data/descriptors/data_description.csv` is parsed into the **registry** (name, dataset,
  description, dimension, type, category, adjustment, coverage flag, metadata count/ratio/min/max/label).
  Two descriptor names appear twice in the CSV (`depreciation_amortization`,
  `total_operating_expenses`); the first definition is kept and the duplicates are reported.
* **Registered ≠ loaded.** A descriptor is only usable in a formula when the selected dataset
  actually contains that column. The editor colours loaded variables green and registered-only
  variables red; validation explains the difference.
* Datasets are long-format CSV or Parquet (`hyparquet`) with auto-detected date/security columns
  (configurable). Ingestion normalises dates, sorts, drops rows with missing keys, keeps the last of
  duplicate `(date, security)` rows, coerces `Inf`/non-numeric to NaN, derives `ret1` from `close`
  when absent, and detects broadcast (benchmark/macro) columns. All counts are shown on the Data page.
* The synthetic sample (`src/engine/data/sample.ts`) is deterministic (seeded) and documents the
  effects it plants (market beta, sector shocks, mild 1-day reversal, slow quality drift, random
  gaps, late listings / delistings, quarterly fundamentals). It is **not** real data.
  `npx tsx scripts/export-sample-data.ts` writes it as a CSV template.

## 6. Backtest conventions (all documented in-app under *Show metric definitions & conventions*)

| Item | Convention |
|---|---|
| Signal timestamp | `s_t` uses data through the close of date *t* (all `ts_*` operators are backward-looking). |
| Position timestamp | `w_t` formed from `s_t`, held from the close of *t*. |
| Return interval | `ret1_t = close_t / close_{t-1} − 1`; `w_t` earns `ret1_{t+L}` with `signalLag L ≥ 1` (default 1). A signal can never earn a return that was known when it was computed (tested). |
| Rebalancing | every `rebalanceEvery` trading days; weights held constant between rebalances (no drift modelling). Dates with fewer than `minUniverseSize` valid signals go flat and retry next day. |
| Weights | `equal` (top/bottom quantile buckets, equal-weighted), `rank` (rank-linear), `signal` (raw signal values, demeaned for long-short). Long-short: long = +G/2, short = −G/2; long-only: Σw = G (`grossLeverage` G). Optional sector/industry/subindustry neutrality (selection and sizing inside each group, group legs sized by universe share), optional `maxPositionWeight` cap. |
| Costs | traded notional Σ|Δw| × (cost + slippage) bps, charged on the first return date of the new positions. |
| Turnover | `one_sided` = Σ|Δw|/2 (default) or `two_sided`; **TVR** = daily mean over all days (0 on non-rebalance days) or annualised (`tvrBasis`). |
| Missing returns | a held position whose return is NaN contributes 0 that day (count reported). |
| Compounding | `compound` (E_t = Π(1+r)) or `additive` for equity, drawdown and annualised return. |

The engine does **not** claim to reproduce TREXSIM's internal methodology; every assumption above
is configurable and persisted with each experiment.

## 7. Metrics

* **IR** = annualised mean active return / annualised tracking error, active = net − benchmark
  (benchmark = any broadcast return field such as `ret1_spx`). Without a benchmark the same
  statistic on net returns is reported and explicitly labelled *"IR (mean/vol, no benchmark)"*.
* **IR / √TVR** with the configured turnover convention; IR and TVR are reported alongside;
  `null` (never 0 or ∞) when TVR ≤ 0 or undefined.
* **Drawdown**: series, max drawdown, peak/trough/recovery indices, duration (peak→trough),
  recovery period, current drawdown, longest underwater period.
* Annualised return/vol, Sharpe (configurable rf), average daily return, win rate, total/annualised
  turnover, gross vs net, costs, tracking error, benchmark-relative returns, long/short leg returns,
  return distribution (skew, kurtosis, histogram), exposure diagnostics, rolling IR/Sharpe.
* Annualisation factor is configurable (default 252). Definitions and units are shown in the dashboard.

## 8. Experiments & comparison

Every run (`POST /api/backtest/run`) inserts a **new** experiment row (UUID, alpha id/name, exact
formula, formula version, dataset id, evaluation period, full configuration, metrics, daily net
returns, full result payload, timestamp, status, duration, error). Rows are never updated except
for an `archived` flag. Execution failures are persisted with `status = failed`; syntax/validation
errors are returned to the editor and not stored. The Experiments page is a sortable/filterable
table; Compare shows side-by-side metrics, cumulative curves on common dates, a pairwise
return-correlation heatmap and redundancy flags (|ρ| ≥ 0.7).

Alphas live in `alphas`; every formula change creates an immutable row in `alpha_versions`
(save, edit, duplicate, restore).

## 9. REST API

| Method & path | Purpose |
|---|---|
| `GET /api/health` | DB health |
| `GET /api/registry?q=&category=&datasetId=` | searchable registry + loaded flags |
| `GET /api/operators` | operator docs + metric definitions |
| `GET /api/config` | default backtest configuration |
| `GET/POST /api/datasets`, `GET/DELETE /api/datasets/:id`, `GET /api/datasets/files`, `POST /api/datasets/upload` | dataset management |
| `POST /api/backtest/validate` | parse + validate against a dataset |
| `POST /api/backtest/run` | execute (and optionally persist) a backtest |
| `GET/POST /api/alphas`, `GET/PUT/DELETE /api/alphas/:id`, `POST /api/alphas/:id/duplicate` | alpha library |
| `GET /api/experiments`, `GET/PATCH /api/experiments/:id`, `GET /api/experiments/compare?ids=` | experiment tracking |

## 10. Tests

`npm test` (vitest) covers: parsing & validation (incl. hostile input), every operator with
hand-computed expectations, per-security / per-date grouping, warm-up and NaN handling, no-future
leakage, signal→position timing and lookahead prevention, portfolio construction (long-short,
long-only, neutrality, caps, empty universe), rebalancing, turnover and cost accounting, IR,
IR/√TVR, Sharpe, drawdown (compound/additive, unrecovered, empty, flat), zero-volatility /
zero-turnover / insufficient-data edge cases, CSV/Parquet ingestion (duplicates, invalid numbers,
missing keys), the descriptor registry, and experiment/alpha persistence against PostgreSQL.

## 11. Extension points (not implemented, by design)

`src/engine/backtest/run.ts#executeRun(formula, datasetId, config)` is the single entry point a
future **LLM ideation** or **paper-ingestion** module would call; they only need to produce a
formula string. Operator and data registries are additive; experiment rows carry a free-form
`config` JSON so new provenance fields can be added without schema churn.
