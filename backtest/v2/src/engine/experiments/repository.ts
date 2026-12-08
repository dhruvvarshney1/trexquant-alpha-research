import { db } from "@/db";
import { alphas, alphaVersions, experiments } from "@/db/schema";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { BacktestConfig } from "../backtest/config";
import { BacktestResult } from "../backtest/engine";
import { correlation } from "../metrics/metrics";

/**
 * Experiment persistence. Every run inserts a NEW row (append-only); rows
 * are never updated except to toggle `archived`.
 */

export interface NewExperiment {
  alphaId?: number | null;
  alphaName: string;
  formula: string;
  formulaVersion?: number | null;
  datasetId: string;
  config: BacktestConfig;
  result?: BacktestResult | null;
  status: "success" | "failed";
  error?: string | null;
  durationMs: number;
}

export async function saveExperiment(e: NewExperiment) {
  const m = e.result?.metrics ?? {};
  const [row] = await db
    .insert(experiments)
    .values({
      experimentUid: randomUUID(),
      alphaId: e.alphaId ?? null,
      alphaName: e.alphaName,
      formula: e.formula,
      formulaVersion: e.formulaVersion ?? null,
      datasetId: e.datasetId,
      startDate: e.result?.dates[0] ?? e.config.startDate ?? null,
      endDate: e.result?.dates[e.result.dates.length - 1] ?? e.config.endDate ?? null,
      config: e.config as unknown as Record<string, unknown>,
      metrics: e.result?.metrics ?? null,
      result: e.result ? (e.result as unknown as Record<string, unknown>) : null,
      dailyNetReturns: e.result?.series.net ?? null,
      dates: e.result?.dates ?? null,
      status: e.status,
      error: e.error ?? null,
      durationMs: e.durationMs,
      ir: m.ir ?? null,
      irOverSqrtTvr: m.irOverSqrtTvr ?? null,
      maxDrawdown: m.maxDrawdown ?? null,
      sharpe: m.sharpe ?? null,
      turnover: m.tvr ?? null,
      netAnnualizedReturn: m.annualizedReturn ?? null,
    })
    .returning();
  return row;
}

export async function listExperiments(opts: { includeArchived?: boolean; alphaId?: number } = {}) {
  const conds = [];
  if (!opts.includeArchived) conds.push(eq(experiments.archived, false));
  if (opts.alphaId) conds.push(eq(experiments.alphaId, opts.alphaId));
  return db
    .select({
      id: experiments.id,
      experimentUid: experiments.experimentUid,
      alphaId: experiments.alphaId,
      alphaName: experiments.alphaName,
      formula: experiments.formula,
      formulaVersion: experiments.formulaVersion,
      datasetId: experiments.datasetId,
      startDate: experiments.startDate,
      endDate: experiments.endDate,
      config: experiments.config,
      metrics: experiments.metrics,
      status: experiments.status,
      error: experiments.error,
      durationMs: experiments.durationMs,
      ir: experiments.ir,
      irOverSqrtTvr: experiments.irOverSqrtTvr,
      maxDrawdown: experiments.maxDrawdown,
      sharpe: experiments.sharpe,
      turnover: experiments.turnover,
      netAnnualizedReturn: experiments.netAnnualizedReturn,
      archived: experiments.archived,
      createdAt: experiments.createdAt,
    })
    .from(experiments)
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(experiments.createdAt));
}

export async function getExperiment(id: number) {
  const [row] = await db.select().from(experiments).where(eq(experiments.id, id));
  return row ?? null;
}

export async function setArchived(id: number, archived: boolean) {
  const [row] = await db.update(experiments).set({ archived }).where(eq(experiments.id, id)).returning();
  return row ?? null;
}

