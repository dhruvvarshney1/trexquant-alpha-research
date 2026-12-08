lookback = 100
rng = (high - low) / at_zero2nan(close)
ratio = ts_mean(rng, 60) / at_zero2nan(ts_mean(rng, 10))
alpha = cs_scale(cs_indneut(cs_rank(ratio), industry))