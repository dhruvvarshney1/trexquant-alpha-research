#!/usr/bin/env node
/**
 * Vector Lab — real-data ingestion.
 *
 *  Prices / volume / dividends / splits   Yahoo Finance chart API (daily, adjusted)
 *  First / last hour bars                 Yahoo Finance 1h bars (≈2 years max)
 *  Fundamentals                           SEC EDGAR XBRL companyfacts (point-in-time by filing date)
 *  Earnings announcement dates            SEC EDGAR 8-K Item 2.02 filings
 *  Industry / sector                      SEC SIC codes (major group / 4-digit / division buckets)
 *  Macro                                  FRED (publication-lagged) + Yahoo (^GSPC, ^VIX, GLD)
 *
 *  usage:  node scripts/ingest.mjs            (writes ./data)
 *          CANDIDATES=14 KEEP=10 OUT_DIR=/tmp/t CACHE_DIR=/tmp/tc node scripts/ingest.mjs   (smoke test)
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const ROOT = process.cwd();
const OUT = process.env.OUT_DIR || path.join(ROOT, "data");
const CACHE = process.env.CACHE_DIR || "/tmp/vl-cache";
const CANDIDATES = Number(process.env.CANDIDATES || 760);
const KEEP = Number(process.env.KEEP || 640);
const OUT_DIR_ARG = process.env.OUT_DIR || path.join(ROOT, "data");
const START = "2018-01-02";
const SEC_UA = "VectorLab Research vectorlab-research@example.com";
const WEB_UA = "Mozilla/5.0";
const MAP = JSON.parse(fs.readFileSync(path.join(ROOT, "src/lib/engine/xbrl-map.json"), "utf8"));

fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(CACHE, { recursive: true });

const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const dayNum = (iso) => Math.floor(Date.parse(`${iso}T00:00:00Z`) / 86400000);
const isoOf = (n) => new Date(n * 86400000).toISOString().slice(0, 10);

async function getRaw(url, headers, tries = 4, timeout = 60000) {
  let last;
  for (let a = 0; a < tries; a++) {
    try {
      const r = await fetch(url, { headers, signal: AbortSignal.timeout(timeout) });
      if (r.status === 404) return null;
      if (r.status === 429 || r.status >= 500) {
        await sleep(1200 * (a + 1));
        continue;
      }
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r;
    } catch (e) {
      last = e;
      await sleep(600 * (a + 1));
    }
  }
  throw last ?? new Error("fetch failed");
}
const getJSON = async (url, headers, tries, timeout) => {
  const r = await getRaw(url, headers, tries, timeout);
  return r ? r.json() : null;
};

let secNext = 0;
async function secGate() {
  const now = Date.now();
  const wait = Math.max(0, secNext - now);
  secNext = Math.max(now, secNext) + 115;
  if (wait) await sleep(wait);
}
const secJSON = async (url) => {
  await secGate();
  return getJSON(url, { "User-Agent": SEC_UA, Accept: "application/json" }, 4, 90000);
};

async function pool(items, conc, fn, label = "") {
  let i = 0;
  let done = 0;
  const out = new Array(items.length);
  await Promise.all(
    Array.from({ length: conc }, async () => {
      for (;;) {
        const k = i++;
        if (k >= items.length) return;
        try {
          out[k] = await fn(items[k], k);
        } catch (e) {
          out[k] = null;
          log("  ✗", label, items[k]?.ticker ?? items[k], String(e.message).slice(0, 80));
        }
        done++;
        if (done % 50 === 0) log(`  ${label} ${done}/${items.length}`);
      }
    }),
  );
  return out;
}

const cachePath = (name) => path.join(CACHE, name.replace(/[^A-Za-z0-9_.-]/g, "_") + ".json");
const readCache = (name) => (fs.existsSync(cachePath(name)) ? JSON.parse(fs.readFileSync(cachePath(name), "utf8")) : undefined);
const writeCache = (name, v) => fs.writeFileSync(cachePath(name), JSON.stringify(v));

/* ───────────────────────────── Yahoo ───────────────────────────── */

