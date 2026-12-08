import { afterAll, beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseCsv } from "@/engine/data/csv";
import { buildPanel, ensureReturns, normalizeDate, slicePanel } from "@/engine/data/panel";
import { loadCsvFile } from "@/engine/data/loaders";
import { parseDescriptorCsv, loadRegistry } from "@/engine/data/registry";
import { generateSamplePanel } from "@/engine/data/sample";

describe("CSV parsing and panel ingestion", () => {
  it("parses quoted CSV with embedded commas and quotes", () => {
    const recs = parseCsv('a,b\n1,"x, ""y"""\n2,z\n');
    expect(recs).toEqual([
      { a: "1", b: 'x, "y"' },
      { a: "2", b: "z" },
    ]);
  });

  it("normalises date formats", () => {
    expect(normalizeDate("2020-01-05")).toBe("2020-01-05");
    expect(normalizeDate("2020/1/5")).toBe("2020-01-05");
    expect(normalizeDate("20200105")).toBe("2020-01-05");
    expect(normalizeDate("1/5/2020")).toBe("2020-01-05");
    expect(normalizeDate("garbage")).toBeNull();
  });

  it("handles duplicates, invalid numbers, missing keys and unsorted input", () => {
    const rows = [
      { date: "2020-01-02", security: "B", values: { close: 11 } },
      { date: "2020-01-01", security: "A", values: { close: 10 } },
      { date: "2020-01-01", security: "B", values: { close: "inf" as unknown as number } },
      { date: "2020-01-01", security: "A", values: { close: 12 } }, // duplicate → last wins
      { date: "", security: "A", values: { close: 1 } }, // missing key
      { date: "2020-01-02", security: "A", values: { close: NaN } },
    ];
    const p = buildPanel("t", rows, ["close"]);
    expect(p.dates).toEqual(["2020-01-01", "2020-01-02"]);
    expect(p.securities).toEqual(["A", "B"]);
    expect(p.stats.duplicatesDropped).toBe(1);
    expect(p.stats.invalidNumbersCoerced).toBe(1);
    expect(p.stats.rowsMissingKey).toBe(1);
    expect(p.fields.get("close")![0]).toBe(12);
    expect(Number.isNaN(p.fields.get("close")![1])).toBe(true);
    ensureReturns(p);
    expect(p.fields.has("ret1")).toBe(true);
    expect(p.fields.get("ret1")![2 * 1 + 0]).toBeNaN(); // close NaN at t=1 for A → ret NaN
  });

  it("loads a long-format CSV file with auto-detected columns and derives ret1", async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trex-"));
    const file = path.join(dir, "m.csv");
    fs.writeFileSync(file, "trade_date,ticker,close,volume,ret1_spx\n2020-01-01,A,10,100,0.01\n2020-01-01,B,20,200,0.01\n2020-01-02,A,11,110,0.02\n2020-01-02,B,19,190,0.02\n");
    const p = await loadCsvFile("csv", file);
    expect(p.T).toBe(2);
    expect(p.N).toBe(2);
    expect(p.fields.get("ret1")![2]).toBeCloseTo(0.1, 10);
    expect(p.broadcastFields.has("ret1_spx")).toBe(true);
    expect(p.broadcastFields.has("close")).toBe(false);
  });

  it("loads the real Yahoo equity and ETF bundles from local disk", async () => {
    const dir = path.join(process.cwd(), "data", "market");
    const eq = await loadCsvFile("real-eq-test", path.join(dir, "real_us_equities_2009_2021.csv"));
    expect(eq.dates[0]).toBe("2009-01-02");
    expect(eq.dates.at(-1)).toBe("2021-12-31");
    expect(eq.N).toBe(12);
    expect(eq.T).toBeGreaterThan(3200);
    expect(eq.securities).toContain("AAPL");
    expect(eq.securities).toContain("NVDA");
    expect(eq.fields.has("ret1")).toBe(true);
    expect(eq.fields.has("ret20")).toBe(true);
    expect(eq.fields.has("sector")).toBe(true);
    expect(eq.broadcastFields.has("ret1_spy")).toBe(true);
    expect(eq.stats.fields.find((f) => f.name === "close")!.coverage).toBeGreaterThan(0.99);
    expect(eq.stats.fields.find((f) => f.name === "ret1")!.coverage).toBeGreaterThan(0.99);

    const etf = await loadCsvFile("real-etf-test", path.join(dir, "real_us_etfs_2009_2021.csv"));
    expect(etf.N).toBe(10);
    expect(etf.securities).toContain("SPY");
    expect(etf.securities).toContain("GLD");
    expect(etf.broadcastFields.has("ret1_spy")).toBe(true);
    const spy = etf.securities.indexOf("SPY");
    const firstValid = etf.dates.findIndex((_, t) => !Number.isNaN(etf.fields.get("ret1_spy")![t * etf.N + spy]));
    expect(firstValid).toBeGreaterThan(0);
    expect(etf.fields.get("ret1")![firstValid * etf.N + spy]).toBeCloseTo(etf.fields.get("ret1_spy")![firstValid * etf.N + spy], 10);
  });

  it("loads FRED macro observations as native-frequency context without inventing returns", async () => {
    const file = path.join(process.cwd(), "data", "market", "real_fred_macro_2009_2021.csv");
    const p = await loadCsvFile("real-fred-test", file);
    expect(p.securities).toEqual(["US_MACRO"]);
    expect(p.dates[0]).toBe("2009-01-01");
    expect(p.dates.at(-1)).toBe("2021-12-31");
    expect(p.fields.has("cpi_all_urban_consumers")).toBe(true);
    expect(p.fields.has("treasury_10y_yield")).toBe(true);
    expect(p.fields.has("unemployment_rate_20plus_nsa")).toBe(true);
    expect(p.fields.has("ret1")).toBe(false);
    expect(p.stats.fields.find((f) => f.name === "cpi_all_urban_consumers")!.coverage).toBeLessThan(0.1);
  });

  it("slices panels by date range", () => {
    const p = generateSamplePanel({ numSecurities: 5, startYear: 2020, endYear: 2020 });
    const s = slicePanel(p, "2020-06-01", "2020-06-30");
    expect(s.dates[0] >= "2020-06-01").toBe(true);
    expect(s.dates[s.T - 1] <= "2020-06-30").toBe(true);
    expect(s.fields.get("close")!.length).toBe(s.T * s.N);
  });
});