/** Side-by-side comparison + pairwise correlation of daily net returns (aligned on common dates). */
export async function compareExperiments(ids: number[]) {
  if (!ids.length) return { experiments: [], correlation: [], commonDates: 0 };
  const rows = await db
    .select({
      id: experiments.id,
      alphaName: experiments.alphaName,
      formula: experiments.formula,
      formulaVersion: experiments.formulaVersion,
      datasetId: experiments.datasetId,
      startDate: experiments.startDate,
      endDate: experiments.endDate,
      metrics: experiments.metrics,
      dailyNetReturns: experiments.dailyNetReturns,
      dates: experiments.dates,
      status: experiments.status,
      createdAt: experiments.createdAt,
      config: experiments.config,
    })
    .from(experiments)
    .where(inArray(experiments.id, ids));
  const ordered = ids.map((id) => rows.find((r) => r.id === id)).filter((r): r is NonNullable<typeof r> => !!r);
  // align on common dates
  const maps = ordered.map((r) => {
    const m = new Map<string, number>();
    (r.dates ?? []).forEach((d, i) => m.set(d, r.dailyNetReturns?.[i] ?? NaN));
    return m;
  });
  let common: string[] = maps.length ? Array.from(maps[0].keys()) : [];
  for (const m of maps.slice(1)) common = common.filter((d) => m.has(d));
  const vectors = maps.map((m) => common.map((d) => m.get(d)!));
  const corr: (number | null)[][] = vectors.map((a) => vectors.map((b) => (a === b ? 1 : correlation(a, b))));
  const cum = vectors.map((v) => {
    let e = 1;
    return v.map((x) => (e *= 1 + (x === x ? x : 0)) - 1);
  });
  return {
    experiments: ordered.map(({ dailyNetReturns: _d, dates: _dt, ...rest }) => rest),
    correlation: corr,
    commonDates: common.length,
    dates: common,
    cumulative: cum,
  };
}

// ---------------- Alphas ----------------

export async function listAlphas() {
  const rows = await db
    .select({
      id: alphas.id,
      name: alphas.name,
      description: alphas.description,
      currentVersion: alphas.currentVersion,
      formula: alphas.formula,
      tags: alphas.tags,
      createdAt: alphas.createdAt,
      updatedAt: alphas.updatedAt,
      experimentCount: sql<number>`(select count(*) from experiments e where e.alpha_id = ${alphas.id})`.mapWith(Number),
      bestIr: sql<number | null>`(select max(e.ir) from experiments e where e.alpha_id = ${alphas.id} and e.status = 'success')`,
    })
    .from(alphas)
    .orderBy(desc(alphas.updatedAt));
  return rows;
}

export async function getAlpha(id: number) {
  const [a] = await db.select().from(alphas).where(eq(alphas.id, id));
  if (!a) return null;
  const versions = await db.select().from(alphaVersions).where(eq(alphaVersions.alphaId, id)).orderBy(desc(alphaVersions.version));
  return { ...a, versions };
}

export async function createAlpha(input: { name: string; formula: string; description?: string; tags?: string[]; note?: string }) {
  const [a] = await db
    .insert(alphas)
    .values({ name: input.name.trim() || "Untitled alpha", formula: input.formula, description: input.description ?? "", tags: input.tags ?? [], currentVersion: 1 })
    .returning();
  await db.insert(alphaVersions).values({ alphaId: a.id, version: 1, formula: input.formula, note: input.note ?? "initial" });
  return getAlpha(a.id);
}

/** Update: a changed formula creates a new immutable version; metadata-only edits do not. */
export async function updateAlpha(id: number, input: { name?: string; formula?: string; description?: string; tags?: string[]; note?: string }) {
  const [a] = await db.select().from(alphas).where(eq(alphas.id, id));
  if (!a) return null;
  let version = a.currentVersion;
  if (input.formula !== undefined && input.formula !== a.formula) {
    version = a.currentVersion + 1;
    await db.insert(alphaVersions).values({ alphaId: id, version, formula: input.formula, note: input.note ?? "" });
  }
  await db
    .update(alphas)
    .set({
      name: input.name?.trim() || a.name,
      formula: input.formula ?? a.formula,
      description: input.description ?? a.description,
      tags: input.tags ?? a.tags,
      currentVersion: version,
      updatedAt: new Date(),
    })
    .where(eq(alphas.id, id));
  return getAlpha(id);
}

export async function duplicateAlpha(id: number) {
  const a = await getAlpha(id);
  if (!a) return null;
  return createAlpha({ name: `${a.name} (copy)`, formula: a.formula, description: a.description ?? "", tags: a.tags ?? [], note: `duplicated from #${id} v${a.currentVersion}` });
}

export async function deleteAlpha(id: number) {
  await db.delete(alphas).where(eq(alphas.id, id));
}
