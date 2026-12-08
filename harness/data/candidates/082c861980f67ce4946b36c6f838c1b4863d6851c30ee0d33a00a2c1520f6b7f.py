operating_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_fill(operating_income_growth)) / at_zero2nan(ts_fill(inventory_to_total_assets_ratio)), 0.02, False))), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10)), 42)), industry))))


earnings_factor = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_fill(earnings_yield), 126)), industry))))


intraday_factor = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(at_signlog(ts_rank(return_first_hour, 250) * return_last_hour), 8, 0.25)), industry))))


volatility_factor = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_delay(ts_max((high - low) / at_zero2nan(close), 250), 10)) / at_zero2nan(ts_fill(inventory_to_total_assets_ratio)), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(ts_mean(operating_cash + earnings_factor + intraday_factor + volatility_factor, 3), industry))