describe("variable registry", () => {
  it("parses the descriptor CSV, keeps first of duplicate names, and extracts metadata", () => {
    const reg = loadRegistry();
    expect(reg.descriptors.length).toBeGreaterThan(200);
    expect(reg.duplicates).toContain("depreciation_amortization");
    expect(reg.duplicates).toContain("total_operating_expenses");
    const close = reg.byName.get("close")!;
    expect(close.dataset).toBe("GROUP_backoffice");
    expect(close.adjustment).toBe("CAX_ADJ_DIV_D1");
    expect(close.coverageFlag).toBe(true);
    expect(close.meta.count).toBe(3251);
    expect(close.meta.max).toBe(1092.34);
    expect(close.meta.label).toBe("adjusted close price");
    expect(reg.byName.get("industry")!.type).toBe("int");
    expect(reg.byName.get("cpi_all_urban_consumers")!.dimension).toBe("1D");
    const { descriptors } = parseDescriptorCsv("Variable,Dataset,Description,Dimension,Type,Category,Adjustment,Coverage,Additional metadata\nx,ds,desc,2D,single,Technical,—,No,1<br>2<br>—<br>0<br>5<br>lbl\n");
    expect(descriptors[0].meta).toEqual({ count: 1, ratio: 2, fillValue: null, min: 0, max: 5, label: "lbl" });
  });

  it("sample dataset covers 2009–2021 and distinguishes loaded vs registered-only descriptors", () => {
    const p = generateSamplePanel({ numSecurities: 3 });
    expect(p.dates[0]).toBe("2009-01-02");
    expect(p.dates[p.T - 1]).toBe("2021-12-31");
    const reg = loadRegistry();
    const loaded = reg.descriptors.filter((d) => p.fields.has(d.name));
    const notLoaded = reg.descriptors.filter((d) => !p.fields.has(d.name));
    expect(loaded.length).toBeGreaterThan(15);
    expect(notLoaded.length).toBeGreaterThan(100);
    expect(notLoaded.some((d) => d.name === "goodwill")).toBe(true);
  });
});

// ---------------- Persistence (requires PostgreSQL) ----------------
const dbAvailable = async () => {
  try {
    const { db } = await import("@/db");
    const { sql } = await import("drizzle-orm");
    await db.execute(sql`select 1`);
    return true;
  } catch {
    return false;
  }
};

