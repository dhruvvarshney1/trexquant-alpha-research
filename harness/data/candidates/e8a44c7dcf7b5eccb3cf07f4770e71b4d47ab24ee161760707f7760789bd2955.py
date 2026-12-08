ta      = ts_fill(total_assets)
debt    = ts_fill(total_debt) / ta
tax     = ts_fill(income_tax_expenses) / ta
cashpct = ts_fill(cash_and_investments_to_current_assets_pct) / 100
cfl     = at_signlog(ts_fill(cash_flow_to_total_liabilities))
crz     = at_nan2zero(cs_zscore(at_signlog(ts_fill(cash_ratio))))
taxz    = at_nan2zero(cs_zscore(tax))
eyz     = at_nan2zero(cs_zscore(ts_fill(earnings_yield)))
catz    = at_nan2zero(cs_zscore(ts_fill(current_assets_to_total_assets_ratio)))
dmcz    = at_nan2zero(cs_zscore(at_signlog(ts_fill(debt_to_market_cap))))


c1 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(debt,15),100),35),100),100) - cashpct, 12)), industry))))


c2 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(cfl - cashpct, 20), 20)), industry))))


c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_sum(crz + taxz, 200), 20, 0.10), 35), 100) - cashpct, 12), 3),0.03, False))), industry))))


c4 = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(eyz + catz, 18) - dmcz, 20))), industry))))


alpha = cs_scale(cs_indneut(at_zero2nan(at_nan2zero(c1) + at_nan2zero(c2) + at_nan2zero(c3) + at_nan2zero(c4)),industry))