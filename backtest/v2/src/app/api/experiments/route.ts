import { NextRequest } from "next/server";
import { handle, ok } from "@/lib/http";
import { listExperiments } from "@/engine/experiments/repository";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return handle(async () => {
    const includeArchived = req.nextUrl.searchParams.get("archived") === "1";
    const alphaId = req.nextUrl.searchParams.get("alphaId");
    return ok({ experiments: await listExperiments({ includeArchived, alphaId: alphaId ? Number(alphaId) : undefined }) });
  });
}
