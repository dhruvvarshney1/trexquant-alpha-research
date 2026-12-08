cash_debt_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry))))


intraday_quality_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))


intraday_momentum_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 21, 0.10), 5, 0.40) * (return_first_hour * return_last_hour), 15, 0.13), 0.02, False))), industry))))


cash_tax_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_sum(ts_fill(cash_ratio) + ts_fill(income_tax_expenses), 250), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 5), 0.02, False))), industry))))


income_debt_signal = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(net_income) - ts_fill(total_debt), 10), 10))), industry))))


combined = -cash_debt_signal - intraday_quality_signal + intraday_momentum_signal + cash_tax_signal + income_debt_signal


alpha = cs_scale(cs_indneut(ts_mean(combined, 3), industry))