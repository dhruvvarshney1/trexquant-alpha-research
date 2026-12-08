/**
 * Real-data descriptor definitions that need no file access (safe for client bundles).
 *
 *  - DERIVED_FORMULAS: every ratio / per-share / growth descriptor expressed as an expression over
 *    real SEC XBRL fundamentals + prices, evaluated by the same engine the alphas run on.
 *    Pseudo variables:  X__ttm   trailing-four-quarter sum of flow concept X (point-in-time)
 *                       px_raw   unadjusted close      mcap_usd   market cap in dollars
 *  - staticProvenance(): where each descriptor's values come from.
 */
import xbrl from "./xbrl-map.json";

export const XBRL_MAP = xbrl as unknown as Record<string, [string, string, string[]]>;

const SALES = "sales_revenue_turnover__ttm";
const CASH = "balance_sheet_cash_near_cash_items";
// The descriptor sheet states these formulas explicitly:
//   cash_and_investments_to_current_assets_pct = ((Cash & Near Cash + Marketable Securities) / Current Assets) * 100
//   cash_ratio                                  = (Cash & Near Cash + Marketable Securities) / Current Liabilities
//   cash_and_short_term_investments             = Cash & Near Cash + Marketable Securities + Short-Term Investments
// `marketable_securities_and_other_short_term_investments` already maps the MarketableSecurities tag,
// so adding short_term_investments on top double-counts for most filers.
const CASH_MS = `(${CASH} + at_nan2zero(marketable_securities_and_other_short_term_investments))`;
const CASHMS = `(${CASH_MS} + at_nan2zero(short_term_investments))`;
const SH = "(shsout * 1000000)";
const EBITDA_TTM = "(operating_income__ttm + at_nan2zero(depreciation_amortization__ttm))";
const EV = "(mcap_usd + total_debt - cash_and_short_term_investments)";
const FCF_TTM = "(cash_from_operations__ttm - at_nan2zero(capital_expenditures_property_additions__ttm))";
const NETDEBT = `(total_liabilities - ${CASH})`;
const YOY = (x: string) => `100 * (${x} - ts_delay(${x}, 250)) / abs(ts_delay(${x}, 250))`;

