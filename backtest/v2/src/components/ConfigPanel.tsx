"use client";
import type { BacktestConfig } from "@/api/client";
import { Field, inputCls } from "./ui";

interface Props {
  config: BacktestConfig;
  onChange: (c: BacktestConfig) => void;
  datasetFields: string[];
  datasetRange?: { start: string; end: string } | null;
}

export default function ConfigPanel({ config, onChange, datasetFields, datasetRange }: Props) {
  const set = <K extends keyof BacktestConfig>(k: K, v: BacktestConfig[K]) => onChange({ ...config, [k]: v });
  const num = (k: keyof BacktestConfig) => (e: React.ChangeEvent<HTMLInputElement>) => set(k, (e.target.value === "" ? null : Number(e.target.value)) as never);
  const groupFields = ["sector", "industry", "subindustry"].filter((f) => datasetFields.includes(f));
  const benchCandidates = datasetFields.filter((f) => /^ret1_|^ret_|bench/i.test(f));

  return (
    <div className="space-y-3 text-sm">
      <div className="grid grid-cols-2 gap-2">
        <Field label="Start date" hint={datasetRange ? `data from ${datasetRange.start}` : undefined}>
          <input type="date" className={inputCls} value={config.startDate ?? ""} onChange={(e) => set("startDate", e.target.value || null)} />
        </Field>
        <Field label="End date" hint={datasetRange ? `data to ${datasetRange.end}` : undefined}>
          <input type="date" className={inputCls} value={config.endDate ?? ""} onChange={(e) => set("endDate", e.target.value || null)} />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Portfolio">
          <select className={inputCls} value={config.portfolioType} onChange={(e) => set("portfolioType", e.target.value as BacktestConfig["portfolioType"])}>
            <option value="long_short">Long-short (dollar neutral)</option>
            <option value="long_only">Long-only</option>
          </select>
        </Field>
        <Field label="Weighting">
          <select className={inputCls} value={config.weighting} onChange={(e) => set("weighting", e.target.value as BacktestConfig["weighting"])}>
            <option value="equal">Equal-weight quantiles</option>
            <option value="rank">Rank-linear</option>
            <option value="signal">Signal values as weights</option>
          </select>
        </Field>
      </div>
      {config.weighting === "equal" && (
        <div className="grid grid-cols-2 gap-2">
          <Field label="Long quantile" hint="top fraction of ranked universe">
            <input type="number" step="0.05" min="0.01" max="1" className={inputCls} value={config.longQuantile} onChange={num("longQuantile")} />
          </Field>
          <Field label="Short quantile" hint="bottom fraction">
            <input type="number" step="0.05" min="0" max="1" className={inputCls} value={config.shortQuantile} disabled={config.portfolioType === "long_only"} onChange={num("shortQuantile")} />
          </Field>
        </div>
      )}
      <div className="grid grid-cols-3 gap-2">
        <Field label="Rebalance every (days)">
          <input type="number" min="1" className={inputCls} value={config.rebalanceEvery} onChange={num("rebalanceEvery")} />
        </Field>
        <Field label="Signal lag (days)" hint="1 = earn t+1 return">
          <input type="number" min="1" className={inputCls} value={config.signalLag} onChange={num("signalLag")} />
        </Field>
        <Field label="Min universe">
          <input type="number" min="1" className={inputCls} value={config.minUniverseSize} onChange={num("minUniverseSize")} />
        </Field>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Field label="Neutrality">
          <select className={inputCls} value={config.neutralizeBy} onChange={(e) => set("neutralizeBy", e.target.value as BacktestConfig["neutralizeBy"])}>
            <option value="none">None</option>
            {groupFields.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Max |weight|" hint="fraction of gross; blank = none">
          <input type="number" step="0.01" min="0.001" max="1" className={inputCls} value={config.maxPositionWeight ?? ""} onChange={num("maxPositionWeight")} />
        </Field>
        <Field label="Gross leverage">
          <input type="number" step="0.1" min="0.1" className={inputCls} value={config.grossLeverage} onChange={num("grossLeverage")} />
        </Field>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Field label="Cost (bps)">
          <input type="number" step="0.5" min="0" className={inputCls} value={config.transactionCostBps} onChange={num("transactionCostBps")} />
        </Field>
        <Field label="Slippage (bps)">
          <input type="number" step="0.5" min="0" className={inputCls} value={config.slippageBps} onChange={num("slippageBps")} />
        </Field>
        <Field label="Benchmark">
          <select className={inputCls} value={config.benchmark} onChange={(e) => set("benchmark", e.target.value)}>
            <option value="none">None (IR = mean/vol)</option>
            {benchCandidates.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Field label="Turnover convention">
          <select className={inputCls} value={config.turnoverConvention} onChange={(e) => set("turnoverConvention", e.target.value as BacktestConfig["turnoverConvention"])}>
            <option value="one_sided">One-sided Σ|Δw|/2</option>
            <option value="two_sided">Two-sided Σ|Δw|</option>
          </select>
        </Field>
        <Field label="TVR basis (IR/√TVR)">
          <select className={inputCls} value={config.tvrBasis} onChange={(e) => set("tvrBasis", e.target.value as BacktestConfig["tvrBasis"])}>
            <option value="daily_mean">Daily mean</option>
            <option value="annualized">Annualised</option>
          </select>
        </Field>
        <Field label="Compounding">
          <select className={inputCls} value={config.compounding} onChange={(e) => set("compounding", e.target.value as BacktestConfig["compounding"])}>
            <option value="compound">Compound</option>
            <option value="additive">Additive</option>
          </select>
        </Field>
      </div>
      <div className="grid grid-cols-4 gap-2">
        <Field label="Ann. factor">
          <input type="number" min="1" className={inputCls} value={config.annualizationFactor} onChange={num("annualizationFactor")} />
        </Field>
        <Field label="Risk-free (annual)">
          <input type="number" step="0.005" className={inputCls} value={config.riskFreeRate} onChange={num("riskFreeRate")} />
        </Field>
        <Field label="Rolling window">
          <input type="number" min="5" className={inputCls} value={config.rollingWindow} onChange={num("rollingWindow")} />
        </Field>
        <Field label="Quantiles">
          <input type="number" min="2" max="20" className={inputCls} value={config.numQuantiles} onChange={num("numQuantiles")} />
        </Field>
      </div>
    </div>
  );
}
