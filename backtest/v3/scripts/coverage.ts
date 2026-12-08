import { CATALOG } from "../src/lib/catalog";
import { getPanel, getVariable, DEFAULT_SEED } from "../src/lib/engine/panel";
import "../src/lib/engine/evaluator";
import { provenanceOf } from "../src/lib/engine/provenance";

const ctx = getPanel({ seed: DEFAULT_SEED, stocks: 600, days: 1250 });
const T = ctx.cfg.days;
const N = ctx.cfg.stocks;
const q = (a: number[], p: number) => a[Math.min(a.length - 1, Math.max(0, Math.floor(p * (a.length - 1))))];
const rows: string[] = [];
const byStatus: Record<string, { n: number; cov: number }> = {};
const seen = new Set<string>();
for (const e of CATALOG) {
  if (seen.has(e.name)) continue;
  seen.add(e.name);
  const pv = provenanceOf(e.name);
  const m = getVariable(ctx, e.name);
  const rowsN = m.n === 1 ? 1 : N;
  let fin = 0;
  let lastFin = 0;
  const vals: number[] = [];
  for (let i = 0; i < m.t; i++)
    for (let j = 0; j < m.n; j++) {
      const v = m.data[i * m.n + j];
      if (Number.isFinite(v)) {
        fin++;
        if (i >= T - 250 && (i * 7 + j) % 11 === 0) vals.push(v);
        if (i === m.t - 1) lastFin++;
      }
    }
  vals.sort((a, b) => a - b);
  const cov = fin / (m.t * m.n);
  byStatus[pv.status] ??= { n: 0, cov: 0 };
  byStatus[pv.status].n++;
  byStatus[pv.status].cov += cov;
  rows.push(
    `${pv.status.padEnd(11)} ${e.name.slice(0, 48).padEnd(49)} cov=${(cov * 100).toFixed(0).padStart(3)}% last=${((lastFin / rowsN) * 100).toFixed(0).padStart(3)}%  real[p1..p99]=${vals.length ? `${q(vals, 0.01).toPrecision(3)} .. ${q(vals, 0.99).toPrecision(3)}` : "—"}   sheet[min..max]=${e.min} .. ${e.max}`,
  );
}
const filter = process.argv[2];
console.log(rows.filter((r) => !filter || r.startsWith(filter) || r.includes(filter)).join("\n"));
console.log("\nsummary:", Object.entries(byStatus).map(([k, v]) => `${k}: ${v.n} (avg cov ${((v.cov / v.n) * 100).toFixed(0)}%)`).join("  ·  "));
console.log("rss MB", Math.round(process.memoryUsage().rss / 1e6));
