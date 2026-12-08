import { runBacktest } from "../src/lib/engine/backtest";
import { TREX_ALPHAS, BASELINE_ALPHAS } from "../src/lib/alpha-library";

const only = process.argv.slice(2);
const cfg = { stocks: 600, days: 1250 };
const fmt = (x: number, d = 3) => (Number.isFinite(x) ? x.toFixed(d) : "—").padStart(8);
console.log("id        |   IR(ours)   IR(ref) |  Ret(o)  Ret(r) | TVR(o)  TVR(r) | IR/√TVR(o) (r) | DD(o) DD(r) | stocks(o)  stocks(r) | ms");
for (const a of [...BASELINE_ALPHAS.map((b) => ({ id: b.id, expression: b.expression, reference: null as null | (typeof TREX_ALPHAS)[number]["reference"] })), ...TREX_ALPHAS]) {
  if (only.length && !only.includes(a.id)) continue;
  const t0 = Date.now();
  const r = runBacktest(a.expression, cfg);
  const m = r.metrics;
  const ref = a.reference;
  console.log(
    `${a.id.padEnd(9)} ${r.ok ? "OK " : "ERR"} ${fmt(m.ir)} ${ref ? fmt(ref.ir) : "       ·"} | ${fmt(m.ret)} ${ref ? fmt(ref.ret) : "       ·"} | ${fmt(m.tvr)} ${ref ? fmt(ref.tvr) : "       ·"} | ${fmt(m.irPerSqrtTvr)} ${ref ? fmt(ref.irPerSqrtTvr) : "       ·"} | ${fmt(Math.abs(m.maxDrawdown), 1)} ${ref ? fmt(ref.dd, 1) : "       ·"} | ${m.longCount}x${m.shortCount} ${ref?.stocks ?? ""} | ${Date.now() - t0}ms${r.ok ? "" : "  <<" + r.error?.message + ">>"}`,
  );
}
