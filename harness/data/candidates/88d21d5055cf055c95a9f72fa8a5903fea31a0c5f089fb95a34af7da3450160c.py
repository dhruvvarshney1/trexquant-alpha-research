# 12. First-hour range-position reversal
lookback = 60
rng = at_zero2nan(high_price_first_hour - low_price_first_hour)
clv = (close_price_first_hour - low_price_first_hour) / rng
alpha = cs_scale(cs_indneut(cs_rank(-at_nan2zero(clv)), industry))