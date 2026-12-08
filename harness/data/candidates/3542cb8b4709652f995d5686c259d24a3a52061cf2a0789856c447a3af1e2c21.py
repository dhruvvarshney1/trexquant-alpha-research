intraday_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 63, 0.05), 5, 0.40) * (return_last_hour * at_signlog(skew_return_first_hour + std_dev_return_last_hour)), 15, 0.13), 0.02, False))), industry))))


cash_assets_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_fill(cash_to_total_assets_ratio), 5), 10), 8), 0.02, False))), industry))))


debt_cash_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(total_debt), 10), 250) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


return_cash_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ret20 * ts_fill(cash_generation_to_cash_requirements_ratio)), industry))))


alpha = cs_scale(cs_indneut(intraday_signal + cash_assets_signal + debt_cash_signal + return_cash_signal, industry))