quality_intraday = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * (at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-1.0 * at_signlog(ts_zscore(ts_fill(net_income), 15)), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))), industry))))


cash_tax_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_sum(ts_fill(cash_ratio) + ts_fill(income_tax_expenses), 250), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 5), 0.02, False))), industry))))


interest_coverage_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_rank(ts_mean_exp(ts_fill(times_interest_earned_ratio), 3, 0.50), 250) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 5)), industry))))


intraday_skew_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_skew(ts_fill(return_first_hour), 8), 0.02, False))), industry))))


combined = quality_intraday + cash_tax_signal + interest_coverage_signal + intraday_skew_signal


alpha = cs_scale(cs_indneut(ts_mean(combined, 3), industry))