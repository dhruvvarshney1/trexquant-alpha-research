lookback = 60
prev  = at_zero2nan(ts_delay(close, 1))
gap   = ((open - prev) / prev) / at_zero2nan(ts_std(ret1, 20))
alpha = cs_scale(cs_indneut(cs_rank(-ts_sum(gap, 3)), industry))