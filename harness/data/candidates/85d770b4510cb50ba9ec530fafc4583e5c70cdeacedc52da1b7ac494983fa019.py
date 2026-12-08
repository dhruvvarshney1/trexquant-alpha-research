liquidity_ratio = volume_last_hour / at_zero2nan(ts_mean(volume_first_hour, 20))
morning_trend = return_first_hour
squeeze_factor = morning_trend * (1.0 - liquidity_ratio)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(squeeze_factor, 0.02, True))), industry))