/**
 * Backtest configuration. Every field is persisted with the experiment so a
 * run is reproducible from (formula, dataset, config).
 *
 * TIMING CONVENTION (default signalLag = 1):
 *   - signal s_t is computed from data available at the close of date t
 *   - positions w_t are formed from s_t (held from the close of t)
 *   - w_t earns ret1_{t+1} = close_{t+1}/close_t - 1, i.e. the first return
 *     that was NOT known when s_t was computed
 *   - transaction costs for the rebalance into w_t are charged on date t+1
 *     (the same date the new positions first earn returns)
 *   - between rebalances weights are held constant (no drift modelling)
 */
export interface BacktestConfig {
  startDate?: string | null;
  endDate?: string | null;
  portfolioType: "long_short" | "long_only";
  /** How signals map to weights. equal = quantile buckets, rank = rank-linear, signal = raw signal values. */
  weighting: "equal" | "rank" | "signal";
  longQuantile: number; // fraction of universe in the long bucket (equal weighting)
  shortQuantile: number; // fraction of universe in the short bucket (equal weighting)
  rebalanceEvery: number; // trading days between rebalances (1 = daily)
  signalLag: number; // days between signal date and the first return date earned (>=1)
  neutralizeBy: "none" | "sector" | "industry" | "subindustry";
  maxPositionWeight: number | null; // cap on |w_i| as a fraction of gross (null = none)
  minUniverseSize: number; // skip dates with fewer valid signals than this
  grossLeverage: number; // sum|w| target. long_short: long = +G/2, short = -G/2
  transactionCostBps: number; // per unit of traded notional (sum|Δw|)
  slippageBps: number; // added to transactionCostBps
  turnoverConvention: "one_sided" | "two_sided"; // one_sided = sum|Δw|/2
  tvrBasis: "daily_mean" | "annualized"; // TVR used in IR/sqrt(TVR)
  benchmark: string; // "none" or a broadcast field name such as ret1_spx
  annualizationFactor: number; // 252 trading days
  riskFreeRate: number; // annual, for Sharpe (default 0)
  compounding: "compound" | "additive"; // equity curve / drawdown convention
  rollingWindow: number; // for rolling IR / Sharpe
  numQuantiles: number; // for quantile-portfolio diagnostics
}

export const DEFAULT_CONFIG: BacktestConfig = {
  startDate: null,
  endDate: null,
  portfolioType: "long_short",
  weighting: "equal",
  longQuantile: 0.2,
  shortQuantile: 0.2,
  rebalanceEvery: 1,
  signalLag: 1,
  neutralizeBy: "none",
  maxPositionWeight: null,
  minUniverseSize: 10,
  grossLeverage: 1,
  transactionCostBps: 5,
  slippageBps: 0,
  turnoverConvention: "one_sided",
  tvrBasis: "daily_mean",
  benchmark: "none",
  annualizationFactor: 252,
  riskFreeRate: 0,
  compounding: "compound",
  rollingWindow: 126,
  numQuantiles: 5,
};

export function normalizeConfig(input: Partial<BacktestConfig> | undefined | null): BacktestConfig {
  const c: BacktestConfig = { ...DEFAULT_CONFIG, ...(input ?? {}) };
  const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : Number.isFinite(Number(v)) && v !== null && v !== "" ? Number(v) : d);
  c.longQuantile = Math.min(1, Math.max(0, num(c.longQuantile, 0.2)));
  c.shortQuantile = Math.min(1, Math.max(0, num(c.shortQuantile, 0.2)));
  c.rebalanceEvery = Math.max(1, Math.round(num(c.rebalanceEvery, 1)));
  c.signalLag = Math.max(1, Math.round(num(c.signalLag, 1)));
  c.minUniverseSize = Math.max(1, Math.round(num(c.minUniverseSize, 10)));
  c.grossLeverage = Math.max(0.01, num(c.grossLeverage, 1));
  c.transactionCostBps = Math.max(0, num(c.transactionCostBps, 0));
  c.slippageBps = Math.max(0, num(c.slippageBps, 0));
  c.annualizationFactor = Math.max(1, num(c.annualizationFactor, 252));
  c.riskFreeRate = num(c.riskFreeRate, 0);
  c.rollingWindow = Math.max(5, Math.round(num(c.rollingWindow, 126)));
  c.numQuantiles = Math.min(20, Math.max(2, Math.round(num(c.numQuantiles, 5))));
  c.maxPositionWeight = c.maxPositionWeight === null || c.maxPositionWeight === undefined || (c.maxPositionWeight as unknown) === "" ? null : Math.max(0.001, num(c.maxPositionWeight, 1));
  if (!["long_short", "long_only"].includes(c.portfolioType)) c.portfolioType = "long_short";
  if (!["equal", "rank", "signal"].includes(c.weighting)) c.weighting = "equal";
  if (!["none", "sector", "industry", "subindustry"].includes(c.neutralizeBy)) c.neutralizeBy = "none";
  if (!["one_sided", "two_sided"].includes(c.turnoverConvention)) c.turnoverConvention = "one_sided";
  if (!["daily_mean", "annualized"].includes(c.tvrBasis)) c.tvrBasis = "daily_mean";
  if (!["compound", "additive"].includes(c.compounding)) c.compounding = "compound";
  c.benchmark = c.benchmark ? String(c.benchmark) : "none";
  c.startDate = c.startDate || null;
  c.endDate = c.endDate || null;
  return c;
}
