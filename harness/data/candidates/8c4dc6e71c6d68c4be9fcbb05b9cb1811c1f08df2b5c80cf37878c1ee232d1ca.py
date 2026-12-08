gap = (close_price_last_hour - vwap_last_hour) / at_zero2nan(vwap_last_hour)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-gap, 0.02, True))) * cs_rank(abs(return_last_hour)),industry))