# --- dimensionless inputs ---
ta      = ts_fill(total_assets)
debt    = ts_fill(total_debt) / ta
tax     = ts_fill(income_tax_expenses) / ta
cashpct = at_signlog(ts_fill(cash_and_investments_to_current_assets_pct) / 100)
cfl     = at_signlog(ts_fill(cash_flow_to_total_liabilities))
crz     = at_nan2zero(cs_zscore(at_signlog(ts_fill(cash_ratio))))
taxz    = at_nan2zero(cs_zscore(tax))
eyz     = at_nan2zero(cs_zscore(ts_fill(earnings_yield)))
catz    = at_nan2zero(cs_zscore(ts_fill(current_assets_to_total_assets_ratio)))
dmcz    = at_nan2zero(cs_zscore(at_signlog(ts_fill(debt_to_market_cap))))


# --- component 1: debt vs cash (assets-based leverage) ---
c1 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_mean(ts_norm(debt, 126), 21) - ts_norm(cashpct, 126), 63)), industry))))


# --- component 2: cash flow coverage vs cash ---
c2 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(ts_norm(cfl, 126) - ts_norm(cashpct, 126), 20, 0.10)), industry))))


# --- component 3: liquidity + tax burden vs cash (winsorized) ---
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_mean(ts_mean_exp(ts_sum(crz + taxz, 200), 20, 0.10), 35), 126)- ts_norm(cashpct, 126), 0.03, False))), industry))))


# --- component 4: earnings yield / current assets vs market-cap leverage ---
c4 = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(eyz + catz, 126) - ts_norm(dmcz, 126))), industry))))


# --- combine, smooth, mask, neutralize ---
combo = at_nan2zero(c1) + at_nan2zero(c2) + at_nan2zero(c3) + at_nan2zero(c4)
combo = ts_mean_exp(combo, 10, 0.10)
valid = np.isfinite(ta) & np.isfinite(ts_fill(total_debt))
combo = np.where(valid, combo, np.nan)


alpha = cs_scale(cs_indneut(combo, industry))