export const DERIVED_FORMULAS: Record<string, string> = {
  // ── daily VWAP is not in the descriptor sheet but T-RexSim alphas use it: typical-price proxy
  vwap: "(high + low + close) / 3",

  // ── GROUP_edgar8kfs (raw statements that are really derived from other lines)
  tangible_equity: "total_shareholders_equity - at_nan2zero(goodwill) - at_nan2zero(intangible_and_other_assets)",
  retained_earnings_and_other_equity: "total_shareholders_equity - at_nan2zero(common_stocks) - at_nan2zero(additional_paid_in_capital)",
  net_interest_expense: "-net_interest_income",

  // ── GROUP_edgar8kfs_ratio_derived
  accounts_receivable_growth_pct: "100 * (accounts_receivable_excluding_notes / ts_delay(accounts_receivable_excluding_notes, 250) - 1)",
  ann_return_on_equity: "100 * net_income__ttm / total_shareholders_equity",
  non_cash_working_capital: `current_assets_report - ${CASH} - current_liabilities`,
  cash_and_equivalents_to_total_liabilities_pct: `100 * ${CASH} / total_liabilities`,
  cash_and_short_term_investments: `${CASH} + at_nan2zero(marketable_securities_and_other_short_term_investments) + at_nan2zero(short_term_investments)`,
  cash_flow_growth: YOY("cash_from_operations__ttm"),
  cash_flow_per_share: "cash_from_operations / diluted_weighted_average_shares",
  cash_flow_to_total_liabilities: "cash_from_operations__ttm / total_liabilities",
  cash_generation_to_cash_requirements_ratio: "cash_from_operations__ttm / (sales_revenue_turnover__ttm - operating_income__ttm)",
  cash_ratio: `${CASH_MS} / current_liabilities`,
  cash_and_marketable_securities_per_share: `${CASH_MS} / ${SH}`,
  cash_and_investments_to_current_assets_pct: `100 * ${CASH_MS} / current_assets_report`,
  cash_to_total_assets_ratio: `${CASH} / total_assets`,
  free_cash_flow: "cash_from_operations - at_nan2zero(capital_expenditures_property_additions)",
  cash_from_operations_to_sales_pct: `100 * cash_from_operations__ttm / ${SALES}`,
  cash_from_operations_to_total_debt: "cash_from_operations__ttm / total_debt",
  current_assets_to_total_assets_ratio: "current_assets_report / total_assets",
  debt_to_market_cap: "total_debt / mcap_usd",
  ebit_margin: `100 * operating_income__ttm / ${SALES}`,
  ebit_to_net_sales_ratio: `100 * operating_income__ttm / ${SALES}`,
  ebit_year_over_year_growth: YOY("operating_income__ttm"),
  ebitda_growth_pct: YOY(EBITDA_TTM),
  ebitda_margin: `100 * ${EBITDA_TTM} / ${SALES}`,
  ebitda_per_diluted_share: `${EBITDA_TTM} / diluted_weighted_average_shares`,
  ebitda_to_revenue_pct: `100 * ${EBITDA_TTM} / ${SALES}`,
  eps_growth: YOY("diluted_eps__ttm"),
  free_cash_flow_per_share: `${FCF_TTM} / diluted_weighted_average_shares`,
  income_tax_expense_year_growth_pct: YOY("income_tax_expenses__ttm"),
  interest_expense_year_growth_pct: YOY("interest_expense__ttm"),
  inventory_to_current_assets_pct: "100 * inventories / current_assets_report",
  inventory_to_current_assets_ratio: "100 * inventories / current_assets_report",
  inventory_to_total_assets_ratio: "100 * inventories / total_assets",
  inventory_growth_pct_change: "100 * (inventories / ts_delay(inventories, 250) - 1)",
  net_change_long_term_debt: "long_term_debt - ts_delay(long_term_debt, 250)",
  net_debt: NETDEBT,
  net_debt_to_ebitda: `${NETDEBT} / ${EBITDA_TTM}`,
  net_debt_to_ebitda_after_capex: `${NETDEBT} / (${EBITDA_TTM} - at_nan2zero(capital_expenditures_property_additions__ttm))`,
  net_debt_to_shareholders_equity: `${NETDEBT} / total_shareholders_equity`,
  net_income_growth_pct: YOY("net_income__ttm"),
  normalized_roe: `100 * basic_eps__ttm / (total_shareholders_equity / ${SH})`,
  operating_income_growth: YOY("operating_income__ttm"),
  operating_income_per_share: "operating_income__ttm / diluted_weighted_average_shares",
  operating_income_to_current_liabilities: "operating_income__ttm / current_liabilities",
  operating_income_to_long_term_debt: "operating_income__ttm / long_term_debt",
  operating_income_to_total_debt: "operating_income__ttm / total_debt",
  operating_margin: `100 * operating_income__ttm / ${SALES}`,
  pretax_income_per_share: "pre_tax_income__ttm / diluted_weighted_average_shares",
  pretax_income_year_growth_pct: YOY("pre_tax_income__ttm"),
  pretax_margin: `100 * pre_tax_income__ttm / ${SALES}`,
  profit_margin: `100 * net_income__ttm / ${SALES}`,
  price_to_tangible_book_value_per_share: "mcap_usd / tangible_equity",
  quick_ratio: `(${CASH} + at_nan2zero(short_term_investments) + at_nan2zero(accounts_receivable_excluding_notes)) / current_liabilities`,
  reinvested_earnings: "net_income - at_nan2zero(dividends_paid)",
  retained_earnings_to_total_liabilities_and_equity: "pure_retained_earnings / total_liabilities_and_equity",
  return_on_equity: "100 * net_income__ttm / total_shareholders_equity",
  return_on_assets: "100 * net_income__ttm / total_assets",
  roa_based_on_bottom_eps: "100 * net_income__ttm / total_assets",
  sales_to_cash_ratio: `${SALES} / ${CASH}`,
  other_assets_turnover_ratio: `${SALES} / other_assets`,
  total_debt:
    "total_assets > 0 ? at_nan2zero(long_term_debt) + at_nan2zero(current_portion_of_long_term_debt) + at_nan2zero(short_term_borrowings) : nan",
  t12m_diluted_eps_continuing_operations: "diluted_eps__ttm",
  trailing_12_month_cash_flow_per_share: "cash_from_operations__ttm / diluted_weighted_average_shares",
  trailing_12_months_cash_from_operations: "cash_from_operations__ttm",
  trailing_12_month_diluted_eps: "diluted_eps__ttm",
  trailing_12_month_operating_margin_pct: `100 * operating_income__ttm / ${SALES}`,

  // ── GROUP_edgar8kfs_ratio_derived_d1 (price-based)
  earnings_yield: "diluted_eps__ttm / px_raw",
  earnings_yield_history: "100 * diluted_eps__ttm / px_raw",
  ebit_yield: "100 * operating_income__ttm / mcap_usd",
  enterprise_value_to_market_cap_ratio: `${EV} / mcap_usd`,
  ev_to_t12m_cash_flow: `${EV} / cash_from_operations__ttm`,
  ev_to_t12m_ebit: `${EV} / operating_income__ttm`,
  ev_to_t12m_net_income: `${EV} / net_income__ttm`,
  high_price_to_earnings_ratio: "(high / close * px_raw) / diluted_eps__ttm",
  low_price_to_earnings_ratio: "(low / close * px_raw) / diluted_eps__ttm",
  price_to_cash_flow_ratio: "px_raw / (cash_from_operations__ttm / diluted_weighted_average_shares)",
  price_to_sales_ratio: `mcap_usd / ${SALES}`,

  // ── GROUP_edgar8kfs_ratio_derived2
  asset_to_equity_ratio: "total_assets / total_shareholders_equity",
  cash_flow_to_interest_expense_ratio: "cash_from_operations__ttm / interest_expense__ttm",
  cash_flow_to_net_income_ratio: "cash_from_operations__ttm / net_income__ttm",
  times_interest_earned_ratio: "(pre_tax_income__ttm + interest_expense__ttm) / interest_expense__ttm",
  ev_to_t12m_free_cash_flow: `${EV} / ${FCF_TTM}`,
  free_cash_flow_to_total_debt_ttm: `${FCF_TTM} / total_debt`,
  inventories_to_working_capital_pct: "100 * inventories / (current_assets_report - current_liabilities)",
  price_to_book_ratio: "mcap_usd / total_shareholders_equity",
  price_to_ebitda: `mcap_usd / ${EBITDA_TTM}`,
  price_to_free_cash_flow: `mcap_usd / ${FCF_TTM}`,
  sales_to_marketable_securities: `${SALES} / marketable_securities_and_other_short_term_investments`,
  sales_to_total_assets_ratio: `${SALES} / total_assets`,
  sell_and_admin_exp_to_net_sales_ratio: `100 * general_and_admin_expense__ttm / ${SALES}`,
  total_debt_to_enterprise_value: `total_debt / ${EV}`,
};

