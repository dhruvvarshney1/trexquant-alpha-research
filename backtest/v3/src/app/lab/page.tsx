import type { Metadata } from "next";
import { LabClient } from "@/components/LabClient";
import { DEFAULT_CONFIG } from "@/lib/config-meta";
import type { BacktestConfig } from "@/lib/engine/backtest";

export const metadata: Metadata = { title: "Alpha Lab — Vector Lab" };
export const dynamic = "force-dynamic";

export default async function LabPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const expr = typeof sp.expr === "string" ? sp.expr : "";
  const alphaId = typeof sp.alpha === "string" ? sp.alpha : null;
  const name = typeof sp.name === "string" ? sp.name : "";
  const config: Partial<BacktestConfig> = { ...DEFAULT_CONFIG };
  if (typeof sp.stocks === "string" && Number(sp.stocks)) config.stocks = Number(sp.stocks);
  if (typeof sp.days === "string" && Number(sp.days)) config.days = Number(sp.days);
  if (typeof sp.neutralization === "string") config.neutralization = sp.neutralization as BacktestConfig["neutralization"];
  if (typeof sp.quantiles === "string" && Number(sp.quantiles)) config.quantiles = Number(sp.quantiles);
  return <LabClient initialExpression={expr} initialConfig={config} alphaId={alphaId} initialName={name} />;
}