async function yahooDaily(sym) {
  const key = `y_${sym}`;
  const hit = readCache(key);
  if (hit !== undefined) return hit;
  const p1 = Math.floor(Date.parse(`${START}T00:00:00Z`) / 1000) - 5 * 86400;
  const p2 = Math.floor(Date.now() / 1000) + 86400;
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?period1=${p1}&period2=${p2}&interval=1d&events=div%7Csplit&includeAdjustedClose=true`;
  const j = await getJSON(url, { "User-Agent": WEB_UA });
  const r = j?.chart?.result?.[0];
  if (!r?.timestamp) {
    writeCache(key, null);
    return null;
  }
  const q = r.indicators.quote[0];
  const adj = r.indicators.adjclose?.[0]?.adjclose ?? q.close;
  const toDate = (ts) => isoOf(Math.floor((ts - 18000) / 86400));
  const out = {
    d: r.timestamp.map(toDate),
    o: q.open,
    h: q.high,
    l: q.low,
    c: q.close,
    v: q.volume,
    a: adj,
    div: Object.values(r.events?.dividends ?? {}).map((e) => [toDate(e.date), e.amount]),
    spl: Object.values(r.events?.splits ?? {}).map((e) => [toDate(e.date), e.numerator, e.denominator]),
  };
  writeCache(key, out);
  return out;
}

function nthSunday(y, m, k) {
  const d = new Date(Date.UTC(y, m, 1));
  const shift = (7 - d.getUTCDay()) % 7;
  return Date.UTC(y, m, 1 + shift + 7 * (k - 1));
}
function etOffset(ts) {
  const y = new Date(ts * 1000).getUTCFullYear();
  const start = nthSunday(y, 2, 2) + 7 * 3600 * 1000;
  const end = nthSunday(y, 10, 1) + 6 * 3600 * 1000;
  const ms = ts * 1000;
  return ms >= start && ms < end ? -4 : -5;
}

async function yahooHourly(sym) {
  const key = `h_${sym}`;
  const hit = readCache(key);
  if (hit !== undefined) return hit;
  const p2 = Math.floor(Date.now() / 1000);
  const p1 = p2 - 727 * 86400;
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?period1=${p1}&period2=${p2}&interval=1h&includePrePost=false`;
  const j = await getJSON(url, { "User-Agent": WEB_UA });
  const r = j?.chart?.result?.[0];
  if (!r?.timestamp) {
    writeCache(key, null);
    return null;
  }
  const q = r.indicators.quote[0];
  const first = {};
  const last = {};
  r.timestamp.forEach((ts, i) => {
    const o = q.open[i];
    const h = q.high[i];
    const l = q.low[i];
    const c = q.close[i];
    const v = q.volume[i];
    if (o == null || c == null) return;
    const local = ts + etOffset(ts) * 3600;
    const date = isoOf(Math.floor(local / 86400));
    const mod = Math.floor((local % 86400) / 60);
    if (mod === 570) first[date] = [o, h, l, c, v ?? 0];
    else if (mod === 930) last[date] = [o, h, l, c, v ?? 0];
  });
  const out = { first, last };
  writeCache(key, out);
  return out;
}

/* ───────────────────────────── SEC ───────────────────────────── */

function extractInstant(rows) {
  const byEnd = new Map();
  for (const e of rows) {
    if (e.start || !e.filed || !e.end || !Number.isFinite(e.val)) continue;
    const cur = byEnd.get(e.end);
    if (!cur || e.filed < cur.filed) byEnd.set(e.end, e);
  }
  return [...byEnd.values()].map((e) => [dayNum(e.filed), dayNum(e.end), e.val]);
}

/** Convert cumulative / standalone duration facts into standalone-quarter values. */
function extractFlow(rows) {
  const uniq = new Map();
  for (const e of rows) {
    if (!e.start || !e.end || !e.filed || !Number.isFinite(e.val)) continue;
    const s = dayNum(e.start);
    const en = dayNum(e.end);
    const d = en - s;
    if (d < 60 || d > 380) continue;
    const k = `${s}|${en}`;
    const f = dayNum(e.filed);
    const cur = uniq.get(k);
    if (!cur || f < cur.f) uniq.set(k, { s, e: en, f, v: e.val, d });
  }
  const items = [...uniq.values()];
  const byStart = new Map();
  for (const x of items) {
    if (!byStart.has(x.s)) byStart.set(x.s, []);
    byStart.get(x.s).push(x);
  }
  const perEnd = new Map();
  for (const x of items) {
    let rec = null;
    if (x.d <= 105) rec = { f: x.f, e: x.e, v: x.v, standalone: true };
    else {
      const prev = (byStart.get(x.s) ?? []).find((y) => y.e < x.e && x.e - y.e >= 75 && x.e - y.e <= 110);
      if (prev) rec = { f: x.f, e: x.e, v: x.v - prev.v, standalone: false };
    }
    if (!rec) continue;
    const cur = perEnd.get(rec.e);
    if (!cur || (rec.standalone && !cur.standalone) || (rec.standalone === cur.standalone && rec.f < cur.f)) perEnd.set(rec.e, rec);
  }
  return [...perEnd.values()].map((r) => [r.f, r.e, r.v]);
}

