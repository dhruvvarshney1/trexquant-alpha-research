# 11. First-hour close-vs-VWAP fade
lookback = 60
dev = (close_price_first_hour - vwap_first_hour) / at_zero2nan(vwap_first_hour)
alpha = cs_scale(cs_indneut(cs_rank(-at_nan2zero(dev)), industry))