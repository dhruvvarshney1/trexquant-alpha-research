import { NextResponse } from "next/server";
import { listVariables } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const variables = await listVariables({
      q: url.searchParams.get("q") ?? undefined,
      dataset: url.searchParams.get("dataset") ?? undefined,
      category: url.searchParams.get("category") ?? undefined,
    });
    return NextResponse.json({ variables });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "failed" }, { status: 500 });
  }
}
