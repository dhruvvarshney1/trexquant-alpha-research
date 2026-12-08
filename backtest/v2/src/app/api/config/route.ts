import { ok } from "@/lib/http";
import { DEFAULT_CONFIG } from "@/engine/backtest/config";

export async function GET() {
  return ok({ defaults: DEFAULT_CONFIG });
}
