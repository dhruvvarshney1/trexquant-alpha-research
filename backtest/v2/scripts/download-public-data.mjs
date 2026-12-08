#!/usr/bin/env node
/**
 * Download reproducible real-world public market/macro data into data/market.
 *
 * Sources:
 *  - Yahoo Finance chart endpoint (unofficial public endpoint; see README / manifest)
 *  - FRED public CSV graph download (official St. Louis Fed public CSV surface)
 *
 * No API keys or npm packages are required. Yahoo data access/terms may change;
 * the script fails loudly rather than silently falling back to synthetic data.
 *
 * Usage (Windows CMD): node scripts\download-public-data.mjs
 * Optional: --start 2009-01-01 --end 2022-01-01
 * `--end` is exclusive (use 2022-01-01 to cover through 2021-12-31).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "data", "market");
const MANIFEST = path.join(OUT, "public-data-manifest.json");
const ARGS = new Map();
for (let i = 2; i < process.argv.length; i++) {
  if (process.argv[i].startsWith("--")) ARGS.set(process.argv[i].slice(2), process.argv[++i]);
}
const START = ARGS.get("start") ?? "2009-01-01";
const END = ARGS.get("end") ?? "2022-01-01"; // exclusive

const EQUITIES = [
  { ticker: "AAPL", sector: 8 }, // Information Technology
  { ticker: "MSFT", sector: 8 },
  { ticker: "AMZN", sector: 2 }, // Consumer Discretionary
  { ticker: "JPM", sector: 5 }, // Financials
  { ticker: "JNJ", sector: 6 }, // Health Care
  { ticker: "KO", sector: 3 }, // Consumer Staples
  { ticker: "XOM", sector: 4 }, // Energy
  { ticker: "WMT", sector: 3 },
  { ticker: "DIS", sector: 1 }, // Communication Services (current broad classification)
  { ticker: "IBM", sector: 8 },
  { ticker: "PG", sector: 3 },
  { ticker: "NVDA", sector: 8 },
];
const ETFS = ["SPY", "QQQ", "IWM", "DIA", "EFA", "EEM", "GLD", "TLT", "XLF", "XLE"];
const FRED = [
  { id: "CPIAUCSL", field: "cpi_all_urban_consumers" },
  { id: "LNS14000024", field: "unemployment_rate_20plus_nsa" },
  { id: "FEDFUNDS", field: "fed_funds_rate" },
  { id: "DGS10", field: "treasury_10y_yield" },
  { id: "VIXCLS", field: "close_vix" },
  { id: "INDPRO", field: "industrial_production_index" },
  { id: "GDPC1", field: "real_gdp_chained_2017_usd" },
  { id: "DCOILWTICO", field: "wti_spot_crude_oil_price" },
];
const SECTOR_NAMES = {
  1: "Communication Services",
  2: "Consumer Discretionary",
  3: "Consumer Staples",
  4: "Energy",
  5: "Financials",
  6: "Health Care",
  7: "Industrials",
  8: "Information Technology",
  9: "Materials",
  10: "Real Estate",
  11: "Utilities",
};

const isoSeconds = (d) => Math.floor(Date.parse(`${d}T00:00:00Z`) / 1000);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchText(url, label) {
  let lastError;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": "TREXSIM-local-research-data-loader/1.0 (personal research; contact: local user)",
          Accept: "text/csv,application/json,*/*",
        },
        signal: AbortSignal.timeout(45000),
      });
      if (!res.ok) throw new Error(`${label}: HTTP ${res.status} ${res.statusText}`);
      const text = await res.text();
      if (!text || text.length < 20) throw new Error(`${label}: empty / too-short response`);
      return text;
    } catch (e) {
      lastError = e;
      if (attempt < 3) await sleep(500 * 2 ** attempt);
    }
  }
  throw new Error(`${label}: ${lastError instanceof Error ? lastError.message : String(lastError)}`);
}

