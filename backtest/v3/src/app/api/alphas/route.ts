import { NextResponse } from "next/server";
import { createAlpha, listAlphas, type AlphaInput } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json({ alphas: await listAlphas() });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "failed" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as AlphaInput;
    const alpha = await createAlpha(body);
    return NextResponse.json({ alpha }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "failed" }, { status: 500 });
  }
}
