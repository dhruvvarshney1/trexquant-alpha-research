/**
 * Writes the deterministic synthetic sample universe (2009–2021) to
 * data/market/sample_2009_2021.csv in long format so you can inspect the
 * expected input layout or use it as a template for your own data.
 *
 *   npx tsx scripts/export-sample-data.ts [numSecurities]
 */
import fs from "node:fs";
import path from "node:path";
import { generateSamplePanel } from "../src/engine/data/sample";

const n = Number(process.argv[2] ?? 60);
const panel = generateSamplePanel({ numSecurities: n });
const fields = Array.from(panel.fields.keys());
const out = path.join(process.cwd(), "data", "market", "sample_2009_2021.csv");
const ws = fs.createWriteStream(out);
ws.write(["date", "security", ...fields].join(",") + "\n");
for (let t = 0; t < panel.T; t++) {
  for (let i = 0; i < panel.N; i++) {
    const k = t * panel.N + i;
    const row = [panel.dates[t], panel.securities[i]];
    let any = false;
    for (const f of fields) {
      const v = panel.fields.get(f)![k];
      if (v === v) any = true;
      row.push(v === v ? String(v) : "");
    }
    if (any) ws.write(row.join(",") + "\n");
  }
}
ws.end(() => console.log(`wrote ${out} (${panel.T} dates × ${panel.N} securities, ${fields.length} fields)`));
