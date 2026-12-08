lookback = 520
y1 = ts_delay(ret20, 232)    # return over the coming 20-day window, one year ago
y2 = ts_delay(ret20, 484)    # ...two years ago
seas  = at_zero2nan(at_nan2zero(y1) + at_nan2zero(y2))
alpha = cs_scale(cs_indneut(cs_rank(seas), industry))