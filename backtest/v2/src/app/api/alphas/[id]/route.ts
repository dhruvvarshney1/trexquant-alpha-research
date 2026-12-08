import { fail, handle, ok, readJson } from "@/lib/http";
import { deleteAlpha, getAlpha, updateAlpha } from "@/engine/experiments/repository";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  return handle(async () => {
    const a = await getAlpha(Number((await ctx.params).id));
    return a ? ok({ alpha: a }) : fail("Not found", 404);
  });
}

export async function PUT(req: Request, ctx: Ctx) {
  return handle(async () => {
    const body = await readJson<{ name?: string; formula?: string; description?: string; tags?: string[]; note?: string }>(req);
    const a = await updateAlpha(Number((await ctx.params).id), body);
    return a ? ok({ alpha: a }) : fail("Not found", 404);
  });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  return handle(async () => {
    await deleteAlpha(Number((await ctx.params).id));
    return ok({ ok: true });
  });
}
