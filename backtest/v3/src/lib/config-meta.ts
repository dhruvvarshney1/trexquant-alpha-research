import type { BacktestConfig } from "./engine/backtest";

/** Client-safe mirror of the engine defaults (avoids bundling the simulator). */
export const DEFAULT_CONFIG: BacktestConfig = {
  seed: 20260101,
  stocks: 1000,
  days: 1250,
  quantiles: 5,
  rebalance: 1,
  decay: 0,
  neutralization: "industry",
  truncation: 0,
  portfolio: "trex_booksize",
  costBps: 0,
};

export const CONFIG_LIMITS = {
  stocks: [100, 200, 300, 400, 500, 600, 640],
  days: [250, 500, 750, 1000, 1250, 1500, 1875],
  quantiles: [2, 3, 4, 5, 10, 20],
  rebalance: [1, 2, 3, 5, 10, 21, 63],
  decay: [0, 1, 2, 3, 5, 8, 12, 20],
  truncation: [0, 0.01, 0.02, 0.05, 0.1, 0.2],
  costBps: [0, 1, 2, 5, 8, 10, 15, 25, 50],
};

export const UNIVERSE_PRESETS: { label: string; stocks: number; note: string }[] = [
  { label: "TOP 500 (mega/large caps)", stocks: 500, note: "weakest for reversal — most liquid names are the most efficiently priced" },
  { label: "TOP 1000 (large caps)", stocks: 1000, note: "closer to a typical large-cap competition universe" },
  { label: "TOP 2000 (large + mid)", stocks: 2000, note: "adds mid caps, where reversal and size effects are stronger" },
  { label: "TOP 3000 (T-RexSim style)", stocks: 3000, note: "broadest available — matches a TOP3000-style competition universe; slowest" },
];

export const NEUTRALIZATIONS = ["none", "market", "sector", "industry", "subindustry"] as const;
export const PORTFOLIOS = ["trex_booksize", "quantile_spread", "long_short_zscore", "long_only", "short_only"] as const;

export const PORTFOLIO_LABELS: Record<string, string> = {
  trex_booksize: "T-RexSim book: demeaned, 1.00 × 1.00",
  quantile_spread: "Quantile spread (long top / short bottom)",
  long_short_zscore: "Z-score weighted, dollar neutral",
  long_only: "Long only, top quantile",
  short_only: "Short only, bottom quantile",
};

export const NEUTRALIZATION_LABELS: Record<string, string> = {
  none: "None",
  market: "Market",
  sector: "Sector",
  industry: "Industry",
  subindustry: "Subindustry",
};

export const EXAMPLE_IDEAS: { label: string; expression: string }[] = [
  { label: "1-day reversal", expression: "alpha = -cs_rank(ret1)" },
  {
    label: "Leverage shock (716673)",
    expression: `f_ate = ts_fill(asset_to_equity_ratio)
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
r_lev = ts_norm((ts_norm(f_ate, 250) - f_cicap), 10)
c_lev = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_lev), industry))))
alpha = cs_scale(cs_indneut(c_lev, industry))`,
  },
  { label: "Industry-neutral value", expression: "alpha = cs_indneut(cs_rank(earnings_yield), industry)" },
  {
    label: "Calm-name cash-flow yield",
    expression: `cfo_yield = ts_rank(ts_fill(cash_from_operations) / at_zero2nan(mktcap), 30)
alpha = cs_indneut(cs_rank(cfo_yield), industry) * (cs_rank(ts_std(ret1, 10)) <= 1.5)`,
  },
  {
    label: "Pre-earnings reversal",
    expression: `in_window = trading_days_until_next_earnings_announcement <= 7
alpha = -cs_zscore(cs_indneut(ret5, industry)) * in_window`,
  },
  { label: "Quality vs leverage", expression: "alpha = cs_indneut(cs_rank(return_on_assets) - cs_rank(net_debt_to_ebitda), industry)" },
  { label: "Volume-shock fade", expression: "alpha = -cs_rank(volume / ts_mean(volume, 20)) * cs_rank(ret1)" },
  { label: "VIX regime switch", expression: "alpha = close_vix > 22 ? -cs_rank(ret5) : cs_rank(ret20)" },
  { label: "First-hour fade", expression: "alpha = -cs_rank(ts_mean_exp(return_first_hour, 10, 0.2))" },
  { label: "Factor-neutral momentum", expression: "alpha = cs_factorneut(cs_rank(ret20), [cs_rank(ts_std(ret1, 60)), cs_rank(log(mktcap))], int_factors=[industry])" },
];

export type SweepMode = "seed" | "decay" | "rebalance" | "quantiles" | "cost" | "universe" | "history";

export const SWEEP_MODES: { id: SweepMode; label: string; hint: string }[] = [
  { id: "seed", label: "Universe resamples", hint: "5 random 75% subsets of the liquid universe — does the edge depend on a handful of names?" },
  { id: "decay", label: "Decay", hint: "Signal smoothing from 0 to 12 days." },
  { id: "rebalance", label: "Rebalance", hint: "Daily to monthly rebalancing — how fast does the edge decay?" },
  { id: "quantiles", label: "Quantiles", hint: "3, 5 and 10 buckets: monotonic signal or tail-only effect?" },
  { id: "cost", label: "Trading cost", hint: "0 to 25 bps per side — where does the alpha stop paying for itself?" },
  { id: "universe", label: "Universe breadth", hint: "200 / 500 / 1000 names: does the edge survive a wider cross-section?" },
  { id: "history", label: "History length", hint: "1 to 7 years of simulated data." },
];
