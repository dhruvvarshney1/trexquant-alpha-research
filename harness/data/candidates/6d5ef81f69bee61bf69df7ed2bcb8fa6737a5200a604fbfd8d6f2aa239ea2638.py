lookback = 120
prev  = at_zero2nan(ts_delay(close, 1))
gap   = (open - prev) / prev
gapz  = np.clip(gap / at_zero2nan(ts_std(gap, 20)), -3, 3)
intra = (close - open) / open
izs   = intra / at_zero2nan(ts_std(intra, 20))


rgap  = ts_beta_resid(gapz, cs_mean(gapz), 60)
alpha = cs_scale(cs_indneut(cs_rank(-ts_decay_linear(rgap, 5)), industry))