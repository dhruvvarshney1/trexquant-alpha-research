cash_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * (at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))), industry))))


cash_level = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)), industry))))


cash_change = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_and_investments_to_current_assets_pct), 10), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


income_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(at_signlog(ts_rank(ts_fill(net_income) - ts_fill(total_debt), 10)), 42)), industry))))


combined = cash_debt + cash_level + cash_change + income_debt
smoothed = ts_mean_exp(combined, 5, 0.30)
alpha = cs_scale(cs_indneut(smoothed, industry))