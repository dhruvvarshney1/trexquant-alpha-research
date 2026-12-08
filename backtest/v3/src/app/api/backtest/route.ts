import { NextResponse } from "next/server";
import { runBacktest, type BacktestConfig } from "@/lib/engine/backtest";
import { getAlpha, persistRun, updateAlpha } from "@/lib/store";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Body = {
  expression?: string;
  config?: Partial<BacktestConfig>;
  save?: boolean;
  alphaId?: string | null;
  name?: string;
  notes?: string;
  hypothesis?: string;
  tags?: string;
};

export async function POST(req: Request) {
  let body: Body = {};
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }
  const expression = (body.expression ?? "").trim();
  if (!expression) return NextResponse.json({ error: "expression is required" }, { status: 400 });

  const result = runBacktest(expression, body.config ?? {});

  let runId: string | null = null;
  let alphaId = body.alphaId ?? null;
  if (body.save) {
    try {
      if (alphaId) {
        await updateAlpha(alphaId, {
          expression,
          config: result.config,
          ...(body.name !== undefined ? { name: body.name } : {}),
          ...(body.notes !== undefined ? { notes: body.notes } : {}),
          ...(body.hypothesis !== undefined ? { hypothesis: body.hypothesis } : {}),
          ...(body.tags !== undefined ? { tags: body.tags } : {}),
        });
      }
      const alpha = alphaId ? await getAlpha(alphaId) : null;
      const run = await persistRun({
        alphaId,
        name: body.name?.trim() || alpha?.name || "ad-hoc run",
        result,
      });
      runId = run.id;
    } catch (err) {
      return NextResponse.json(
        { ok: true, result, runId: null, warning: `backtest ran but could not be saved: ${err instanceof Error ? err.message : err}` },
        { status: 200 },
      );
    }
  }
  return NextResponse.json({ ok: true, result, runId, alphaId });
}
