asset_cash_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(asset_to_equity_ratio), 250) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


cash_debt_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * (at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-1.0 * at_signlog(ts_zscore(ts_fill(net_income), 15)), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))), industry))))


intraday_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13) * (return_first_hour * return_last_hour), 15, 0.13), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(ts_mean(asset_cash_signal + cash_debt_signal + intraday_signal, 3), industry))