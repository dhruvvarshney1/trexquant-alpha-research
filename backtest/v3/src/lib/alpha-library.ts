/**
 * Alphas supplied by the user, with the statistics T-RexSim reported for them so every run can be
 * compared against the production simulator. Code is kept verbatim (including the " ->" markers the
 * T-RexSim UI inserts when it hard-wraps long lines — the parser re-joins them).
 */

export type Reference = {
  ir: number;
  ret: number;
  tvr: number;
  dd: number;
  irPerSqrtTvr: number;
  book: string;
  stocks: string;
  liq?: number;
  liqN?: number;
};

export type LibraryAlpha = {
  id: string;
  expression: string;
  reference: Reference;
  tags: string;
  hypothesis?: string;
  /** true when the paste was truncated and missing definitions were filled in by Vector Lab */
  reconstructed?: string;
};

const ref = (ir: number, ret: number, tvr: number, dd: number, irTvr: number, book: string, stocks: string, liq?: number, liqN?: number): Reference => ({
  ir, ret, tvr, dd, irPerSqrtTvr: irTvr, book, stocks, liq, liqN,
});

export const TREX_ALPHAS: LibraryAlpha[] = [
  {
    id: "587807",
    tags: "reversal,quality,validation",
    reference: ref(0.081, 0.079, 0.566, 15.9, 0.108, "0.98x0.98", "235x232", 239, 106),
    hypothesis:
      "Close-location value (where the close sits inside the day's range) mean-reverts over 3 days, and that reversal is combined with a quality tilt (high ROE, low leverage).",
    expression: `clv          = ((close - low) - (high - close)) / at_zero2nan(high - low)
clv_reversal = -(cs_rank(ts_mean(clv, 3)) - 1.5)
quality      = cs_rank(return_on_equity) - cs_rank(net_debt_to_shareholders_equity)
alpha        = cs_zscore(quality) + cs_zscore(clv_reversal)`,
  },
  {
    id: "716735",
    tags: "leverage,liquidity,intraday",
    reference: ref(0.097, 0.07, 0.301, 7.5, 0.177, "1.00x1.00", "786x763", 410, 161),
    expression: `f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
f_cgr = ts_fill(cash_generation_to_cash_requirements_ratio)
r_ff = (return_first_hour * return_last_hour)
r_lev = ts_norm((ts_norm(ts_fill(asset_to_equity_ratio), 250) - f_cicap), 10)
c_lev = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_lev), industry))))
r_skew_mix = at_signlog((skew_return_first_hour + std_dev_return_last_hour))
r_fh_corr = ts_mean_exp((ts_mean_exp((return_first_hour * ts_mean_exp(r_ff, 3, 0.50)), 5, 0.40) * ts_corr_bina ->
    ry(return_last_hour, r_skew_mix, 8)), 15, 0.13)
c_fh_corr = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_fh_corr, 0.02, False)) ->
    ), industry))))
r_liq = ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum(ts_fill(income_tax_expenses), 250), 21, 0.10), 42) ->
    , 126) - f_cicap), 10), 5)
c_liq = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_liq, 0.02, False))), indus ->
    try))))
x_cg_debt = cs_rank(at_signlog(ts_norm((ts_norm(f_cgr, 63) - ts_fill(total_debt)), 10)))
x_fh_mom = cs_rank(ts_mean_exp((return_first_hour * ts_mean_exp(r_ff, 42, 0.05)), 15, 0.13))
core = c_lev + c_fh_corr + c_liq
alpha = cs_scale(cs_indneut(cs_factorneut(core, [x_cg_debt, x_fh_mom]), industry))`,
  },
  {
    id: "716673",
    tags: "leverage,fundamental",
    reference: ref(0.078, 0.045, 0.123, 5.9, 0.223, "1.00x1.00", "415x412", 371, 155),
    expression: `# component c_lev (from alpha 31)
f_ate = ts_fill(asset_to_equity_ratio)
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
r_lev = ts_norm((ts_norm(f_ate, 250) - f_cicap), 10)
c_lev = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_lev), industry))))
alpha = cs_scale(cs_indneut(c_lev, industry))`,
  },
  {
    id: "708191",
    tags: "reversal,earnings,microstructure",
    reference: ref(0.072, 0.062, 1.062, 12.7, 0.07, "0.92x0.92", "743x745", 260, 93),
    reconstructed:
      "The paste omitted the definition of `in_earnings_window`; reconstructed from the hypothesis as `trading_days_until_next_earnings_announcement <= 7`. `vwap` is approximated as (high+low+close)/3.",
    expression: `# HYPOTHESIS: a close ending far from VWAP within the day's range is a micro-dislocation that reverts, and the
#   reversion is sharpest just before earnings (<=7 days).
in_earnings_window = trading_days_until_next_earnings_announcement <= 7   # RECONSTRUCTED line
range_dislocation  = (close - vwap) / at_zero2nan(high - low)        # close position vs VWAP within the day's range
dislocation_rev    = -cs_zscore(cs_indneut(cs_winsor(ts_mean(range_dislocation, 3), 0.02, True), industry))
alpha              = dislocation_rev * in_earnings_window`,
  },
  {
    id: "707789",
    tags: "balance-sheet,shares,intraday",
    reference: ref(0.186, 0.116, 0.106, 7.0, 0.571, "1.00x1.00", "776x772", 918, 412),
    expression: `# FIX of 42: intraday block (c_intra) removed - correlated with pool alpha 686926
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
f_debt = ts_fill(total_debt)
c_shs = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_std(ts_fill(shsout), 126)), industry))))
r_debt_cash = ts_norm((ts_norm(ts_norm((ts_norm(f_debt, 126) - f_cicap), 21), 42) - f_cicap), 10)
s_debt_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_debt_cash), industry))))
r_lev_cash = ts_norm(ts_norm((ts_norm(ts_mean(ts_norm((ts_norm(f_debt, 126) - f_cicap), 10), 42), 126) - f_cic ->
    ap), 10), 8)
s_lev_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_lev_cash), industry))))
c_balance = at_nan2zero(cs_zscore(cs_scale(cs_indneut(s_debt_cash + s_lev_cash, industry))))
r_fh_lh = (((return_first_hour + vwap_last_hour) - at_signsqrt(return_last_hour)) + ts_zscore(ts_diff(volume_f ->
    irst_hour, 1), 42))
c_fh_lh = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_fh_lh, 0.02, False))), i ->
    ndustry))))
alpha = cs_scale(cs_indneut(c_shs + c_balance + (-c_fh_lh), industry))`,
  },
  {
    id: "707788",
    tags: "shares,price-shape,intraday",
    reference: ref(0.184, 0.123, 0.226, 7.4, 0.387, "1.00x1.00", "776x772", 2096, 862),
    expression: `# FIX of 41: intraday block (c_intra) removed - correlated with pool alpha 686926
c_shs = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_std(ts_fill(shsout), 126)), industry))))
r_px = (ts_norm(close, 21) + (ts_norm(((high - low) / at_zero2nan(close)), 5) + ts_std(ts_norm(volume, 63), 25 ->
    0)))
c_px = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_px, 0.02, False))), industr ->
    y))))
r_fh_lh = (((return_first_hour + close) - at_signsqrt(return_last_hour)) + ts_zscore(ts_diff(volume, 1), 42))
c_fh_lh = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_fh_lh, 0.02, False))), i ->
    ndustry))))
alpha = cs_scale(cs_indneut(ts_mean(c_shs + (-c_px) + (-c_fh_lh), 3), industry))`,
  },
  {
    id: "707786",
    tags: "cash,momentum,leverage",
    reference: ref(0.111, 0.071, 0.32, 4.9, 0.196, "0.99x0.99", "603x580", 569, 216),
    expression: `# FIX of 36: intraday block (c_intra) removed - correlated with pool alpha 688099
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
f_cgr = ts_fill(cash_generation_to_cash_requirements_ratio)
r_cta = ts_norm(ts_norm(ts_norm(ts_fill(cash_to_total_assets_ratio), 5), 10), 8)
c_cta = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_cta, 0.02, False))), indus ->
    try))))
c_mom_cg = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank((ret20 * f_cgr)), industry))))
r_lev_chg = ts_norm((ts_diff(ts_norm((ts_norm(ts_fill(asset_to_equity_ratio), 126) - f_cicap), 10), 1) - f_cic ->
    ap), 10)
c_lev_chg = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_lev_chg), industry))))
alpha = cs_scale(cs_indneut(ts_mean(c_cta + c_mom_cg + c_lev_chg, 3), industry))`,
  },
  {
    id: "707783",
    tags: "leverage,liquidity,price-shape",
    reference: ref(0.115, 0.064, 0.303, 5.2, 0.208, "1.00x1.00", "782x766", 1052, 424),
    expression: `# FIX of 39: intraday block (c_intra) removed - it drove the 0.64 correlation to pool alpha 688099
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
r_ret1 = ((close / at_zero2nan(ts_delay(close, 1))) - 1.0)
r_range = ((high - low) / at_zero2nan(close))
r_lev = ts_norm((ts_norm(ts_fill(asset_to_equity_ratio), 250) - f_cicap), 10)
c_lev = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_lev), industry))))
r_liq_sum = ts_sum(f_cicap, 250)
r_liq = ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(r_liq_sum, 21, 0.10), 42), 126) - f_cicap), 10), 5)
c_liq = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_liq, 0.02, False))), indus ->
    try))))
r_px = (ts_norm(close, 21) + (ts_norm(r_range, 3) + ts_max((ts_norm(r_range, 5) + ts_max(r_ret1, 250)), 250)))
c_px = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_px, 0.02, False))), industr ->
    y))))
alpha = cs_scale(cs_indneut(ts_mean(c_lev + c_liq + (-c_px), 3), industry))`,
  },
  {
    id: "707182",
    tags: "fundamental,quality",
    reference: ref(-0.003, -0.003, 0.05, 42.7, -0.012, "1.00x1.00", "620x625", 656, 402),
    expression: `# NEW n12: retained-earnings strength - reinvested earnings and retained earnings share of the balance sheet
r_re = ts_mean_exp(ts_norm(ts_fill(retained_earnings_to_total_liabilities_and_equity), 250), 21, 0.10)
c_re = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_re), industry))))
r_ri = ts_mean_exp(ts_norm(at_signlog(ts_fill(reinvested_earnings)), 250), 21, 0.10)
c_ri = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_ri, 0.02, False))), industr ->
    y))))
r_tb = ts_mean_exp(ts_norm(-at_signlog(ts_fill(price_to_tangible_book_value_per_share)), 250), 21, 0.10)
c_tb = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_tb), industry))))
alpha = cs_scale(cs_indneut(c_re + c_ri + c_tb, industry))`,
  },
  {
    id: "707179",
    tags: "fundamental,quality",
    reference: ref(0.005, 0.003, 0.048, 16.3, 0.023, "1.00x1.00", "477x478", 584, 346),
    expression: `# NEW n11: earnings-quality gap - cash flow running ahead of net income, deferred taxes shrinking
r_cfni = ts_mean_exp(ts_norm(at_signlog(ts_fill(cash_flow_to_net_income_ratio)), 250), 21, 0.10)
c_cfni = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_cfni, 0.02, False))), ind ->
    ustry))))
r_dtl = ts_mean_exp(ts_norm(ts_fill(deferred_tax_liabilities) / at_zero2nan(ts_fill(total_assets)), 250), 21,  ->
    0.10)
c_dtl = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_dtl), industry))))
r_fcfd = ts_mean_exp(ts_norm(at_signlog(ts_fill(free_cash_flow_to_total_debt_ttm)), 250), 21, 0.10)
c_fcfd = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_fcfd), industry))))
alpha = cs_scale(cs_indneut(c_cfni - c_dtl + c_fcfd, industry))`,
  },
  {
    id: "707178",
    tags: "fundamental,margins",
    reference: ref(0.009, 0.008, 0.049, 22.2, 0.041, "0.99x0.99", "386x398", 318, 197),
    expression: `# NEW n10: margin expansion - improving EBITDA and operating margins vs own history
r_em = ts_mean_exp(ts_norm(ts_fill(ebitda_margin), 250), 21, 0.10)
c_em = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_em, 0.02, False))), industr ->
    y))))
r_om = ts_mean_exp(ts_norm(ts_fill(trailing_12_month_operating_margin_pct), 250), 21, 0.10)
c_om = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_om, 0.02, False))), industr ->
    y))))
r_sga = ts_mean_exp(ts_norm(ts_fill(sell_and_admin_exp_to_net_sales_ratio), 250), 21, 0.10)
c_sga = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_sga), industry))))
alpha = cs_scale(cs_indneut(c_em + c_om - c_sga, industry))`,
  },
  {
    id: "707175",
    tags: "intraday,volume",
    reference: ref(0.009, 0.004, 0.549, 14.3, 0.012, "1.00x1.00", "775x774", 733, 310),
    expression: `# NEW n09: intraday volume shape - concentrated, skewed first-hour volume reverts; smooth last-hour volume per ->
    sists
r_sk = ts_mean_exp(ts_norm(skew_volume_first_hour, 63), 10, 0.20)
c_sk = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_sk), industry))))
r_sd = ts_mean_exp(ts_norm(std_volume_last_hour / at_zero2nan(volume_last_hour), 63), 10, 0.20)
c_sd = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_sd, 0.02, False))), industr ->
    y))))
r_nt = ts_mean_exp(ts_norm(number_of_trades_first_hour / at_zero2nan(number_of_trades_last_hour), 63), 10, 0.2 ->
    0)
c_nt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_nt), industry))))
alpha = cs_scale(cs_indneut(-c_sk - c_sd - c_nt, industry))`,
  },
  {
    id: "707174",
    tags: "dividends,fundamental",
    reference: ref(0.013, 0.017, 0.051, 24.9, 0.059, "0.97x0.97", "205x205", 378, 236),
    expression: `# NEW n08: shareholder yield - dividends per share and dividends paid relative to price/size
r_dy = ts_mean_exp(ts_norm(ts_fill(dividend_per_share) / at_zero2nan(close), 250), 21, 0.10)
c_dy = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_dy), industry))))
r_dp = ts_mean_exp(ts_norm(-ts_fill(dividends_paid) / at_zero2nan(mktcap), 250), 21, 0.10)
c_dp = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_dp, 0.02, False))), industr ->
    y))))
alpha = cs_scale(cs_indneut(c_dy + c_dp, industry))`,
  },
  {
    id: "707172",
    tags: "fundamental,growth",
    reference: ref(0.023, 0.012, 0.09, 7.6, 0.077, "1.00x1.00", "611x606", 585, 284),
    expression: `# NEW n07: tax and interest momentum - rising tax bill (real profits), falling interest burden
r_tax = ts_mean_exp(ts_norm(at_signlog(ts_fill(income_tax_expense_year_growth_pct)), 250), 21, 0.10)
c_tax = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_tax, 0.02, False))), indus ->
    try))))
r_int = ts_mean_exp(ts_norm(at_signlog(ts_fill(interest_expense_year_growth_pct)), 250), 21, 0.10)
c_int = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_int, 0.02, False))), indus ->
    try))))
r_cov = ts_mean_exp(ts_norm(at_signlog(ts_fill(cash_flow_to_interest_expense_ratio)), 250), 21, 0.10)
c_cov = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_cov), industry))))
alpha = cs_scale(cs_indneut(c_tax - c_int + c_cov, industry))`,
  },
  {
    id: "707169",
    tags: "value,fundamental",
    reference: ref(0.015, 0.011, 0.045, 15.9, 0.072, "1.00x1.00", "565x568", 532, 328),
    expression: `# NEW n06: enterprise-value value composite - cheap on EBIT, cash flow and sales
r_ebit = ts_mean_exp(ts_norm(1.0 / at_zero2nan(ts_fill(ev_to_t12m_ebit)), 250), 21, 0.10)
c_ebit = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_ebit, 0.02, False))), ind ->
    ustry))))
r_cf = ts_mean_exp(ts_norm(1.0 / at_zero2nan(ts_fill(ev_to_t12m_cash_flow)), 250), 21, 0.10)
c_cf = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_cf, 0.02, False))), industr ->
    y))))
r_ps = ts_mean_exp(ts_norm(-at_signlog(ts_fill(price_to_sales_ratio)), 250), 21, 0.10)
c_ps = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_ps), industry))))
alpha = cs_scale(cs_indneut(c_ebit + c_cf + c_ps, industry))`,
  },
  {
    id: "707168",
    tags: "fundamental,accruals",
    reference: ref(0.022, 0.012, 0.069, 7.0, 0.083, "1.00x1.00", "495x507", 575, 267),
    expression: `# NEW n05: working-capital red flags - receivables and inventory growing faster than the business
r_ar = ts_mean_exp(ts_norm(at_signlog(ts_fill(accounts_receivable_growth_pct)), 250), 21, 0.10)
c_ar = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_ar, 0.02, False))), industr ->
    y))))
r_inv = ts_mean_exp(ts_norm(at_signlog(ts_fill(inventory_growth_pct_change)), 250), 21, 0.10)
c_inv = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_inv, 0.02, False))), indus ->
    try))))
r_cfs = ts_mean_exp(ts_norm(ts_fill(cash_from_operations_to_sales_pct), 250), 21, 0.10)
c_cfs = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_cfs), industry))))
alpha = cs_scale(cs_indneut(-c_ar - c_inv + c_cfs, industry))`,
  },
  {
    id: "707167",
    tags: "fundamental,intangibles",
    reference: ref(0.014, 0.009, 0.037, 11.4, 0.075, "1.00x1.00", "462x467", 512, 329),
    expression: `# NEW n04: acquisition overhang - goodwill-heavy and amortising balance sheets lag
f_ta = at_zero2nan(ts_fill(total_assets))
r_gw = ts_mean_exp(ts_norm(ts_fill(goodwill) / f_ta, 250), 21, 0.10)
c_gw = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_gw), industry))))
r_am = ts_mean_exp(ts_norm(ts_fill(amortization_of_intangible_assets) / f_ta, 250), 21, 0.10)
c_am = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_am), industry))))
alpha = cs_scale(cs_indneut(-(c_gw + c_am), industry))`,
  },
  {
    id: "707165",
    tags: "fundamental,investment",
    reference: ref(-0.014, -0.011, 0.043, 32.9, -0.069, "1.00x1.00", "589x550", 639, 407),
    expression: `# NEW n03: asset-growth and capex anomaly - fast balance-sheet expanders underperform
f_ta = ts_fill(total_assets)
r_ag = ts_mean_exp(f_ta / at_zero2nan(ts_delay(f_ta, 250)) - 1.0, 21, 0.10)
c_ag = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_ag, 0.02, False))), industr ->
    y))))
r_cx = ts_mean_exp(ts_norm(-ts_fill(capital_expenditures_property_additions) / at_zero2nan(f_ta), 250), 21, 0. ->
    10)
c_cx = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_cx), industry))))
alpha = cs_scale(cs_indneut(-c_ag - c_cx, industry))`,
  },
  {
    id: "707163",
    tags: "fundamental,issuance",
    reference: ref(-0.012, -0.013, 0.236, 36.7, -0.025, "0.71x0.71", "109x108", 38, 13),
    expression: `# NEW n02: net share issuance anomaly - issuers lag, buyback names (treasury stock growth) lead
r_iss = ts_mean_exp(ts_diff(at_signlog(ts_fill(shsout)), 250), 21, 0.10)
c_iss = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_iss), industry))))
r_buy = ts_mean_exp(ts_norm(-ts_fill(treasury_stock_amount) / at_zero2nan(ts_fill(total_assets)), 250), 21, 0. ->
    10)
c_buy = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_buy, 0.02, False))), indus ->
    try))))
alpha = cs_scale(cs_indneut(-c_iss + c_buy, industry))`,
  },
  {
    id: "707161",
    tags: "fundamental,innovation",
    reference: ref(0.005, 0.003, 0.047, 21.7, 0.024, "1.00x1.00", "443x444", 588, 408),
    expression: `# NEW n01: innovation vs dilution - R&D intensity up, stock-based-comp dilution down
f_ta = at_zero2nan(ts_fill(total_assets))
r_rd = ts_mean_exp(ts_norm(ts_fill(research_and_development_expense) / f_ta, 250), 21, 0.10)
c_rd = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_rd), industry))))
r_sbc = ts_mean_exp(ts_norm(ts_fill(stock_based_compensation) / f_ta, 250), 21, 0.10)
c_sbc = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_sbc), industry))))
alpha = cs_scale(cs_indneut(c_rd - c_sbc, industry))`,
  },
  {
    id: "707124",
    tags: "reversal,earnings,low-vol",
    reference: ref(0.088, 0.047, 0.928, 9.2, 0.092, "0.97x0.97", "383x382", 220, 91),
    reconstructed:
      "The paste omitted `idio_reversal` and `earnings_clock`. Reconstructed as the industry-neutral z-score of −idiosyncratic return and a 50-day countdown ramp (1 = announcement day, 0 = ≥50 days away).",
    expression: `# HYPOTHESIS: the long-memory (50-day) earnings-clock variant of the calm idiosyncratic reversal.
idiosyncratic_ret  = ret1 - ret1_spx                                # market-relative daily return
idio_reversal      = -cs_zscore(cs_indneut(idiosyncratic_ret, industry))   # RECONSTRUCTED
earnings_clock     = at_nan2zero(1 - bound(trading_days_until_next_earnings_announcement, 0, 50) / 50)   # RECONSTRUCTED
alpha              = idio_reversal * earnings_clock * (cs_rank(ts_std(ret1, 10)) <= 1.5)  # keep only calm names`,
  },
  {
    id: "707122",
    tags: "value,cash-flow,low-vol",
    reference: ref(0.099, 0.068, 0.51, 9.4, 0.139, "0.98x0.98", "256x254", 273, 116),
    reconstructed:
      "The paste omitted `cfo_value`; reconstructed from the hypothesis as the cash-flow-yield rank orthogonalised to the earnings clock: `cs_factorneut(cs_rank(cfo_yield), [earnings_clock])`.",
    expression: `# HYPOTHESIS: earnings-orthogonalized cash-flow yield in calm names.
cfo_yield      = ts_rank(ts_fill(cash_from_operations) / at_zero2nan(mktcap), 30)  # cash-flow-yield rank
earnings_clock = cs_rank(trading_days_until_next_earnings_announcement)  # earnings-timing axis to orthogonalize against
cfo_value      = cs_factorneut(cs_rank(cfo_yield), [earnings_clock])   # RECONSTRUCTED
alpha          = cfo_value * (cs_rank(ts_std(ret1, 10)) <= 1.5)     # keep only calm (low-vol) names`,
  },
];

