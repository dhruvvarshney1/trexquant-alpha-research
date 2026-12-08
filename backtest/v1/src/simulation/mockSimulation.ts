export type SimulationMode = "fast" | "slow";
export type SimulationStatus =
  | "queued"
  | "executing_alpha_code"
  | "loading_data"
  | "simulating"
  | "generating_results"
  | "success"
  | "error";

export interface SimulationMetrics {
  ir: number;
  tvr: number;
  dd: number;
  ret: number;
  irSqrtTvr: number;
  longBook: number;
  shortBook: number;
  longStocks: number;
  shortStocks: number;
  liq: number;
  liqN: number;
  region: string;
}

export interface SimulationSeries {
  dates: string[];
  pnl: number[];
  longStocks: number[];
  shortStocks: number[];
  longN: number[];
  shortN: number[];
  longSize: number[];
  shortSize: number[];
  tradesBuy: number[];
  tradesSell: number[];
}

export interface SimulationResult {
  start: string;
  end: string;
  metrics: SimulationMetrics;
  series: SimulationSeries;
  hash: string;
  completedAt: number;
}

export interface SimulationRequest {
  code: string;
  mode: SimulationMode;
  lookback?: number;
}

export interface SimulationError {
  message: string;
  traceback: string;
}

export interface SimulationPoll {
  status: SimulationStatus;
  progress: number;
  etaSeconds: number;
  result?: SimulationResult;
  error?: SimulationError;
}

export interface SimulationApi {
  postSimulate(request: SimulationRequest): Promise<{ jobId: string }>;
  getSimulation(jobId: string): Promise<SimulationPoll>;
  deleteSimulation(jobId: string): Promise<{ cancelled: boolean }>;
}

interface Job {
  request: SimulationRequest;
  startedAt: number;
  duration: number;
  shouldFail: boolean;
  result?: SimulationResult;
}

function hashString(value: string) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function hashHex(value: string) {
  return Array.from({ length: 4 }, (_, index) => hashString(`${value}:${index}`).toString(16).padStart(8, "0")).join("");
}

function makeRandom(seed: number) {
  let state = seed || 1;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function makeNormal(random: () => number) {
  let spare: number | null = null;
  return () => {
    if (spare !== null) {
      const value = spare;
      spare = null;
      return value;
    }
    const first = Math.max(random(), 1e-12);
    const second = random();
    const radius = Math.sqrt(-2 * Math.log(first));
    const angle = 2 * Math.PI * second;
    spare = radius * Math.sin(angle);
    return radius * Math.cos(angle);
  };
}

function nthWeekday(year: number, month: number, weekday: number, nth: number) {
  const first = new Date(Date.UTC(year, month, 1));
  const offset = (weekday - first.getUTCDay() + 7) % 7;
  return new Date(Date.UTC(year, month, 1 + offset + (nth - 1) * 7));
}

function lastWeekday(year: number, month: number, weekday: number) {
  const last = new Date(Date.UTC(year, month + 1, 0));
  const offset = (last.getUTCDay() - weekday + 7) % 7;
  return new Date(Date.UTC(year, month + 1, -offset));
}

function easterSunday(year: number) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month, day));
}

function observedDate(date: Date) {
  const day = date.getUTCDay();
  if (day === 6) date.setUTCDate(date.getUTCDate() - 1);
  if (day === 0) date.setUTCDate(date.getUTCDate() + 1);
  return date;
}

function tradingDates() {
  const holidays = new Set<string>();
  for (let year = 2006; year <= 2021; year += 1) {
    const dates = [
      observedDate(new Date(Date.UTC(year, 0, 1))),
      nthWeekday(year, 0, 1, 3),
      nthWeekday(year, 1, 1, 3),
      new Date(easterSunday(year).getTime() - 2 * 86400000),
      lastWeekday(year, 4, 1),
      observedDate(new Date(Date.UTC(year, 6, 4))),
      nthWeekday(year, 8, 1, 1),
      nthWeekday(year, 10, 4, 4),
      observedDate(new Date(Date.UTC(year, 11, 25))),
    ];
    if (year >= 2021) dates.push(observedDate(new Date(Date.UTC(year, 5, 19))));
    dates.forEach((date) => holidays.add(date.toISOString().slice(0, 10)));
  }

  const all: string[] = [];
  const date = new Date(Date.UTC(2006, 3, 3));
  const last = Date.UTC(2021, 11, 30);
  while (date.getTime() <= last) {
    const weekday = date.getUTCDay();
    const key = date.toISOString().slice(0, 10);
    if (weekday !== 0 && weekday !== 6 && !holidays.has(key)) all.push(`${key}T00:00:00.000Z`);
    date.setUTCDate(date.getUTCDate() + 1);
  }

  const targetLength = Math.min(3950, all.length);
  return Array.from({ length: targetLength }, (_, index) => {
    const sourceIndex = Math.round((index * (all.length - 1)) / Math.max(1, targetLength - 1));
    return all[sourceIndex];
  });
}

