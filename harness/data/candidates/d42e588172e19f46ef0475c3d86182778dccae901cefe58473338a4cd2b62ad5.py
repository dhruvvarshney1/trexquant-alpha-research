def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))


prev = at_zero2nan(ts_delay(close, 1))
gap = (open - prev) / prev
gapz = np.clip(gap / at_zero2nan(ts_std(gap, 20)), -3, 3)
intra = (close - open) / open
izs = intra / at_zero2nan(ts_std(intra, 20))


gv = at_zero2nan(ts_delay(ts_std(gap, 40), 1))
g  = np.clip(gap / gv, -3, 3)
i  = np.clip(izs, -3, 3)


alpha = finish(-ts_decay_linear(g, 5))