shares_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_std(ts_fill(shsout), 126)), industry))))


cash_debt_mix = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * (at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-1.0 * at_signlog(ts_zscore(ts_fill(net_income), 15)), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))), industry))))


earnings_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_fill(operating_income)) / at_zero2nan(ts_fill(trailing_12_month_diluted_eps)), 0.02, False))), industry))))


debt_intraday = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(total_debt), 21), 8), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 3, 0.50), 15, 0.13) * (return_first_hour * return_last_hour), 15, 0.13), 0.02, False))), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(total_debt), 42), 42)), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * cs_rank(volume / at_zero2nan(ts_fill(shsout))), industry)))), industry))))


combo = shares_signal + cash_debt_mix + earnings_signal + debt_intraday
alpha = cs_scale(cs_indneut(ts_mean_exp(combo, 5, 0.3), industry))