describe("experiment persistence", async () => {
  const available = await dbAvailable();
  const createdIds: number[] = [];
  let alphaId: number | null = null;

  beforeAll(async () => {
    if (!available) return;
    const { db } = await import("@/db");
    const { sql } = await import("drizzle-orm");
    await db.execute(sql`select 1`);
  });
  afterAll(async () => {
    if (!available) return;
    const { db } = await import("@/db");
    const { experiments, alphas } = await import("@/db/schema");
    const { inArray, eq } = await import("drizzle-orm");
    if (createdIds.length) await db.delete(experiments).where(inArray(experiments.id, createdIds));
    if (alphaId) await db.delete(alphas).where(eq(alphas.id, alphaId));
  });

  it.skipIf(!available)("saves runs append-only with full provenance, lists, compares, and versions alphas", async () => {
    const repo = await import("@/engine/experiments/repository");
    const { executeRun } = await import("@/engine/backtest/run");
    const { ensureSampleDataset, listDatasets, getPanel } = await import("@/engine/data/store");
    await ensureSampleDataset();
    const datasets = await listDatasets();
    const ids = datasets.map((d) => d.id);
    expect(ids).toEqual(expect.arrayContaining(["real_us_equities_2009_2021", "real_us_etfs_2009_2021", "real_fred_macro_2009_2021"]));
    const realMeta = datasets.find((d) => d.id === "real_us_equities_2009_2021")!.metadata as Record<string, unknown>;
    expect(realMeta.provider).toMatch(/Yahoo Finance/);
    expect(realMeta.pointInTimeConstituents).toBe(false);
    expect((realMeta.limitations as string[]).some((x) => /survivorship/i.test(x))).toBe(true);
    const realPanel = await getPanel("real_us_equities_2009_2021");
    expect(realPanel.N).toBe(12);
    expect(realPanel.fields.has("ret1_spy")).toBe(true);
    const macroPanel = await getPanel("real_fred_macro_2009_2021");
    expect(macroPanel.fields.has("cpi_all_urban_consumers")).toBe(true);
    expect(macroPanel.fields.has("ret1")).toBe(false);

    const realRun = await executeRun({
      formula: "reversal = -ts_mean(ret1, 5)\nalpha = cs_rank(reversal)",
      datasetId: "real_us_equities_2009_2021",
      alphaName: "Real-data reversal smoke test",
      config: { benchmark: "ret1_spy", minUniverseSize: 8, longQuantile: 0.25, shortQuantile: 0.25, rebalanceEvery: 5, transactionCostBps: 5 },
    });
    expect(realRun.ok).toBe(true);
    expect(realRun.experimentId).not.toBeNull();
    createdIds.push(realRun.experimentId!);
    expect(realRun.result!.dates.length).toBeGreaterThan(3000);
    expect(realRun.result!.metrics.irIsMeanToVol).toBe(0);
    expect(realRun.result!.metrics.tvr).toBeGreaterThan(0);

    const a1 = (await repo.createAlpha({ name: "test-alpha", formula: "alpha = -ts_mean(ret1, 5)" }))!;
    alphaId = a1.id;
    expect(a1.currentVersion).toBe(1);
    const a2 = (await repo.updateAlpha(a1.id, { formula: "alpha = -ts_mean(ret1, 10)" }))!;
    expect(a2.currentVersion).toBe(2);
    expect(a2.versions).toHaveLength(2);
    const a3 = (await repo.updateAlpha(a1.id, { name: "renamed" }))!; // metadata only → no new version
    expect(a3.currentVersion).toBe(2);

    const r1 = await executeRun({ formula: a2.formula, datasetId: "sample_2009_2021", config: { startDate: "2015-01-01", endDate: "2015-12-31" }, alphaId: a1.id, alphaName: "test-alpha", formulaVersion: 2 });
    expect(r1.ok).toBe(true);
    expect(r1.experimentId).not.toBeNull();
    createdIds.push(r1.experimentId!);
    const r2 = await executeRun({ formula: "alpha = cs_rank(-ret5)", datasetId: "sample_2009_2021", config: { startDate: "2015-01-01", endDate: "2015-12-31", transactionCostBps: 20 }, alphaName: "other" });
    expect(r2.ok).toBe(true);
    createdIds.push(r2.experimentId!);
    expect(r1.experimentId).not.toBe(r2.experimentId); // never overwritten

    const stored = await repo.getExperiment(r1.experimentId!);
    expect(stored!.formula).toBe(a2.formula);
    expect(stored!.formulaVersion).toBe(2);
    expect(stored!.datasetId).toBe("sample_2009_2021");
    expect(stored!.status).toBe("success");
    expect((stored!.config as { transactionCostBps: number }).transactionCostBps).toBe(5);
    expect(stored!.metrics!.ir).toBe(r1.result!.metrics.ir);
    expect(stored!.startDate! >= "2015-01-01").toBe(true);
    expect(stored!.experimentUid).toMatch(/[0-9a-f-]{36}/);

    const list = await repo.listExperiments();
    expect(list.map((e) => e.id)).toEqual(expect.arrayContaining(createdIds));

    const cmp = await repo.compareExperiments([r1.experimentId!, r2.experimentId!]);
    expect(cmp.experiments).toHaveLength(2);
    expect(cmp.correlation[0][0]).toBe(1);
    expect(cmp.correlation[0][1]).toBe(cmp.correlation[1][0]);
    expect(cmp.commonDates).toBeGreaterThan(200);

    // failed executions are also persisted (execution errors), validation errors are not
    const bad = await executeRun({ formula: "alpha = cs_rank(nonexistent_var)", datasetId: "sample_2009_2021", alphaName: "bad" });
    expect(bad.ok).toBe(false);
    expect(bad.error!.phase).toBe("validation");
    expect(bad.experimentId).toBeNull();
    const badDs = await executeRun({ formula: "alpha = cs_rank(ret1)", datasetId: "does_not_exist", alphaName: "bad-ds" });
    expect(badDs.ok).toBe(false);
    if (badDs.experimentId) {
      createdIds.push(badDs.experimentId);
      expect((await repo.getExperiment(badDs.experimentId))!.status).toBe("failed");
    }

    const archived = await repo.setArchived(r2.experimentId!, true);
    expect(archived!.archived).toBe(true);
    expect((await repo.listExperiments()).some((e) => e.id === r2.experimentId)).toBe(false);
    expect((await repo.listExperiments({ includeArchived: true })).some((e) => e.id === r2.experimentId)).toBe(true);
  });
});
