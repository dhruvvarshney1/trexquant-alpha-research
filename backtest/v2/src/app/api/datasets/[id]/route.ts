import { fail, handle, ok } from "@/lib/http";
import { deleteDataset, getPanel } from "@/engine/data/store";
import { loadRegistry } from "@/engine/data/registry";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const { id } = await ctx.params;
    try {
      const panel = await getPanel(id);
      const reg = loadRegistry();
      return ok({
        id: panel.id,
        startDate: panel.dates[0],
        endDate: panel.dates[panel.T - 1],
        numDates: panel.T,
        numSecurities: panel.N,
        securities: panel.securities.slice(0, 200),
        stats: { ...panel.stats, fields: panel.stats.fields.map((f) => ({ ...f, registered: reg.byName.has(f.name) })) },
      });
    } catch (err) {
      return fail((err as Error).message, 404);
    }
  });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const { id } = await ctx.params;
    try {
      await deleteDataset(id);
      return ok({ ok: true });
    } catch (err) {
      return fail((err as Error).message, 400);
    }
  });
}
