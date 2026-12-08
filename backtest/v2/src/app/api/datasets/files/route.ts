import { handle, ok } from "@/lib/http";
import { listMarketFiles } from "@/engine/data/loaders";

export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => ok({ files: listMarketFiles() }));
}
