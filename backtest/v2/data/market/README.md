# data/market

This folder now contains a locally downloaded real-data bundle plus the synthetic generator:

* `real_us_equities_2009_2021.csv` — Yahoo adjusted daily data for 12 curated US stocks and `ret1_spy`.
* `real_us_etfs_2009_2021.csv` — Yahoo adjusted daily data for 10 ETFs and `ret1_spy`.
* `real_fred_macro_2009_2021.csv` — native-frequency FRED macro observations, **context-only**.
* `public-data-manifest.json` — source URLs, exact symbols/series, retrieval timestamp and limitations.

Refresh/recreate from the project root using `node scripts/download-public-data.mjs` (no API key or
extra package; `--start 2009-01-01 --end 2022-01-01`, end-exclusive). Read the source, license,
survivorship, adjusted-history, static-sector and macro-vintage caveats in the project README and
manifest before interpreting results. The macro panel is intentionally not a portfolio-return dataset.

Drop other CSV or Parquet files here (or upload them from the **Data & Registry** page) and
register them as datasets. Expected layout is *long format*: one row per (date, security):

| date       | security | close | volume | ret1   | industry | sector | ret1_spx | ... |
|------------|----------|-------|--------|--------|----------|--------|----------|-----|
| 2015-01-02 | AAPL     | 27.33 | 212e6  | -0.028 | 45       | 4      | -0.0003  |     |

* Date column auto-detected from: `date, datetime, trade_date, dt, timestamp, day`
* Security column auto-detected from: `security, security_id, sid, ticker, symbol, id, permno, instrument`
* Numeric columns should be named after registry descriptors (`close`, `ret1`, `mktcap`, `industry`, ...).
  Unregistered columns still load and are usable in formulas but are flagged as undocumented.
* `ret1` is derived from `close` if absent. Columns constant across securities on each date are
  detected as broadcast fields (benchmarks / macro) and can be used as the benchmark.

Generate the synthetic sample as a CSV template: `npx tsx scripts/export-sample-data.ts`
