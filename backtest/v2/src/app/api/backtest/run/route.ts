import { fail, handle, ok, readJson } from "@/lib/http";
import { executeRun, RunRequest } from "@/engine/backtest/run";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(req: Request) {
  return handle(async () => {
    const body = await readJson<RunRequest>(req);
    if (!body.formula?.trim()) return fail("formula is required");
    if (!body.datasetId) return fail("datasetId is required");
    const res = await executeRun(body);
    return ok(res, { status: res.ok ? 200 : 422 });
  });
}
