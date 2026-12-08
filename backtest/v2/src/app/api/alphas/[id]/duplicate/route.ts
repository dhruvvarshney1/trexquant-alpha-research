import { fail, handle, ok } from "@/lib/http";
import { duplicateAlpha } from "@/engine/experiments/repository";

export const dynamic = "force-dynamic";

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const a = await duplicateAlpha(Number((await ctx.params).id));
    return a ? ok({ alpha: a }, { status: 201 }) : fail("Not found", 404);
  });
}
