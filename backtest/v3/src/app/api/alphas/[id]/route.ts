import { NextResponse } from "next/server";
import { deleteAlpha, getAlpha, listRuns, updateAlpha, type AlphaInput } from "@/lib/store";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const alpha = await getAlpha(id);
  if (!alpha) return NextResponse.json({ error: "alpha not found" }, { status: 404 });
  const runs = await listRuns({ alphaId: id, limit: 25 });
  return NextResponse.json({ alpha, runs });
}

export async function PATCH(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const body = (await req.json()) as AlphaInput;
  const alpha = await updateAlpha(id, body);
  if (!alpha) return NextResponse.json({ error: "alpha not found" }, { status: 404 });
  return NextResponse.json({ alpha });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  await deleteAlpha(id);
  return NextResponse.json({ ok: true });
}