function average(values: number[]) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function centeredSeries(raw: number[], target: number, min: number, max: number) {
  const lowValue = Math.min(...raw);
  const highValue = Math.max(...raw);
  let lowShift = min - highValue;
  let highShift = max - lowValue;
  for (let iteration = 0; iteration < 40; iteration += 1) {
    const shift = (lowShift + highShift) / 2;
    const shiftedMean = average(raw.map((value) => Math.min(max, Math.max(min, value + shift))));
    if (shiftedMean < target) lowShift = shift;
    else highShift = shift;
  }
  const shift = (lowShift + highShift) / 2;
  return raw.map((value) => Math.min(max, Math.max(min, value + shift)));
}

function makeCountSeries(length: number, target: number, random: () => number) {
  let drift = 0;
  const values = Array.from({ length }, () => {
    drift = drift * 0.985 + (random() - 0.5) * 36;
    return target + drift;
  });
  return centeredSeries(values, target, 300, 850);
}

function calculateDrawdown(values: number[], averageBook: number) {
  let peak = values[0] ?? 0;
  let maximum = 0;
  for (const value of values) {
    peak = Math.max(peak, value);
    maximum = Math.max(maximum, peak - value);
  }
  return (maximum / averageBook) * 100;
}

export function buildMockResult(code: string): SimulationResult {
  const seed = hashString(code || "alpha");
  const random = makeRandom(seed);
  const normal = makeNormal(random);
  const dates = tradingDates();
  const count = dates.length;

  const longSize = Array.from({ length: count }, () => 1_000_000 * (0.96 + random() * 0.08));
  const shortSize = Array.from({ length: count }, () => 1_000_000 * (0.96 + random() * 0.08));
  const averageLongBook = average(longSize);
  const averageShortBook = average(shortSize);
  const averageBook = (averageLongBook + averageShortBook) / 2;

  const longStocks = makeCountSeries(count, 777, random);
  const shortStocks = makeCountSeries(count, 772, random);
  const longN = makeCountSeries(count, 702, random);
  const shortN = makeCountSeries(count, 698, random);

  const rawBuy = Array.from({ length: count }, () => 100_000 + random() ** 2.2 * 1_700_000);
  const rawSell = Array.from({ length: count }, () => 100_000 + random() ** 2.2 * 1_700_000);
  const rawTurnover = (average(rawBuy) + average(rawSell)) / 2;
  const tradeScale = (0.63 * averageBook) / rawTurnover;
  const tradesBuy = rawBuy.map((value) => value * tradeScale);
  const tradesSell = rawSell.map((value) => value * tradeScale);

  const targetDailyMean = 0.085 / 252;
  const targetIr = 0.0944;
  const noise = new Array<number>(count);
  for (let index = 0; index < count; index += 2) {
    const magnitude = Math.abs(normal());
    noise[index] = magnitude;
    if (index + 1 < count) noise[index + 1] = -magnitude;
  }
  // A short controlled down leg makes the synthetic drawdown comparable to a realistic alpha run.
  const drawdownStart = Math.floor((count * 0.45) / 2) * 2;
  if (drawdownStart >= 2 && drawdownStart + 26 < count) {
    noise[drawdownStart - 2] = 0.04;
    noise[drawdownStart - 1] = -0.04;
    for (let index = drawdownStart; index < drawdownStart + 26; index += 1) noise[index] = -1.055;
  }
  const noiseMean = average(noise);
  const centeredNoise = noise.map((value) => value - noiseMean);
  const noiseStd = Math.sqrt(average(centeredNoise.map((value) => value ** 2)));
  const dailyReturns = centeredNoise.map((value) => targetDailyMean + (value / noiseStd) * (targetDailyMean / targetIr));

  let cumulative = 0;
  const pnl = dailyReturns.map((value) => {
    cumulative += value * averageBook;
    return cumulative;
  });

  const realizedMean = average(dailyReturns);
  const realizedStd = Math.sqrt(average(dailyReturns.map((value) => (value - realizedMean) ** 2)));
  const ir = realizedMean / realizedStd;
  const turnover = ((average(tradesBuy) + average(tradesSell)) / 2) / averageBook;
  const ret = (pnl[pnl.length - 1] / averageBook) * (252 / count);
  const liq = centeredSeries(Array.from({ length: count }, () => 489 + (random() - 0.5) * 160), 489, 50, 1500);
  const liqN = centeredSeries(Array.from({ length: count }, () => 224 + (random() - 0.5) * 90), 224, 25, 900);

  return {
    start: dates[0],
    end: dates[dates.length - 1],
    metrics: {
      ir,
      tvr: turnover,
      dd: calculateDrawdown(pnl, averageBook),
      ret,
      irSqrtTvr: ir / Math.sqrt(turnover),
      longBook: averageLongBook / 1_000_000,
      shortBook: averageShortBook / 1_000_000,
      longStocks: average(longStocks),
      shortStocks: average(shortStocks),
      liq: Math.round(average(liq)),
      liqN: Math.round(average(liqN)),
      region: "us",
    },
    series: {
      dates,
      pnl,
      longStocks,
      shortStocks,
      longN,
      shortN,
      longSize,
      shortSize,
      tradesBuy,
      tradesSell,
    },
    hash: hashHex(code || "alpha"),
    completedAt: Date.now(),
  };
}

