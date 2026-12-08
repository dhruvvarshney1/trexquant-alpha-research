# 13. Last-hour range-position reversal
lookback = 60
rng = at_zero2nan(high_price_last_hour - low_price_last_hour)
clv = (close_price_last_hour - low_price_last_hour) / rng
alpha = cs_scale(cs_indneut(cs_rank(-at_nan2zero(clv)), industry))