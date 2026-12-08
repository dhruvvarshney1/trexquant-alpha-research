import { NextRequest } from "next/server";
import { handle, ok } from "@/lib/http";
import { loadRegistry, searchRegistry } from "@/engine/data/registry";
import { getPanel } from "@/engine/data/store";

export const dynamic = "force-dynamic";

/** GET /api/registry?q=&category=&datasetId= → descriptors with loaded flag + coverage from dataset */
export async function GET(req: NextRequest) {
  return handle(async () => {
    const q = req.nextUrl.searchParams.get("q") ?? "";
    const category = req.nextUrl.searchParams.get("category") ?? undefined;
    const datasetId = req.nextUrl.searchParams.get("datasetId");
    const reg = loadRegistry();
    const items = searchRegistry(q, category);
    let loaded = new Map<string, { coverage: number; min: number | null; max: number | null }>();
    let unregisteredLoaded: string[] = [];
    if (datasetId) {
      const panel = await getPanel(datasetId);
      loaded = new Map(panel.stats.fields.map((f) => [f.name, { coverage: f.coverage, min: f.min, max: f.max }]));
      unregisteredLoaded = Array.from(panel.fields.keys()).filter((f) => !reg.byName.has(f));
    }
    return ok({
      total: reg.descriptors.length,
      duplicates: reg.duplicates,
      categories: Array.from(new Set(reg.descriptors.map((d) => d.category))).sort(),
      unregisteredLoaded,
      items: items.map((d) => ({ ...d, loaded: loaded.has(d.name), loadedStats: loaded.get(d.name) ?? null })),
    });
  });
}
