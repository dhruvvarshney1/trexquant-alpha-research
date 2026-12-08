lookback = 120
prev  = at_zero2nan(ts_delay(close, 1))
gap   = (open - prev) / prev
gapz  = np.clip(gap / at_zero2nan(ts_std(gap, 20)), -3, 3)
intra = (close - open) / open
izs   = intra / at_zero2nan(ts_std(intra, 20))


fill  = -gapz * izs
alpha = cs_scale(cs_indneut(cs_rank(-ts_decay_linear(gapz, 5) * ts_rank(fill, 10)), industry))