class MockSimulationApi implements SimulationApi {
  private jobs = new Map<string, Job>();

  async postSimulate(request: SimulationRequest) {
    const seed = hashString(`${request.code}:${Date.now()}`);
    const jobId = `${Date.now().toString(36)}-${seed.toString(36)}`;
    const duration = 3000 + (hashString(request.code) % 3001);
    this.jobs.set(jobId, {
      request,
      startedAt: Date.now(),
      duration,
      shouldFail: /\braise\b|SIMULATION_ERROR|1\s*\/\s*0/.test(request.code),
    });
    return { jobId };
  }

  async getSimulation(jobId: string): Promise<SimulationPoll> {
    const job = this.jobs.get(jobId);
    if (!job) {
      return {
        status: "error",
        progress: 0,
        etaSeconds: 0,
        error: { message: "Failed to submit simulation", traceback: "Traceback (most recent call last):\n  RuntimeError: Simulation job not found" },
      };
    }

    const elapsed = Date.now() - job.startedAt;
    const etaSeconds = Math.max(0, Math.ceil((job.duration - elapsed) / 1000));
    if (job.shouldFail && elapsed >= Math.min(2200, job.duration * 0.62)) {
      return {
        status: "error",
        progress: 62,
        etaSeconds: 0,
        error: {
          message: "Failed to submit simulation",
          traceback: "Traceback (most recent call last):\n  File \"<alpha>\", line 2, in <module>\n    raise RuntimeError(\"Simulation error\")\nRuntimeError: Simulation error",
        },
      };
    }

    if (elapsed >= job.duration) {
      if (!job.result) job.result = buildMockResult(job.request.code);
      return { status: "success", progress: 100, etaSeconds: 0, result: job.result };
    }

    if (elapsed < 350) return { status: "queued", progress: 4, etaSeconds };
    if (elapsed < 1150) return { status: "loading_data", progress: 18 + Math.round((elapsed / 1150) * 8), etaSeconds };
    if (elapsed < 1700) return { status: "executing_alpha_code", progress: 34, etaSeconds };
    if (elapsed < job.duration - 750) {
      const progress = Math.min(82, 38 + Math.round(((elapsed - 1700) / Math.max(1, job.duration - 2450)) * 42));
      return { status: "simulating", progress, etaSeconds };
    }
    return { status: "generating_results", progress: 88 + Math.round(((elapsed - (job.duration - 750)) / 750) * 10), etaSeconds };
  }

  async deleteSimulation(jobId: string) {
    this.jobs.delete(jobId);
    return { cancelled: true };
  }
}

export const simulationApi: SimulationApi = new MockSimulationApi();