async function fetchYahoo(ticker) {
  const u = new URL(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}`);
  u.searchParams.set("period1", String(isoSeconds(START)));
  u.searchParams.set("period2", String(isoSeconds(END)));
  u.searchParams.set("interval", "1d");
  u.searchParams.set("events", "div,splits");
  u.searchParams.set("includeAdjustedClose", "true");
  const text = await fetchText(u.toString(), `Yahoo ${ticker}`);
  const json = JSON.parse(text);
  if (json.chart?.error) throw new Error(`Yahoo ${ticker}: ${json.chart.error.description ?? JSON.stringify(json.chart.error)}`);
  const result = json.chart?.result?.[0];
  if (!result?.timestamp?.length) throw new Error(`Yahoo ${ticker}: no observations in ${START}–${END}`);
  const quote = result.indicators?.quote?.[0] ?? {};
  const adjusted = result.indicators?.adjclose?.[0]?.adjclose ?? quote.close ?? [];
  const rows = [];
  for (let i = 0; i < result.timestamp.length; i++) {
    const date = new Date(result.timestamp[i] * 1000).toISOString().slice(0, 10);
    if (date < START || date >= END) continue;
    const rawClose = quote.close?.[i];
    const adjClose = adjusted[i];
    if (!Number.isFinite(adjClose) || !Number.isFinite(rawClose) || rawClose === 0) continue;
    const factor = adjClose / rawClose;
    rows.push({
      date,
      open: Number.isFinite(quote.open?.[i]) ? quote.open[i] * factor : null,
      high: Number.isFinite(quote.high?.[i]) ? quote.high[i] * factor : null,
      low: Number.isFinite(quote.low?.[i]) ? quote.low[i] * factor : null,
      close: adjClose,
      rawClose,
      volume: Number.isFinite(quote.volume?.[i]) ? quote.volume[i] : null,
    });
  }
  rows.sort((a, b) => a.date.localeCompare(b.date));
  if (rows.length < 100) throw new Error(`Yahoo ${ticker}: only ${rows.length} observations; expected a full history`);
  return { ticker, rows, meta: result.meta, events: result.events ?? {} };
}

function appendReturns(rows) {
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    for (const [field, lag] of [["ret1", 1], ["ret5", 5], ["ret10", 10], ["ret20", 20]]) {
      const prior = rows[i - lag]?.close;
      r[field] = i >= lag && Number.isFinite(prior) && prior !== 0 ? r.close / prior - 1 : null;
    }
  }
  return rows;
}

function csvCell(v) {
  if (v === null || v === undefined || !Number.isFinite(v) && typeof v === "number") return "";
  const s = String(v);
  return /[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
}
function writeCsv(file, header, rows) {
  const temp = `${file}.tmp`;
  const stream = fs.createWriteStream(temp, { encoding: "utf8" });
  stream.write(`${header.map(csvCell).join(",")}\n`);
  for (const row of rows) stream.write(`${header.map((h) => csvCell(row[h])).join(",")}\n`);
  return new Promise((resolve, reject) => {
    stream.on("error", reject);
    stream.end(() => {
      fs.renameSync(temp, file);
      resolve();
    });
  });
}

function mapByDate(rows) {
  return new Map(rows.map((r) => [r.date, r]));
}

async function buildPriceDataset({ id, name, symbols, sectorBySymbol, isEtf = false, benchmark }) {
  const downloaded = new Map();
  for (const ticker of new Set([...symbols, benchmark])) {
    console.log(`  Yahoo Finance: ${ticker}`);
    downloaded.set(ticker, await fetchYahoo(ticker));
    await sleep(250);
  }
  const spy = appendReturns(downloaded.get(benchmark).rows);
  const benchmarkByDate = new Map(spy.map((r) => [r.date, r.ret1]));
  const fields = ["open", "high", "low", "close", "volume", "ret1", "ret5", "ret10", "ret20"];
  if (sectorBySymbol) fields.push("sector");
  fields.push("ret1_spy");
  const rows = [];
  for (const ticker of symbols) {
    const asset = appendReturns(downloaded.get(ticker).rows);
    const sector = sectorBySymbol?.[ticker] ?? null;
    for (const r of asset) {
      const row = { date: r.date, security: ticker, ...Object.fromEntries(fields.map((f) => [f, null])) };
      for (const f of ["open", "high", "low", "close", "volume", "ret1", "ret5", "ret10", "ret20"]) row[f] = r[f];
      if (sector !== null) row.sector = sector;
      row.ret1_spy = benchmarkByDate.get(r.date) ?? null;
      rows.push(row);
    }
  }
  rows.sort((a, b) => a.date.localeCompare(b.date) || a.security.localeCompare(b.security));
  const header = ["date", "security", ...fields];
  const fileName = `${id}.csv`;
  await writeCsv(path.join(OUT, fileName), header, rows);
  const sourceSymbols = Object.fromEntries([...downloaded.entries()].map(([symbol, d]) => [symbol, {
    yahooSymbol: d.meta?.symbol ?? symbol,
    firstReturnedDate: d.rows[0]?.date ?? null,
    lastReturnedDate: d.rows.at(-1)?.date ?? null,
    observationCount: d.rows.length,
    dividendsInResponse: Object.keys(d.events.dividends ?? {}).length,
    splitsInResponse: Object.keys(d.events.splits ?? {}).length,
  }]));
  return {
    id,
    name,
    file: fileName,
    format: "csv",
    provider: "Yahoo Finance historical chart data (unofficial public chart endpoint)",
    sourceUrl: "https://query1.finance.yahoo.com/v8/finance/chart/{symbol}?period1={unix}&period2={unix}&interval=1d&events=div,splits",
    sourceDocumentation: "https://finance.yahoo.com/",
    startDate: START,
    endDateExclusive: END,
    firstDataDate: rows[0]?.date ?? null,
    lastDataDate: rows.at(-1)?.date ?? null,
    symbols: [...symbols],
    benchmarkSymbol: benchmark,
    sectorCodes: sectorBySymbol ? SECTOR_NAMES : null,
    columns: header,
    records: rows.length,
    adjustedPriceMethod: "Yahoo adjclose / quote.close ratio applied to OHLC; close = adjclose; ret1/5/10/20 derived from adjclose.",
    pointInTimeConstituents: false,
    limitations: [
      "Curated present-day liquid survivors, not a point-in-time index constituent universe. Survivorship and selection bias are substantial; this is a real-data plumbing / formula-research example, not an investable historical universe.",
      "Yahoo chart endpoint is unofficial and may change or rate-limit. Verify Yahoo Finance terms/licensing for your intended use; no entitlement is implied by this downloader.",
      "Yahoo's current adjusted history can be revised after corporate actions. Return series is dividend/split adjusted; price-level factors can inherit retrospective adjustment scaling.",
      ...(sectorBySymbol ? ["sector is a static broad sector code assigned to these tickers for research convenience; it is not point-in-time and must not be treated as historical classifications."] : []),
      ...(isEtf ? ["The ETF list is curated retrospectively; current symbols/funds are not a point-in-time surviving ETF universe."] : []),
    ],
    retrievalTimestamp: new Date().toISOString(),
    rowsWritten: rows.length,
  };
}

function parseSimpleCsv(text) {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter(Boolean);
  const header = lines.shift()?.split(",") ?? [];
  return lines.map((line) => {
    // FRED public CSV values contain no quoted commas, but preserve a safe quoted-field parser.
    const cells = [];
    let token = "", quoted = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (quoted && c === '"' && line[i + 1] === '"') { token += '"'; i++; }
      else if (c === '"') quoted = !quoted;
      else if (c === "," && !quoted) { cells.push(token); token = ""; }
      else token += c;
    }
    cells.push(token);
    return Object.fromEntries(header.map((h, i) => [h, cells[i] ?? ""]));
  });
}

async function buildFredDataset() {
  const byDate = new Map();
  const seriesInfo = {};
  for (const item of FRED) {
    const url = new URL("https://fred.stlouisfed.org/graph/fredgraph.csv");
    url.searchParams.set("id", item.id);
    url.searchParams.set("cosd", START);
    // FRED's coed is inclusive, whereas the market-data end date is exclusive.
    const inclusiveEnd = new Date(Date.parse(`${END}T00:00:00Z`) - 86400000).toISOString().slice(0, 10);
    url.searchParams.set("coed", inclusiveEnd);
    console.log(`  FRED public CSV: ${item.id} → ${item.field}`);
    const text = await fetchText(url.toString(), `FRED ${item.id}`);
    const parsed = parseSimpleCsv(text);
    const valueColumn = parsed[0] && Object.keys(parsed[0]).find((k) => k !== "observation_date" && k !== "DATE");
    if (!parsed.length || !valueColumn) throw new Error(`FRED ${item.id}: CSV missing data column`);
    let count = 0, first = null, last = null;
    for (const rec of parsed) {
      const date = rec.observation_date ?? rec.DATE;
      const raw = rec[valueColumn];
      if (!date || date < START || date >= END || raw === "." || raw === "" || raw === "NA") continue;
      const v = Number(raw);
      if (!Number.isFinite(v)) continue;
      const row = byDate.get(date) ?? { date, security: "US_MACRO" };
      row[item.field] = v;
      byDate.set(date, row);
      count++;
      first ??= date;
      last = date;
    }
    seriesInfo[item.id] = { field: item.field, sourceUrl: url.toString(), observations: count, firstDate: first, lastDate: last };
    await sleep(100);
  }
  const rows = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
  const fields = FRED.map((f) => f.field);
  const header = ["date", "security", ...fields];
  const fileName = "real_fred_macro_2009_2021.csv";
  await writeCsv(path.join(OUT, fileName), header, rows);
  return {
    id: "real_fred_macro_2009_2021",
    name: "FRED US macro observations · 2009–2021 (context only)",
    file: fileName,
    format: "csv",
    provider: "Federal Reserve Bank of St. Louis — FRED public CSV download",
    sourceUrl: "https://fred.stlouisfed.org/graph/fredgraph.csv?id={FRED_SERIES_ID}&cosd={start}&coed={end}",
    sourceDocumentation: "https://fredhelp.stlouisfed.org/fred/data/downloading/using-the-download-data-link/",
    startDate: START,
    endDateExclusive: END,
    firstDataDate: rows[0]?.date ?? null,
    lastDataDate: rows.at(-1)?.date ?? null,
    symbols: ["US_MACRO"],
    series: seriesInfo,
    columns: header,
    records: rows.length,
    pointInTime: false,
    backtestable: false,
    limitations: [
      "Context-only macro observations; this panel intentionally has no ret1/close and cannot be used as a portfolio-return dataset.",
      "Rows retain each series' published observation date and native frequency; values are not forward-filled to equity dates.",
      "FRED displays current/revised history, not a vintage snapshot of what was known at each historical timestamp. Use FRED ALFRED vintages and actual release timestamps before joining macro values into a point-in-time backtest.",
      "LNS14000024 is a not-seasonally-adjusted 20+ unemployment series; it is kept under an explicit _nsa name rather than falsely mapped to a seasonally adjusted descriptor.",
      "Series source/units are recorded per series in the manifest; review each FRED series page before interpreting or combining units.",
    ],
    retrievalTimestamp: new Date().toISOString(),
    rowsWritten: rows.length,
  };
}

async function main() {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(START) || !/^\d{4}-\d{2}-\d{2}$/.test(END) || START >= END) {
    throw new Error("Use valid ISO dates: --start YYYY-MM-DD --end YYYY-MM-DD (end exclusive)");
  }
  fs.mkdirSync(OUT, { recursive: true });
  console.log(`Downloading public historical data to ${path.relative(ROOT, OUT)} (${START} ≤ dates < ${END})`);
  const equityBySymbol = Object.fromEntries(EQUITIES.map((x) => [x.ticker, x.sector]));
  const equity = await buildPriceDataset({
    id: "real_us_equities_2009_2021",
    name: "Real US liquid equities · Yahoo adjusted daily (2009–2021)",
    symbols: EQUITIES.map((x) => x.ticker),
    sectorBySymbol: equityBySymbol,
    benchmark: "SPY",
  });
  const etfs = await buildPriceDataset({
    id: "real_us_etfs_2009_2021",
    name: "Real US ETFs · Yahoo adjusted daily (2009–2021)",
    symbols: ETFS,
    benchmark: "SPY",
    isEtf: true,
  });
  const macro = await buildFredDataset();
  const manifest = {
    title: "TREXSIM real-data local bundle",
    dateRange: { startInclusive: START, endExclusive: END },
    retrievedAt: new Date().toISOString(),
    sources: [
      { name: "Yahoo Finance", type: "unofficial public historical chart endpoint", url: "https://query1.finance.yahoo.com/v8/finance/chart/{symbol}", documentation: "https://finance.yahoo.com/", licenseNote: "Review Yahoo Finance terms and data-use permissions; this project does not grant a data licence." },
      { name: "FRED", type: "public CSV download", url: "https://fred.stlouisfed.org/graph/fredgraph.csv", documentation: "https://fredhelp.stlouisfed.org/fred/data/downloading/using-the-download-data-link/", licenseNote: "FRED series may have individual source/attribution terms; check each series page." },
    ],
    sectorCodeLegend: SECTOR_NAMES,
    datasets: [equity, etfs, macro],
  };
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  for (const d of manifest.datasets) console.log(`✓ ${d.id}: ${d.rowsWritten.toLocaleString()} rows, ${d.firstDataDate} → ${d.lastDataDate} (${d.file})`);
  console.log(`Manifest: ${path.relative(ROOT, MANIFEST)}`);
}

main().catch((err) => {
  console.error(`Download failed: ${err instanceof Error ? err.stack ?? err.message : String(err)}`);
  process.exitCode = 1;
});
