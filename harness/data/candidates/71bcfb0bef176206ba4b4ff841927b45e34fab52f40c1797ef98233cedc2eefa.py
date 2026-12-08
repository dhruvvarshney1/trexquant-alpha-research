income_debt = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(net_income) - ts_fill(total_debt), 10), 10))), industry))))


asset_earnings = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(cs_rank(ts_fill(current_assets_report)) - cs_rank(ts_fill(ebitda_per_diluted_share)), 0.02, False))), industry))))


cash_intensity = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_and_investments_to_current_assets_pct), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


interest_coverage = at_nan2zero(cs_zscore(cs_rank(ts_rank(cash_flow_to_interest_expense_ratio, 250)) - 0.5))


alpha = cs_scale(cs_indneut(income_debt + asset_earnings + cash_intensity + interest_coverage, industry))