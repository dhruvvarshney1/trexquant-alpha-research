import { NextResponse } from "next/server";
import { realInfo } from "@/lib/engine/realdata";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(realInfo());
}