function condenseFacts(facts) {
  const out = {};
  const minEnd = dayNum("2016-06-01");
  for (const [name, [kind, unit, tags]] of Object.entries(MAP)) {
    const merged = new Map();
    for (const tag of tags) {
      const [ns, tg] = tag.includes(":") ? tag.split(":") : ["us-gaap", tag];
      const node = facts.facts?.[ns]?.[tg]?.units?.[unit];
      if (!node) continue;
      const rows = kind === "instant" ? extractInstant(node) : extractFlow(node);
      for (const r of rows) if (!merged.has(r[1])) merged.set(r[1], r);
    }
    const arr = [...merged.values()].filter((r) => r[1] >= minEnd).sort((a, b) => a[1] - b[1]);
    if (arr.length) out[name] = arr.flat();
  }
  return out;
}

async function secCompany(c) {
  const key = `s_${c.ticker}`;
  const hit = readCache(key);
  if (hit !== undefined) return hit;
  const cik10 = String(c.cik).padStart(10, "0");
  const sub = await secJSON(`https://data.sec.gov/submissions/CIK${cik10}.json`);
  const earn = new Set();
  const collect = (b) => {
    if (!b?.form) return;
    b.form.forEach((fm, i) => {
      if (fm === "8-K" && String(b.items?.[i] ?? "").split(",").includes("2.02")) earn.add(b.filingDate[i]);
    });
  };
  collect(sub?.filings?.recent);
  let extra = 0;
  for (const f of sub?.filings?.files ?? []) {
    if (extra >= 8 || (f.filingTo && f.filingTo < "2017-10-01")) continue;
    const older = await secJSON(`https://data.sec.gov/submissions/${f.name}`);
    collect(older);
    extra++;
  }
  const facts = await secJSON(`https://data.sec.gov/api/xbrl/companyfacts/CIK${cik10}.json`);
  const info = {
    sic: sub?.sic ? Number(sub.sic) : null,
    sicDesc: sub?.sicDescription ?? "",
    name: sub?.name ?? c.name,
    earnings: [...earn].filter((d) => d >= "2017-06-01").sort(),
    facts: facts ? condenseFacts(facts) : {},
  };
  writeCache(key, info);
  return info;
}

/* ───────────────────────────── FRED ───────────────────────────── */

const FRED = {
  cpi_total_all_items_us: { id: "CPIAUCNS", lag: 45, yoy: true },
  cpi_all_urban_consumers: { id: "CPIAUCSL", lag: 45 },
  cpi_all_urban_consumers_ex_food_energy: { id: "CPILFESL", lag: 45 },
  cpi_all_urban_consumers_purchasing_power: { id: "CUUR0000SA0R", lag: 45 },
  gdp_seasonally_adjusted_annual_rate: { id: "GDP", lag: 120 },
  real_gdp_seasonally_adjusted_annual_rate: { id: "GDPC1", lag: 120 },
  gdp_implicit_price_deflator: { id: "GDPDEF", lag: 120 },
  gdp_now_annualized_percent_change: { id: "GDPNOW", lag: 0 },
  unemployment_rate_20_years_and_over: { id: "LNS14000024", lag: 38 },
  unemployment_level_seasonally_adjusted: { id: "UNEMPLOY", lag: 38 },
  wti_spot_crude_oil_price: { id: "DCOILWTICO", lag: 1 },
};

