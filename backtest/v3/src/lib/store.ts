import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { alphas, backtestRuns, dataVariables } from "@/db/schema";
import { CATALOG, type CatalogEntry } from "./catalog";
import { BASELINE_ALPHAS, TREX_ALPHAS, referenceNote, type Reference } from "./alpha-library";
import { provenanceOf, type ProvenanceRow } from "./engine/provenance";
import { realInfo } from "./engine/realdata";
import {
  DEFAULT_CONFIG,
  normalizeConfig,
  runBacktest,
  type BacktestConfig,
  type BacktestResult,
} from "./engine/backtest";

/** Metrics persisted before IR existed may be missing the field. */
const finite = (x: number | undefined) => (typeof x === "number" && Number.isFinite(x) ? x : 0);

/* ─────────────────────────── seeding ─────────────────────────── */

let seedPromise: Promise<void> | null = null;

export function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = doSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function doSeed(): Promise<void> {
  const [{ count: varCount }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(dataVariables);
  if (varCount === 0) {
    const rows = CATALOG.map(toVariableRow);
    for (let i = 0; i < rows.length; i += 40) {
      await db.insert(dataVariables).values(rows.slice(i, i + 40));
    }
  }

  // alpha library: insert whatever is missing (by name) and run it in the background
  const existing = await db.select({ name: alphas.name }).from(alphas);
  const have = new Set(existing.map((r) => r.name));
  const lib = [
    ...BASELINE_ALPHAS.map((b) => ({
      name: b.name,
      expression: b.expression,
      tags: b.tags,
      notes: "Plain baseline — a sanity check on the data and the engine.",
      reference: null as Reference | null,
    })),
    ...TREX_ALPHAS.map((a) => ({
      name: `Alpha ${a.id}`,
      expression: a.expression,
      tags: a.tags,
      notes: [referenceNote(a.reference), a.reconstructed ? `⚠ ${a.reconstructed}` : ""].filter(Boolean).join("\n"),
      reference: a.reference as Reference | null,
    })),
  ];
  const jobs: { name: string; expression: string; config: BacktestConfig; alphaId: string }[] = [];
  for (const a of lib) {
    if (have.has(a.name)) continue;
    const config = normalizeConfig({ stocks: 1000, days: 1250, portfolio: "trex_booksize", neutralization: "industry", costBps: 0, rebalance: 1, decay: 0 });
    const [row] = await db
      .insert(alphas)
      .values({ name: a.name, expression: a.expression, notes: a.notes, tags: a.tags, status: "research", config, reference: a.reference })
      .returning({ id: alphas.id });
    jobs.push({ name: a.name, expression: a.expression, config, alphaId: row.id });
  }
  if (jobs.length) void runSeedJobs(jobs);
}

/** Real-data backtests are CPU-bound; run them one at a time and yield so the server stays responsive. */
async function runSeedJobs(jobs: { name: string; expression: string; config: BacktestConfig; alphaId: string }[]): Promise<void> {
  for (const j of jobs) {
    await new Promise((r) => setTimeout(r, 60));
    try {
      const result = runBacktest(j.expression, j.config);
      await db.insert(backtestRuns).values({
        alphaId: j.alphaId,
        name: j.name,
        expression: j.expression,
        config: result.config,
        metrics: result.metrics,
        curves: result.curves,
        quantileReturns: result.quantileReturns,
        icSeries: result.icSeries,
        monthlyReturns: result.monthlyReturns,
        positions: result.positions,
        variablesUsed: result.variablesUsed,
        status: result.ok ? "ok" : "error",
        error: result.error?.message ?? null,
        durationMs: result.durationMs,
      });
    } catch (err) {
      console.error("[seed] run failed for", j.name, err);
    }
  }
}

function toVariableRow(e: CatalogEntry) {
  return {
    name: e.name,
    dataset: e.dataset,
    description: e.description,
    dimension: e.dimension,
    valueType: e.valueType,
    category: e.category,
    adjustment: e.adjustment,
    covered: e.covered,
    observations: e.observations,
    periodicity: e.periodicity,
    median: e.median,
    minValue: e.min,
    maxValue: e.max,
    label: e.label,
  };
}

/* ─────────────────────────── types ─────────────────────────── */

export type AlphaRecord = {
  id: string;
  name: string;
  expression: string;
  notes: string;
  hypothesis: string;
  tags: string;
  status: string;
  favorite: boolean;
  config: BacktestConfig;
  reference: Reference | null;
  createdAt: string;
  updatedAt: string;
  lastRun?: RunSummary;
  runCount: number;
};

export type RunSummary = {
  id: string;
  alphaId: string | null;
  name: string;
  expression: string;
  config: BacktestConfig;
  metrics: BacktestResult["metrics"];
  variablesUsed: string[];
  status: string;
  error: string | null;
  durationMs: number;
  createdAt: string;
};

export type RunDetail = RunSummary & {
  curves: BacktestResult["curves"];
  quantileReturns: BacktestResult["quantileReturns"];
  icSeries: BacktestResult["icSeries"];
  monthlyReturns: BacktestResult["monthlyReturns"];
  positions: BacktestResult["positions"];
  signal: { min: number; max: number; mean: number; coverage: number } | null;
};

export type VariableRecord = {
  id: string;
  name: string;
  dataset: string;
  description: string;
  dimension: string;
  valueType: string;
  category: string;
  adjustment: string;
  covered: boolean;
  observations: number | null;
  periodicity: number | null;
  median: number | null;
  minValue: number | null;
  maxValue: number | null;
  label: string;
  provenance: ProvenanceRow;
};

/* ─────────────────────────── variables ─────────────────────────── */

export async function listVariables(filter?: { q?: string; dataset?: string; category?: string }): Promise<VariableRecord[]> {
  await ensureSeeded();
  const conds = [];
  if (filter?.dataset && filter.dataset !== "all") conds.push(eq(dataVariables.dataset, filter.dataset));
  if (filter?.category && filter.category !== "all") conds.push(eq(dataVariables.category, filter.category));
  if (filter?.q) {
    const like = `%${filter.q.toLowerCase()}%`;
    conds.push(sql`lower(${dataVariables.name}) like ${like} or lower(${dataVariables.label}) like ${like}`);
  }
  const rows = await db
    .select()
    .from(dataVariables)
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(dataVariables.dataset, dataVariables.name);
  return rows.map((r) => ({ ...r, provenance: provenanceOf(r.name) })) as unknown as VariableRecord[];
}

/* ─────────────────────────── alphas ─────────────────────────── */

export async function listAlphas(): Promise<AlphaRecord[]> {
  await ensureSeeded();
  const [alphaRows, runRows, counts] = await Promise.all([
    db.select().from(alphas).orderBy(desc(alphas.updatedAt)),
    db
      .select()
      .from(backtestRuns)
      .orderBy(desc(backtestRuns.createdAt))
      .limit(400),
    db
      .select({ alphaId: backtestRuns.alphaId, count: sql<number>`count(*)::int` })
      .from(backtestRuns)
      .groupBy(backtestRuns.alphaId),
  ]);

  const latest = new Map<string, RunSummary>();
  for (const r of runRows) {
    if (!r.alphaId) continue;
    if (!latest.has(r.alphaId)) latest.set(r.alphaId, toRunSummary(r));
  }
  const countMap = new Map<string, number>();
  for (const c of counts) if (c.alphaId) countMap.set(c.alphaId, c.count);

  return alphaRows.map((a) => ({
    id: a.id,
    name: a.name,
    expression: a.expression,
    notes: a.notes,
    hypothesis: a.hypothesis,
    tags: a.tags,
    status: a.status,
    favorite: a.favorite,
    config: normalizeConfig(a.config as Partial<BacktestConfig>),
    reference: (a.reference as Reference | null) ?? null,
    createdAt: a.createdAt.toISOString(),
    updatedAt: a.updatedAt.toISOString(),
    lastRun: latest.get(a.id),
    runCount: countMap.get(a.id) ?? 0,
  }));
}

export async function getAlpha(id: string): Promise<AlphaRecord | null> {
  await ensureSeeded();
  const rows = await db.select().from(alphas).where(eq(alphas.id, id)).limit(1);
  if (!rows.length) return null;
  const a = rows[0];
  const runs = await db
    .select()
    .from(backtestRuns)
    .where(eq(backtestRuns.alphaId, id))
    .orderBy(desc(backtestRuns.createdAt))
    .limit(50);
  return {
    id: a.id,
    name: a.name,
    expression: a.expression,
    notes: a.notes,
    hypothesis: a.hypothesis,
    tags: a.tags,
    status: a.status,
    favorite: a.favorite,
    config: normalizeConfig(a.config as Partial<BacktestConfig>),
    reference: (a.reference as Reference | null) ?? null,
    createdAt: a.createdAt.toISOString(),
    updatedAt: a.updatedAt.toISOString(),
    lastRun: runs[0] ? toRunSummary(runs[0]) : undefined,
    runCount: runs.length,
  };
}

export type AlphaInput = {
  name?: string;
  expression?: string;
  notes?: string;
  hypothesis?: string;
  tags?: string;
  status?: string;
  favorite?: boolean;
  config?: Partial<BacktestConfig>;
};

export async function createAlpha(input: AlphaInput): Promise<AlphaRecord> {
  await ensureSeeded();
  const [row] = await db
    .insert(alphas)
    .values({
      name: input.name?.trim() || "untitled alpha",
      expression: input.expression ?? "",
      notes: input.notes ?? "",
      hypothesis: input.hypothesis ?? "",
      tags: input.tags ?? "",
      status: input.status ?? "draft",
      favorite: input.favorite ?? false,
      config: normalizeConfig(input.config),
    })
    .returning();
  return { ...(await getAlpha(row.id))!, };
}

export async function updateAlpha(id: string, input: AlphaInput): Promise<AlphaRecord | null> {
  await ensureSeeded();
  const patch: Record<string, unknown> = { updatedAt: new Date() };
  if (input.name !== undefined) patch.name = input.name.trim() || "untitled alpha";
  if (input.expression !== undefined) patch.expression = input.expression;
  if (input.notes !== undefined) patch.notes = input.notes;
  if (input.hypothesis !== undefined) patch.hypothesis = input.hypothesis;
  if (input.tags !== undefined) patch.tags = input.tags;
  if (input.status !== undefined) patch.status = input.status;
  if (input.favorite !== undefined) patch.favorite = input.favorite;
  if (input.config !== undefined) patch.config = normalizeConfig(input.config);
  await db.update(alphas).set(patch).where(eq(alphas.id, id));
  return getAlpha(id);
}

export async function deleteAlpha(id: string): Promise<void> {
  await ensureSeeded();
  await db.delete(alphas).where(eq(alphas.id, id));
}

/* ─────────────────────────── runs ─────────────────────────── */

export function toRunSummary(r: typeof backtestRuns.$inferSelect): RunSummary {
  return {
    id: r.id,
    alphaId: r.alphaId,
    name: r.name,
    expression: r.expression,
    config: normalizeConfig(r.config as Partial<BacktestConfig>),
    metrics: r.metrics as BacktestResult["metrics"],
    variablesUsed: (r.variablesUsed as string[]) ?? [],
    status: r.status,
    error: r.error,
    durationMs: r.durationMs,
    createdAt: r.createdAt.toISOString(),
  };
}

export async function persistRun(opts: {
  alphaId?: string | null;
  name?: string;
  result: BacktestResult;
}): Promise<RunSummary> {
  await ensureSeeded();
  const r = opts.result;
  const [row] = await db
    .insert(backtestRuns)
    .values({
      alphaId: opts.alphaId ?? null,
      name: opts.name ?? "ad-hoc run",
      expression: r.expression,
      config: r.config,
      metrics: r.metrics,
      curves: r.curves,
      quantileReturns: r.quantileReturns,
      icSeries: r.icSeries,
      monthlyReturns: r.monthlyReturns,
      positions: r.positions,
      variablesUsed: r.variablesUsed,
      status: r.ok ? "ok" : "error",
      error: r.error?.message ?? null,
      durationMs: r.durationMs,
    })
    .returning();
  return toRunSummary(row);
}

export async function listRuns(opts: { alphaId?: string; limit?: number } = {}): Promise<RunSummary[]> {
  await ensureSeeded();
  const rows = opts.alphaId
    ? await db
        .select()
        .from(backtestRuns)
        .where(eq(backtestRuns.alphaId, opts.alphaId))
        .orderBy(desc(backtestRuns.createdAt))
        .limit(opts.limit ?? 50)
    : await db.select().from(backtestRuns).orderBy(desc(backtestRuns.createdAt)).limit(opts.limit ?? 60);
  return rows.map(toRunSummary);
}

export async function getRunDetail(id: string): Promise<RunDetail | null> {
  await ensureSeeded();
  const rows = await db.select().from(backtestRuns).where(eq(backtestRuns.id, id)).limit(1);
  if (!rows.length) return null;
  const r = rows[0];
  return {
    ...toRunSummary(r),
    curves: r.curves as BacktestResult["curves"],
    quantileReturns: r.quantileReturns as BacktestResult["quantileReturns"],
    icSeries: r.icSeries as BacktestResult["icSeries"],
    monthlyReturns: r.monthlyReturns as BacktestResult["monthlyReturns"],
    positions: r.positions as BacktestResult["positions"],
    signal: null,
  };
}

export type RunDetailLite = RunDetail;

export async function deleteRun(id: string): Promise<void> {
  await ensureSeeded();
  await db.delete(backtestRuns).where(eq(backtestRuns.id, id));
}

/* ─────────────────────────── overview ─────────────────────────── */

export async function overview() {
  await ensureSeeded();
  const [[alphaCount], [runCount], [varCount]] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(alphas),
    db.select({ count: sql<number>`count(*)::int` }).from(backtestRuns),
    db.select({ count: sql<number>`count(*)::int` }).from(dataVariables),
  ]);
  const runs = await listRuns({ limit: 120 });
  const okRuns = runs.filter((r) => r.status === "ok");
  const leaderboard = [...okRuns].sort((a, b) => b.metrics.sharpe - a.metrics.sharpe).slice(0, 10);
  const bestByAlpha = new Map<string, RunSummary>();
  for (const r of okRuns) {
    const key = r.alphaId ?? r.id;
    const cur = bestByAlpha.get(key);
    if (!cur || r.metrics.sharpe > cur.metrics.sharpe) bestByAlpha.set(key, r);
  }
  const unique = [...bestByAlpha.values()].sort((a, b) => b.metrics.sharpe - a.metrics.sharpe);
  return {
    alphaCount: alphaCount.count,
    runCount: runCount.count,
    variableCount: varCount.count,
    datasetCount: CATALOG.length ? new Set(CATALOG.map((c) => c.dataset)).size : 0,
    avgSharpe: okRuns.length ? okRuns.reduce((a, b) => a + b.metrics.sharpe, 0) / okRuns.length : 0,
    bestSharpe: unique[0]?.metrics.sharpe ?? 0,
    avgIc: okRuns.length ? okRuns.reduce((a, b) => a + b.metrics.icMean, 0) / okRuns.length : 0,
    avgIr: okRuns.length ? okRuns.reduce((a, b) => a + finite(b.metrics.ir), 0) / okRuns.length : 0,
    bestIr: okRuns.reduce((a, b) => Math.max(a, finite(b.metrics.ir)), 0),
    bestIrPerTvr: okRuns.reduce((a, b) => Math.max(a, finite(b.metrics.irPerSqrtTvr)), 0),
    leaderboard: unique.slice(0, 8),
    recent: runs.slice(0, 12),
    defaultConfig: DEFAULT_CONFIG,
    data: realInfo(),
  };
}

export type Overview = Awaited<ReturnType<typeof overview>>;