/* ───────────────────────────── provenance ───────────────────────────── */

export type ProvStatus = "real" | "derived" | "approx" | "unavailable" | "synthetic";

export type Provenance = {
  status: ProvStatus;
  source: string;
  note?: string;
  /** share of the universe with at least one observation (filled at runtime when known) */
  coverage?: number;
};

const PRICE = new Set(["open", "high", "low", "close", "volume", "ret1", "ret5", "ret10", "ret20"]);
const CALENDAR_DATASETS = new Set(["GROUP_days_to_calendar_events"]);

export const SYNTHETIC: Provenance = {
  status: "synthetic",
  source: "Simulated panel (no real dataset loaded — run `node scripts/ingest.mjs`)",
};

export function staticProvenance(name: string, dataset: string): Provenance {
  if (PRICE.has(name))
    return { status: "real", source: "Yahoo Finance daily bars", note: "split- and dividend-adjusted (CAX_ADJ_DIV_D1 equivalent)" };
  if (name === "vwap") return { status: "approx", source: "Yahoo Finance daily bars", note: "(high+low+close)/3 — true VWAP needs tick data" };
  if (name === "cashdvd") return { status: "real", source: "Yahoo Finance dividend events", note: "per-share cash dividend on the ex-date" };
  if (name === "mktcap" || name === "shsout")
    return { status: "derived", source: "SEC cover-page share count × unadjusted close", note: "millions; updates when a new filing is published" };
  if (name === "shsfloat") return { status: "unavailable", source: "No free source for free-float shares" };
  if (name === "sector" || name === "industry" || name === "subindustry")
    return {
      status: "derived",
      source: "SEC SIC codes",
      note: "industry = SIC major group, subindustry = 4-digit SIC, sector = 13 SIC buckets — not the vendor's classification",
    };
  if (CALENDAR_DATASETS.has(dataset)) return { status: "real", source: "NYSE trading calendar", note: "holidays inferred from the real price calendar" };
  if (dataset === "GROUP_fomc_dates") return { status: "real", source: "Federal Reserve FOMC decision dates", note: "hard-coded from the published schedule" };
  if (dataset === "GROUP_trading_days_fast")
    return { status: "derived", source: "SEC 8-K Item 2.02 filing dates", note: "next announcement is only known once it is filed, so the final stretch is NaN" };
  if (dataset === "GROUP_daily_idx" || dataset === "GROUP_daily_idx_derived" || dataset === "GROUP_daily_etf_returns")
    return { status: "real", source: "Yahoo Finance (^GSPC, ^VIX, GLD)" };
  if (dataset === "GROUP_fred") return { status: "real", source: "FRED, lagged to publication date", note: "descriptor series ids differ slightly from vendor definitions" };
  if (dataset === "GROUP_intra1") {
    const first = name.endsWith("first_hour");
    if (/^(open|high|low|close)_price_/.test(name) || /^volume_/.test(name) || /^return_/.test(name))
      return first
        ? { status: "real", source: "Yahoo Finance 1h bars", note: "09:30–10:30 bar · only ~2 years of history exist" }
        : { status: "approx", source: "Yahoo Finance 1h bars", note: "the last Yahoo bar is 15:30–16:00 (30 minutes, not a full hour) · ~2 years of history" };
    if (/^vwap_/.test(name))
      return { status: "approx", source: "Yahoo Finance 1h bars", note: "(high+low+close)/3 of the bar — true VWAP needs tick data" };
    return { status: "unavailable", source: "Needs tick / minute data not available from free sources", note: "returns NaN so alphas that use it degrade gracefully through at_nan2zero" };
  }
  if (XBRL_MAP[name]) return { status: "real", source: "SEC EDGAR XBRL (companyfacts)", note: "point-in-time: usable the trading day after the 8-K earnings release (Item 2.02), else after the 10-Q/10-K filing · standalone quarter for flow items" };
  if (DERIVED_FORMULAS[name])
    return { status: "derived", source: "SEC EDGAR XBRL + prices", note: `formula: ${DERIVED_FORMULAS[name]}` };
  return { status: "unavailable", source: "Not present in SEC XBRL / no free source" };
}
