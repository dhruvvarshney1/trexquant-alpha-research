lookback = 60
prev  = at_zero2nan(ts_delay(close, 1))
vol = at_zero2nan(ts_std(ret1, lookback))
gap = ((open - prev) / prev) / vol
alpha = cs_scale(cs_indneut(cs_rank(-ts_mean(gap, 3)), industry))