/** Plain baselines — useful sanity checks that the platform recovers well-known effects. */
export const BASELINE_ALPHAS = [
  { id: "baseline-reversal", name: "Baseline · 1-day reversal", expression: "alpha = -cs_rank(ret1)", tags: "baseline,reversal" },
  { id: "baseline-momentum", name: "Baseline · 12-1 style momentum", expression: "alpha = cs_rank(ts_delay(ret20, 21) + ts_delay(ret20, 42) + ts_delay(ret20, 63))", tags: "baseline,momentum" },
  { id: "baseline-lowvol", name: "Baseline · low volatility", expression: "alpha = -cs_rank(ts_std(ret1, 60))", tags: "baseline,risk" },
  { id: "baseline-value", name: "Baseline · earnings yield, industry-neutral", expression: "alpha = cs_indneut(cs_rank(earnings_yield), industry)", tags: "baseline,value" },
];

export function referenceNote(r: Reference): string {
  return `T-RexSim reported · IR ${r.ir} · Ret ${r.ret} · TVR ${r.tvr} · DD ${r.dd} · IR/√TVR ${r.irPerSqrtTvr} · Book ${r.book} · Stocks ${r.stocks}${
    r.liq ? ` · Liq ${r.liq} · LiqN ${r.liqN}` : ""
  }`;
}
