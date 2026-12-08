import fs from "node:fs";
import path from "node:path";
import { parseCsv } from "./csv";
import {
  buildPanel,
  DATE_COLUMN_ALIASES,
  SECURITY_COLUMN_ALIASES,
  LongRow,
  Panel,
  normalizeDate,
  ensureReturns,
} from "./panel";

export const MARKET_DIR = path.join(process.cwd(), "data", "market");

export interface LoadOptions {
  dateColumn?: string;
  securityColumn?: string;
  /** Columns known to be identical across securities on a date (benchmarks, macro). */
  broadcastColumns?: string[];
}

function detectColumn(columns: string[], aliases: string[], explicit?: string): string {
  if (explicit) {
    if (!columns.includes(explicit)) throw new Error(`Column '${explicit}' not found. Available: ${columns.join(", ")}`);
    return explicit;
  }
  const lower = columns.map((c) => c.toLowerCase());
  for (const a of aliases) {
    const idx = lower.indexOf(a);
    if (idx >= 0) return columns[idx];
  }
  throw new Error(`Could not detect column among [${columns.join(", ")}]. Expected one of: ${aliases.join(", ")}`);
}

export function recordsToPanel(id: string, records: Record<string, unknown>[], opts: LoadOptions = {}): Panel {
  if (!records.length) throw new Error("Dataset is empty");
  const columns = Object.keys(records[0]);
  const dateCol = detectColumn(columns, DATE_COLUMN_ALIASES, opts.dateColumn);
  const secCol = detectColumn(columns, SECURITY_COLUMN_ALIASES, opts.securityColumn);
  const fieldNames = columns.filter((c) => c !== dateCol && c !== secCol);
  const rows: LongRow[] = [];
  for (const r of records) {
    const date = normalizeDate(String(r[dateCol] ?? ""));
    const security = String(r[secCol] ?? "").trim();
    const values: Record<string, number> = {};
    for (const f of fieldNames) values[f] = r[f] as number;
    rows.push({ date: date ?? "", security, values });
  }
  const panel = buildPanel(id, rows, fieldNames, { broadcastFields: opts.broadcastColumns });
  ensureReturns(panel);
  autoDetectBroadcast(panel);
  return panel;
}

/** Mark fields constant across securities on every date as broadcast (benchmark/macro). */
function autoDetectBroadcast(panel: Panel) {
  for (const [name, arr] of panel.fields) {
    if (panel.broadcastFields.has(name)) continue;
    let constant = true;
    outer: for (let t = 0; t < panel.T; t++) {
      let ref = NaN;
      for (let i = 0; i < panel.N; i++) {
        const v = arr[t * panel.N + i];
        if (v !== v) continue;
        if (ref !== ref) ref = v;
        else if (v !== ref) {
          constant = false;
          break outer;
        }
      }
    }
    if (constant && panel.N > 1 && panel.T > 1) panel.broadcastFields.add(name);
  }
}

export async function loadCsvFile(id: string, filePath: string, opts: LoadOptions = {}): Promise<Panel> {
  const text = fs.readFileSync(filePath, "utf8");
  return recordsToPanel(id, parseCsv(text), opts);
}

export async function loadParquetFile(id: string, filePath: string, opts: LoadOptions = {}): Promise<Panel> {
  const { parquetReadObjects } = await import("hyparquet");
  const buf = fs.readFileSync(filePath);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
  const rows = (await parquetReadObjects({ file: ab })) as Record<string, unknown>[];
  const normalized = rows.map((r) => {
    const o: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(r)) o[k] = v instanceof Date ? v.toISOString().slice(0, 10) : v;
    return o;
  });
  return recordsToPanel(id, normalized, opts);
}

export async function loadMarketFile(id: string, fileName: string, opts: LoadOptions = {}): Promise<Panel> {
  const safe = path.basename(fileName);
  const full = path.join(MARKET_DIR, safe);
  if (!fs.existsSync(full)) throw new Error(`File not found: data/market/${safe}`);
  if (safe.toLowerCase().endsWith(".parquet")) return loadParquetFile(id, full, opts);
  if (safe.toLowerCase().endsWith(".csv")) return loadCsvFile(id, full, opts);
  throw new Error("Unsupported file type (use .csv or .parquet)");
}

export function listMarketFiles(): { name: string; sizeBytes: number; format: string }[] {
  if (!fs.existsSync(MARKET_DIR)) return [];
  return fs
    .readdirSync(MARKET_DIR)
    .filter((f) => /\.(csv|parquet)$/i.test(f))
    .map((f) => ({ name: f, sizeBytes: fs.statSync(path.join(MARKET_DIR, f)).size, format: f.split(".").pop()!.toLowerCase() }));
}
