import { fail, handle, ok, readJson } from "@/lib/http";
import { listDatasets, registerFileDataset } from "@/engine/data/store";

export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => ok({ datasets: await listDatasets() }));
}

/** POST { id, name, file, dateColumn?, securityColumn? } — register a file in data/market */
export async function POST(req: Request) {
  return handle(async () => {
    const body = await readJson<{ id: string; name: string; file: string; dateColumn?: string; securityColumn?: string }>(req);
    if (!body.file) return fail("file is required");
    try {
      const { row, panel } = await registerFileDataset(body);
      return ok({ dataset: row, stats: panel.stats }, { status: 201 });
    } catch (err) {
      return fail((err as Error).message, 400);
    }
  });
}