async function fred(id) {
  const key = `f_${id}`;
  const hit = readCache(key);
  if (hit !== undefined) return hit;
  const r = await getRaw(`https://fred.stlouisfed.org/graph/fredgraph.csv?id=${id}&cosd=2016-01-01`, { "User-Agent": WEB_UA }, 3, 90000);
  if (!r) return null;
  const text = await r.text();
  const rows = text
    .trim()
    .split("\n")
    .slice(1)
    .map((l) => l.split(","))
    .filter((p) => p.length >= 2 && p[1] !== "." && p[1] !== "" && Number.isFinite(Number(p[1])))
    .map((p) => [p[0], Number(p[1])]);
  if (rows.length < 5) return null;
  writeCache(key, rows);
  return rows;
}

/* ───────────────────────────── FOMC ───────────────────────────── */

const FOMC = [
  "2018-01-31","2018-03-21","2018-05-02","2018-06-13","2018-08-01","2018-09-26","2018-11-08","2018-12-19",
  "2019-01-30","2019-03-20","2019-05-01","2019-06-19","2019-07-31","2019-09-18","2019-10-30","2019-12-11",
  "2020-01-29","2020-03-03","2020-03-15","2020-04-29","2020-06-10","2020-07-29","2020-09-16","2020-11-05","2020-12-16",
  "2021-01-27","2021-03-17","2021-04-28","2021-06-16","2021-07-28","2021-09-22","2021-11-03","2021-12-15",
  "2022-01-26","2022-03-16","2022-05-04","2022-06-15","2022-07-27","2022-09-21","2022-11-02","2022-12-14",
  "2023-02-01","2023-03-22","2023-05-03","2023-06-14","2023-07-26","2023-09-20","2023-11-01","2023-12-13",
  "2024-01-31","2024-03-20","2024-05-01","2024-06-12","2024-07-31","2024-09-18","2024-11-07","2024-12-18",
  "2025-01-29","2025-03-19","2025-05-07","2025-06-18","2025-07-30","2025-09-17","2025-10-29","2025-12-10",
  "2026-01-28","2026-03-18","2026-04-29","2026-06-17","2026-07-29","2026-09-16","2026-10-28","2026-12-09",
];

/* ───────────────────────────── main ───────────────────────────── */

