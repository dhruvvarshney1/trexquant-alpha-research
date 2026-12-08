import fs from "node:fs";
import path from "node:path";
import { fail, handle, ok } from "@/lib/http";
import { MARKET_DIR } from "@/engine/data/loaders";

export const dynamic = "force-dynamic";

/** POST multipart/form-data { file } → saved into data/market */
export async function POST(req: Request) {
  return handle(async () => {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return fail("file is required");
    const name = path.basename(file.name).replace(/[^A-Za-z0-9._-]/g, "_");
    if (!/\.(csv|parquet)$/i.test(name)) return fail("Only .csv and .parquet files are supported");
    fs.mkdirSync(MARKET_DIR, { recursive: true });
    const buf = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(path.join(MARKET_DIR, name), buf);
    return ok({ file: name, sizeBytes: buf.length }, { status: 201 });
  });
}
