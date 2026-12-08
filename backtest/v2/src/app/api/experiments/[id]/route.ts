import { fail, handle, ok, readJson } from "@/lib/http";
import { getExperiment, setArchived } from "@/engine/experiments/repository";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  return handle(async () => {
    const e = await getExperiment(Number((await ctx.params).id));
    return e ? ok({ experiment: e }) : fail("Not found", 404);
  });
}

/** PATCH { archived: boolean } — experiments are append-only; archiving only hides them. */
export async function PATCH(req: Request, ctx: Ctx) {
  return handle(async () => {
    const body = await readJson<{ archived: boolean }>(req);
    const e = await setArchived(Number((await ctx.params).id), !!body.archived);
    return e ? ok({ experiment: e }) : fail("Not found", 404);
  });
}