async function main() {
  const t0 = Date.now();
  log("1/6 universe (SEC company_tickers_exchange)");
  const ex = await getJSON("https://www.sec.gov/files/company_tickers_exchange.json", { "User-Agent": SEC_UA });
  const ix = Object.fromEntries(ex.fields.map((f, i) => [f, i]));
  const seen = new Set();
  const cands = [];
  for (const r of ex.data) {
    const ticker = r[ix.ticker];
    if (!["Nasdaq", "NYSE"].includes(r[ix.exchange]) || !/^[A-Z]{1,5}$/.test(ticker) || seen.has(r[ix.cik])) continue;
    seen.add(r[ix.cik]);
    cands.push({ cik: r[ix.cik], ticker, name: r[ix.name], exch: r[ix.exchange] });
    if (cands.length >= CANDIDATES) break;
  }
  log(`   ${cands.length} candidates`);

  log("2/6 master calendar + macro prices (Yahoo)");
  const spx = await yahooDaily("^GSPC");
  const master = spx.d.filter((d, i) => d >= START && spx.c[i] != null);
  const T = master.length;
  const idxByDate = new Map(master.map((d, i) => [d, i]));
  log(`   ${T} trading days  ${master[0]} → ${master[T - 1]}`);
  const macro = {};
  const align = (y, pick) => {
    const arr = new Array(T).fill(null);
    y.d.forEach((d, k) => {
      const i = idxByDate.get(d);
      const v = pick(k);
      if (i !== undefined && v != null && Number.isFinite(v)) arr[i] = v;
    });
    return arr;
  };
  macro.close_spx = align(spx, (k) => spx.c[k]);
  const vix = await yahooDaily("^VIX");
  macro.close_vix = vix ? align(vix, (k) => vix.c[k]) : null;
  const gld = await yahooDaily("GLD");
  macro.gld_adj = gld ? align(gld, (k) => gld.a[k]) : null;

  log("3/6 daily bars (Yahoo)");
  const yRes = await pool(cands, 5, async (c) => {
    const y = await yahooDaily(c.ticker);
    await sleep(55);
    return y;
  }, "yahoo");
  const survivors = [];
  cands.forEach((c, k) => {
    const y = yRes[k];
    if (!y) return;
    let valid = 0;
    const dv = [];
    for (let m = 0; m < y.d.length; m++) {
      if (y.d[m] >= START && y.c[m] > 0) {
        valid++;
        if (m >= y.d.length - 250) dv.push((y.a[m] ?? y.c[m]) * (y.v[m] ?? 0));
      }
    }
    if (valid < 500 || dv.length < 120) return;
    dv.sort((a, b) => a - b);
    survivors.push({ ...c, y, dollarVol: dv[Math.floor(dv.length / 2)] });
  });
  survivors.sort((a, b) => b.dollarVol - a.dollarVol);
  const final = survivors.slice(0, KEEP);
  log(`   ${survivors.length} with usable history → keeping ${final.length} most liquid`);

  log("4/6 SEC fundamentals, SIC, 8-K earnings dates");
  const sec = await pool(final, 4, secCompany, "sec");

  log("5/6 FRED macro + hourly bars");
  const fredOut = {};
  const fredMissing = [];
  for (const [name, spec] of Object.entries(FRED)) {
    try {
      const rows = await fred(spec.id);
      if (!rows) throw new Error("empty");
      let series = rows.map(([d, v]) => [dayNum(d) + spec.lag, v, d]);
      if (spec.yoy) {
        const byMonth = new Map(rows.map(([d, v]) => [d.slice(0, 7), v]));
        series = rows
          .map(([d, v]) => {
            const [y, m] = d.split("-");
            const prev = byMonth.get(`${Number(y) - 1}-${m}`);
            return prev ? [dayNum(d) + spec.lag, (v / prev - 1) * 100, d] : null;
          })
          .filter(Boolean);
      }
      const arr = new Array(T).fill(null);
      let p = 0;
      let cur = null;
      for (let i = 0; i < T; i++) {
        const dn = dayNum(master[i]);
        while (p < series.length && series[p][0] <= dn) cur = series[p++][1];
        arr[i] = cur;
      }
      fredOut[name] = arr;
    } catch (e) {
      fredMissing.push(name);
      log("   FRED miss", name, e.message);
    }
  }
  Object.assign(macro, fredOut);
  if (!macro.wti_spot_crude_oil_price) {
    const wti = await yahooDaily("CL=F").catch(() => null);
    if (wti) {
      macro.wti_spot_crude_oil_price = align(wti, (k) => wti.c[k]);
      const i = fredMissing.indexOf("wti_spot_crude_oil_price");
      if (i >= 0) fredMissing.splice(i, 1);
    }
  }
  const hourly = await pool(final, 4, async (c) => {
    const h = await yahooHourly(c.ticker);
    await sleep(30);
    return h;
  }, "hourly");

  log("6/6 assemble");
  const N = final.length;
  const DF = ["open", "high", "low", "close", "volume", "closeSplit", "closeRaw", "dividend"];
  const daily = new Float32Array(DF.length * T * N).fill(NaN);
  const at = (f, i, j) => (f * T + i) * N + j;
  final.forEach((c, j) => {
    const y = c.y;
    const splits = y.spl.map(([d, n, dn]) => [d, n / dn]);
    for (let m = 0; m < y.d.length; m++) {
      const i = idxByDate.get(y.d[m]);
      const cc = y.c[m];
      if (i === undefined || !(cc > 0)) continue;
      const a = y.a[m] ?? cc;
      const fac = a / cc;
      let after = 1;
      for (const [d, r] of splits) if (d > y.d[m]) after *= r;
      daily[at(0, i, j)] = (y.o[m] ?? cc) * fac;
      daily[at(1, i, j)] = (y.h[m] ?? cc) * fac;
      daily[at(2, i, j)] = (y.l[m] ?? cc) * fac;
      daily[at(3, i, j)] = a;
      daily[at(4, i, j)] = y.v[m] ?? 0;
      daily[at(5, i, j)] = cc;
      daily[at(6, i, j)] = cc * after;
      daily[at(7, i, j)] = 0;
    }
    for (const [d, amt] of y.div) {
      const i = idxByDate.get(d);
      if (i !== undefined) daily[at(7, i, j)] += amt;
    }
  });

  const IF = ["fhOpen", "fhHigh", "fhLow", "fhClose", "fhVolume", "lhOpen", "lhHigh", "lhLow", "lhClose", "lhVolume"];
  const intra = new Float32Array(IF.length * T * N).fill(NaN);
  let intraCells = 0;
  hourly.forEach((h, j) => {
    if (!h) return;
    for (const [part, off] of [["first", 0], ["last", 5]]) {
      for (const [d, bar] of Object.entries(h[part])) {
        const i = idxByDate.get(d);
        if (i === undefined) continue;
        const fac = (daily[at(3, i, j)] / daily[at(5, i, j)]) || 1;
        for (let k = 0; k < 4; k++) intra[at(off + k, i, j)] = bar[k] * fac;
        intra[at(off + 4, i, j)] = bar[4];
        intraCells++;
      }
    }
  });

  const fund = {};
  const earnings = {};
  const coverage = {};
  const tickers = final.map((c, j) => {
    const s = sec[j] ?? { facts: {}, earnings: [], sic: null, sicDesc: "", name: c.name };
    fund[c.ticker] = s.facts;
    for (const k of Object.keys(s.facts)) coverage[k] = (coverage[k] ?? 0) + 1;
    earnings[c.ticker] = [
      ...new Set(
        s.earnings
          .map((d) => {
            const lo = master.findIndex((m) => m >= d);
            return lo;
          })
          .filter((i) => i >= 0),
      ),
    ];
    return { ticker: c.ticker, cik: c.cik, name: s.name || c.name, exchange: c.exch, sic: s.sic, sicDesc: s.sicDesc };
  });

  const fomc = [...new Set(FOMC.map((d) => master.findIndex((m) => m >= d)).filter((i) => i >= 0))];

  fs.writeFileSync(path.join(OUT, "daily.f32"), Buffer.from(daily.buffer));
  fs.writeFileSync(path.join(OUT, "intra.f32"), Buffer.from(intra.buffer));
  fs.writeFileSync(path.join(OUT, "fundamentals.json.gz"), zlib.gzipSync(JSON.stringify(fund), { level: 9 }));
  const meta = {
    version: 1,
    builtAt: new Date().toISOString(),
    start: master[0],
    end: master[T - 1],
    T,
    N,
    dates: master,
    dailyFields: DF,
    intraFields: IF,
    tickers,
    earnings,
    fomc,
    macro: Object.fromEntries(Object.entries(macro).filter(([, v]) => v)),
    macroMissing: [...new Set([...fredMissing, ...Object.entries(macro).filter(([, v]) => !v).map(([k]) => k)])],
    conceptCoverage: coverage,
    intraCells,
    sources: {
      prices: "Yahoo Finance chart API (daily OHLCV, split+dividend adjusted)",
      intraday: "Yahoo Finance 1h bars (09:30 bar = first hour; 15:30 bar = last 30 minutes)",
      fundamentals: "SEC EDGAR XBRL companyfacts, available from the filing date",
      earnings: "SEC EDGAR 8-K Item 2.02 filing dates",
      classification: "SEC SIC codes",
      macro: "FRED (lagged to publication) + Yahoo Finance",
    },
  };
  fs.writeFileSync(path.join(OUT, "meta.json"), JSON.stringify(meta));

  const mb = (f) => (fs.statSync(path.join(OUT, f)).size / 1e6).toFixed(1);
  log(`done in ${((Date.now() - t0) / 1000).toFixed(0)}s — ${N} names × ${T} days`);
  log(`files: daily ${mb("daily.f32")}MB · intra ${mb("intra.f32")}MB · fundamentals ${mb("fundamentals.json.gz")}MB`);
  log(`macro missing: ${meta.macroMissing.join(", ") || "none"}`);
  const top = Object.entries(coverage).sort((a, b) => b[1] - a[1]);
  log(`fundamental concepts with data: ${top.length}/${Object.keys(MAP).length}`);
  log(`  best: ${top.slice(0, 6).map(([k, v]) => `${k}:${v}`).join(" ")}`);
  log(`  worst: ${top.slice(-6).map(([k, v]) => `${k}:${v}`).join(" ")}`);
  log(`  missing entirely: ${Object.keys(MAP).filter((k) => !coverage[k]).join(", ") || "none"}`);
  log(`intraday cells: ${intraCells}  earnings dates/name: ${(Object.values(earnings).reduce((a, b) => a + b.length, 0) / N).toFixed(1)}`);
}

main().catch((e) => {
  console.error("FATAL", e);
  process.exit(1);
});
