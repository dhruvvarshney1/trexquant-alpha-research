import { fail, handle, ok, readJson } from "@/lib/http";
import { createAlpha, listAlphas } from "@/engine/experiments/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => ok({ alphas: await listAlphas() }));
}

export async function POST(req: Request) {
  return handle(async () => {
    const body = await readJson<{ name: string; formula: string; description?: string; tags?: string[] }>(req);
    if (!body.formula?.trim()) return fail("formula is required");
    return ok({ alpha: await createAlpha(body) }, { status: 201 });
  });
}
