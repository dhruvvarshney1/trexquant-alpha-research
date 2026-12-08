import { NextRequest } from "next/server";
import { fail, handle, ok } from "@/lib/http";
import { compareExperiments } from "@/engine/experiments/repository";

export const dynamic = "force-dynamic";

/** GET /api/experiments/compare?ids=1,2,3 */
export async function GET(req: NextRequest) {
  return handle(async () => {
    const ids = (req.nextUrl.searchParams.get("ids") ?? "")
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n > 0);
    if (!ids.length) return fail("ids query parameter is required");
    return ok(await compareExperiments(ids));
  });
}
