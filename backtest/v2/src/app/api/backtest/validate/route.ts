import { handle, ok, readJson } from "@/lib/http";
import { validateOnly } from "@/engine/backtest/run";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  return handle(async () => {
    const body = await readJson<{ formula: string; datasetId: string }>(req);
    return ok(await validateOnly(body.formula ?? "", body.datasetId));
  });
}
