liquidity_factor = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_and_equivalents_to_total_liabilities_pct), 21, 0.10), 42), 126), 63) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 0.02, False))), industry))))


intraday_quality = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 5, 0.40), 5, 0.40) * (return_last_hour * at_signlog(skew_return_first_hour + std_dev_return_last_hour)), 15, 0.13), 0.02, False))), industry))))


cashflow_momentum = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ret20 * ts_fill(cash_generation_to_cash_requirements_ratio)), industry))))


trading_activity = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour - return_last_hour, 3, 0.50), 5, 0.40) * (return_last_hour * at_signlog(number_of_trades_last_hour / at_zero2nan(number_of_trades_first_hour))), 15, 0.13)), industry))))


alpha = cs_scale(cs_indneut(liquidity_factor + intraday_quality + cashflow_momentum + trading_activity, industry))