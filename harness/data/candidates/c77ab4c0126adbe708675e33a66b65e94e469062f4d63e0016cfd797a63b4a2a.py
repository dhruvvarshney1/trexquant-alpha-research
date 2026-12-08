disloc = -at_nan2zero((close_price_last_hour - vwap_last_hour) / at_zero2nan(vwap_last_hour))
info = at_nan2zero(information_ratio_first_hour) - at_nan2zero(information_ratio_last_hour)
combined = at_zero2nan(at_nan2zero(cs_zscore(disloc)) + at_nan2zero(cs_zscore(info)))
alpha = cs_scale(cs_indneut(cs_rank(combined), industry))