import fs from "node:fs";
import path from "node:path";
import { parseCsv } from "./csv";

/**
 * Variable registry built from data/descriptors/data_description.csv.
 * The registry is the source of truth for *known* descriptors. Whether a
 * descriptor is actually present in the loaded dataset is a separate flag
 * (`loaded`) computed against a Panel at query time.
 */
export interface VariableDescriptor {
  name: string;
  dataset: string;
  description: string;
  dimension: "1D" | "2D" | string;
  type: "single" | "int" | string;
  category: string;
  adjustment: string | null;
  coverageFlag: boolean;
  meta: {
    count: number | null;
    ratio: number | null;
    fillValue: number | null;
    min: number | null;
    max: number | null;
    label: string | null;
  };
  duplicateOf?: boolean;
}

const DESCRIPTOR_PATH = path.join(process.cwd(), "data", "descriptors", "data_description.csv");

let cache: { descriptors: VariableDescriptor[]; byName: Map<string, VariableDescriptor>; duplicates: string[] } | null = null;

function num(s: string | undefined): number | null {
  if (s === undefined) return null;
  const t = s.trim();
  if (!t || t === "—" || t === "-") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

export function parseDescriptorCsv(text: string): { descriptors: VariableDescriptor[]; duplicates: string[] } {
  const recs = parseCsv(text);
  const descriptors: VariableDescriptor[] = [];
  const seen = new Set<string>();
  const duplicates: string[] = [];
  for (const r of recs) {
    const name = (r["Variable"] ?? "").trim();
    if (!name) continue;
    const metaParts = (r["Additional metadata"] ?? "").split(/<br\s*\/?>/i).map((p) => p.trim());
    const d: VariableDescriptor = {
      name,
      dataset: (r["Dataset"] ?? "").trim(),
      description: (r["Description"] ?? "").trim(),
      dimension: (r["Dimension"] ?? "").trim(),
      type: (r["Type"] ?? "").trim(),
      category: (r["Category"] ?? "").trim(),
      adjustment: (() => {
        const a = (r["Adjustment"] ?? "").trim();
        return a && a !== "—" ? a : null;
      })(),
      coverageFlag: (r["Coverage"] ?? "").trim().toLowerCase() === "yes",
      meta: {
        count: num(metaParts[0]),
        ratio: num(metaParts[1]),
        fillValue: num(metaParts[2]),
        min: num(metaParts[3]),
        max: num(metaParts[4]),
        label: metaParts[5] ?? null,
      },
    };
    if (seen.has(name)) {
      duplicates.push(name);
      d.duplicateOf = true;
      continue; // keep first definition; duplicates are reported
    }
    seen.add(name);
    descriptors.push(d);
  }
  return { descriptors, duplicates };
}

export function loadRegistry() {
  if (cache) return cache;
  const text = fs.readFileSync(DESCRIPTOR_PATH, "utf8");
  const { descriptors, duplicates } = parseDescriptorCsv(text);
  cache = { descriptors, byName: new Map(descriptors.map((d) => [d.name, d])), duplicates };
  return cache;
}

export function getDescriptor(name: string): VariableDescriptor | undefined {
  return loadRegistry().byName.get(name);
}

export function searchRegistry(query: string, category?: string): VariableDescriptor[] {
  const q = query.trim().toLowerCase();
  return loadRegistry().descriptors.filter((d) => {
    if (category && d.category !== category) return false;
    if (!q) return true;
    return (
      d.name.includes(q) ||
      d.description.toLowerCase().includes(q) ||
      d.dataset.toLowerCase().includes(q) ||
      (d.meta.label ?? "").toLowerCase().includes(q)
    );
  });
}

/** Classification (group) variables are integer typed. */
export function isGroupVariable(name: string): boolean {
  const d = getDescriptor(name);
  return !!d && d.type === "int";
}
