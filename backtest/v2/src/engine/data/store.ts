import { db } from "@/db";
import { datasets } from "@/db/schema";
import fs from "node:fs";
import path from "node:path";
import { eq } from "drizzle-orm";
import { Panel } from "./panel";
import { generateSamplePanel, SAMPLE_DATASET_ID } from "./sample";
import { loadMarketFile, LoadOptions } from "./loaders";

/**
 * Dataset store: keeps loaded Panels in process memory (keyed by dataset id)
 * and persists dataset metadata in PostgreSQL so registrations survive
 * restarts. Panels are re-materialized lazily from their source.
 */
const g = globalThis as typeof globalThis & { __trexsimPanels?: Map<string, Promise<Panel>> };
const panels = (g.__trexsimPanels ??= new Map<string, Promise<Panel>>());

export async function ensureSampleDataset() {
  const existing = await db.select().from(datasets).where(eq(datasets.id, SAMPLE_DATASET_ID));
  if (existing.length) return existing[0];
  const panel = await getPanel(SAMPLE_DATASET_ID);
  const [row] = await db
    .insert(datasets)
    .values({
      id: SAMPLE_DATASET_ID,
      name: "Synthetic sample universe (2009–2021)",
      source: "generated:seed=20090102,n=60",
      format: "sample",
      startDate: panel.dates[0],
      endDate: panel.dates[panel.T - 1],
      numSecurities: panel.N,
      numDates: panel.T,
      fields: Array.from(panel.fields.keys()),
    })
    .onConflictDoNothing()
    .returning();
  return row;
}

export async function getPanel(datasetId: string): Promise<Panel> {
  let p = panels.get(datasetId);
  if (!p) {
    p = materialize(datasetId);
    panels.set(datasetId, p);
    p.catch(() => panels.delete(datasetId));
  }
  return p;
}

async function materialize(datasetId: string): Promise<Panel> {
  if (datasetId === SAMPLE_DATASET_ID) return generateSamplePanel();
  const [row] = await db.select().from(datasets).where(eq(datasets.id, datasetId));
  if (!row) throw new Error(`Unknown dataset '${datasetId}'`);
  if (row.format === "sample") return generateSamplePanel();
  const opts = parseSourceOptions(row.source);
  return loadMarketFile(datasetId, opts.file, opts);
}

function parseSourceOptions(source: string): LoadOptions & { file: string } {
  // source format: "file:<name>;date=<col>;security=<col>"
  const parts = source.split(";");
  const out: LoadOptions & { file: string } = { file: parts[0].replace(/^file:/, "") };
  for (const p of parts.slice(1)) {
    const [k, v] = p.split("=");
    if (k === "date") out.dateColumn = v;
    if (k === "security") out.securityColumn = v;
  }
  return out;
}

export async function registerFileDataset(input: {
  id: string;
  name: string;
  file: string;
  dateColumn?: string;
  securityColumn?: string;
  metadata?: Record<string, unknown>;
}) {
  const id = input.id.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, "_");
  if (!id) throw new Error("Dataset id is required");
  const [existing] = await db.select().from(datasets).where(eq(datasets.id, id));
  if (existing) throw new Error(`Dataset '${id}' already exists`);
  const source = ["file:" + input.file, input.dateColumn ? `date=${input.dateColumn}` : "", input.securityColumn ? `security=${input.securityColumn}` : ""]
    .filter(Boolean)
    .join(";");
  const panel = await loadMarketFile(id, input.file, { dateColumn: input.dateColumn, securityColumn: input.securityColumn });
  panels.set(id, Promise.resolve(panel));
  const [row] = await db
    .insert(datasets)
    .values({
      id,
      name: input.name || id,
      source,
      format: input.file.toLowerCase().endsWith(".parquet") ? "parquet" : "csv",
      startDate: panel.dates[0],
      endDate: panel.dates[panel.T - 1],
      numSecurities: panel.N,
      numDates: panel.T,
      fields: Array.from(panel.fields.keys()),
      metadata: input.metadata ?? {},
    })
    .returning();
  return { row, panel };
}

let bundledInit: Promise<void> | null = null;

/** Register pre-downloaded local datasets from the manifest once per process. */
async function ensureBundledDatasets() {
  if (bundledInit) return bundledInit;
  bundledInit = (async () => {
    const manifestPath = path.join(process.cwd(), "data", "market", "public-data-manifest.json");
    if (!fs.existsSync(manifestPath)) return;
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as { datasets?: Record<string, unknown>[] };
    for (const item of manifest.datasets ?? []) {
      const id = String(item.id ?? "");
      const file = String(item.file ?? "");
      if (!id || !file || !fs.existsSync(path.join(process.cwd(), "data", "market", file))) continue;
      const [existing] = await db.select({ id: datasets.id }).from(datasets).where(eq(datasets.id, id));
      if (existing) continue; // never rewrite dataset provenance silently
      await registerFileDataset({
        id,
        name: String(item.name ?? id),
        file,
        metadata: item,
      });
    }
  })().catch((err) => {
    bundledInit = null; // allow retry after transient DB / file issue
    throw err;
  });
  return bundledInit;
}

export async function listDatasets() {
  await ensureSampleDataset();
  await ensureBundledDatasets();
  return db.select().from(datasets).orderBy(datasets.createdAt);
}

export async function deleteDataset(id: string) {
  if (id === SAMPLE_DATASET_ID) throw new Error("The sample dataset cannot be deleted");
  const manifestPath = path.join(process.cwd(), "data", "market", "public-data-manifest.json");
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as { datasets?: { id?: string }[] };
    if (manifest.datasets?.some((d) => d.id === id)) throw new Error("This bundled dataset is re-registered from the local manifest; remove it from the manifest/file to disable it permanently.");
  }
  panels.delete(id);
  await db.delete(datasets).where(eq(datasets.id, id));
}
