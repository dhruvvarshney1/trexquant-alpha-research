import { Panel, computeFieldStats } from "./panel";

/**
 * Deterministic synthetic equity universe, 2009-01-02 .. 2021-12-31.
 *
 * Purpose: provide an end-to-end working dataset without any external data.
 * It is NOT real market data. The generator plants weak, documented effects
 * so that example alphas produce non-trivial (but modest) results:
 *   - a market factor (shared across names, beta ~ U(0.6, 1.4))
 *   - sector factors
 *   - idiosyncratic noise with mild 1-day negative autocorrelation (reversal)
 *   - a slow-moving "quality" fundamental drift that correlates with returns
 * Missingness: ~0.5% random cell gaps, some securities list late / delist,
 * and fundamentals update quarterly (step functions with gaps).
 */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rand: () => number) {
  let u = 0;
  let v = 0;
  while (u === 0) u = rand();
  while (v === 0) v = rand();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

export function tradingDays(startYear: number, endYear: number): string[] {
  const out: string[] = [];
  const d = new Date(Date.UTC(startYear, 0, 1));
  const end = new Date(Date.UTC(endYear, 11, 31));
  // Fixed-date holidays approximated: Jan 1, Jul 4, Dec 25 (weekday only).
  while (d <= end) {
    const dow = d.getUTCDay();
    const m = d.getUTCMonth();
    const day = d.getUTCDate();
    const holiday = (m === 0 && day === 1) || (m === 6 && day === 4) || (m === 11 && day === 25);
    if (dow !== 0 && dow !== 6 && !holiday) out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(day + 1);
  }
  return out;
}

export const SAMPLE_DATASET_ID = "sample_2009_2021";

export function generateSamplePanel(opts: { numSecurities?: number; seed?: number; startYear?: number; endYear?: number } = {}): Panel {
  const N = opts.numSecurities ?? 60;
  const rand = mulberry32(opts.seed ?? 20090102);
  const dates = tradingDays(opts.startYear ?? 2009, opts.endYear ?? 2021);
  const T = dates.length;
  const securities = Array.from({ length: N }, (_, i) => `SYN${String(i + 1).padStart(3, "0")}`);

  const F = (name: string) => {
    const a = new Float64Array(T * N);
    a.fill(NaN);
    fields.set(name, a);
    return a;
  };
  const fields = new Map<string, Float64Array>();
  const open = F("open"),
    high = F("high"),
    low = F("low"),
    close = F("close"),
    volume = F("volume"),
    mktcap = F("mktcap"),
    shsout = F("shsout"),
    shsfloat = F("shsfloat"),
    cashdvd = F("cashdvd"),
    sector = F("sector"),
    industry = F("industry"),
    subindustry = F("subindustry"),
    ret1 = F("ret1"),
    ret5 = F("ret5"),
    ret10 = F("ret10"),
    ret20 = F("ret20"),
    ret1_spx = F("ret1_spx"),
    close_spx = F("close_spx"),
    ret1_vix = F("ret1_vix"),
    close_vix = F("close_vix"),
    dow = F("day_of_the_week"),
    moy = F("month_of_the_year"),
    qoy = F("quarter_of_year"),
    net_income = F("net_income"),
    total_assets = F("total_assets"),
    sales = F("sales_revenue_turnover"),
    equity = F("total_shareholders_equity"),
    earnings_yield = F("earnings_yield"),
    vwap_last = F("vwap_last_hour"),
    vol_last = F("volume_last_hour");

  // Static per-security attributes
  const sec = new Int32Array(N),
    ind = new Int32Array(N),
    sub = new Int32Array(N);
  const beta = new Float64Array(N),
    idioVol = new Float64Array(N),
    shares = new Float64Array(N),
    startT = new Int32Array(N),
    endT = new Int32Array(N),
    quality = new Float64Array(N);
  const price = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    sec[i] = 1 + Math.floor(rand() * 11);
    ind[i] = sec[i] * 10 + Math.floor(rand() * 5);
    sub[i] = ind[i] * 10 + Math.floor(rand() * 4);
    beta[i] = 0.6 + rand() * 0.8;
    idioVol[i] = 0.012 + rand() * 0.02;
    shares[i] = 50 + rand() * 2000; // millions
    price[i] = 10 + rand() * 90;
    quality[i] = gaussian(rand);
    // ~15% list late, ~10% delist early
    startT[i] = rand() < 0.15 ? Math.floor(rand() * T * 0.5) : 0;
    endT[i] = rand() < 0.1 ? Math.floor(T * (0.5 + rand() * 0.5)) : T;
  }
  const sectorShock = new Float64Array(12);
  const prevIdio = new Float64Array(N);
  let spx = 900;
  let vix = 40;

  for (let t = 0; t < T; t++) {
    const d = new Date(dates[t] + "T00:00:00Z");
    const mkt = 0.0004 + gaussian(rand) * 0.011;
    const vixRet = -0.6 * mkt * 5 + gaussian(rand) * 0.06 + (30 - vix) * 0.002;
    vix = Math.max(9, vix * (1 + vixRet));
    spx *= 1 + mkt;
    for (let s = 0; s < 12; s++) sectorShock[s] = gaussian(rand) * 0.004;
    const dowV = ((d.getUTCDay() + 6) % 7) + 1;
    const moyV = d.getUTCMonth() + 1;
    const qoyV = Math.floor(d.getUTCMonth() / 3) + 1;
    for (let i = 0; i < N; i++) {
      const k = t * N + i;
      ret1_spx[k] = mkt;
      close_spx[k] = spx;
      ret1_vix[k] = vixRet;
      close_vix[k] = vix;
      dow[k] = dowV;
      moy[k] = moyV;
      qoy[k] = qoyV;
      if (t < startT[i] || t >= endT[i]) continue;
      // idiosyncratic: AR(1) with negative coefficient (short-term reversal)
      const eps = gaussian(rand) * idioVol[i];
      const idio = -0.06 * prevIdio[i] + eps + quality[i] * 0.00008;
      prevIdio[i] = idio;
      const r = beta[i] * mkt + sectorShock[sec[i] - 1] + idio;
      const p0 = price[i];
      const p1 = Math.max(0.5, p0 * (1 + r));
      price[i] = p1;
      const rr = p1 / p0 - 1;
      // random missing cell
      if (rand() < 0.005) continue;
      close[k] = p1;
      open[k] = p0 * (1 + gaussian(rand) * 0.004);
      high[k] = Math.max(open[k], p1) * (1 + Math.abs(gaussian(rand)) * 0.006);
      low[k] = Math.min(open[k], p1) * (1 - Math.abs(gaussian(rand)) * 0.006);
      ret1[k] = rr;
      volume[k] = Math.round(shares[i] * 1e6 * (0.003 + Math.abs(gaussian(rand)) * 0.004) * (1 + Math.abs(rr) * 20));
      shsout[k] = shares[i];
      shsfloat[k] = shares[i] * 0.85;
      mktcap[k] = shares[i] * p1;
      sector[k] = sec[i];
      industry[k] = ind[i];
      subindustry[k] = sub[i];
      cashdvd[k] = moyV % 3 === 0 && d.getUTCDate() <= 7 && dowV === 1 ? Math.round(p1 * 0.004 * 100) / 100 : 0;
      vwap_last[k] = p1 * (1 + gaussian(rand) * 0.001);
      vol_last[k] = volume[k] * (0.2 + rand() * 0.1);
      // Multi-day returns from close history
      const lag = (n: number) => (t - n >= 0 ? close[(t - n) * N + i] : NaN);
      const c5 = lag(5),
        c10 = lag(10),
        c20 = lag(20);
      if (c5 === c5) ret5[k] = p1 / c5 - 1;
      if (c10 === c10) ret10[k] = p1 / c10 - 1;
      if (c20 === c20) ret20[k] = p1 / c20 - 1;
      // Quarterly fundamentals (step functions; released ~ every 63 trading days)
      const q = Math.floor(t / 63);
      const assets = shares[i] * 40 * (1 + 0.01 * q);
      const ni = assets * (0.01 + quality[i] * 0.004 + Math.sin(q + i) * 0.002);
      total_assets[k] = assets;
      net_income[k] = ni;
      sales[k] = assets * 0.25;
      equity[k] = assets * 0.45;
      earnings_yield[k] = (ni * 4) / Math.max(1e-9, shares[i] * p1);
    }
  }

  const broadcastFields = new Set(["ret1_spx", "close_spx", "ret1_vix", "close_vix", "day_of_the_week", "month_of_the_year", "quarter_of_year"]);
  const panel: Panel = {
    id: SAMPLE_DATASET_ID,
    dates,
    securities,
    T,
    N,
    fields,
    broadcastFields,
    stats: { rows: T * N, duplicatesDropped: 0, invalidNumbersCoerced: 0, rowsMissingKey: 0, fields: [] },
  };
  panel.stats.fields = computeFieldStats(panel);
  return panel;
}
