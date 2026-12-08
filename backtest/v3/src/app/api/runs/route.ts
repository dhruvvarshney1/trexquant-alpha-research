import { NextResponse } from "next/server";
import { listRuns } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const alphaId = url.searchParams.get("alphaId") ?? undefined;
  const limit = Number(url.searchParams.get("limit") ?? 60);
  const runs = await listRuns({ alphaId, limit: Number.isFinite(limit) ? limit : 60 });
  return NextResponse.json({ runs });
}
