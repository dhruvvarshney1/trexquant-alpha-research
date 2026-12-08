prev = at_zero2nan(ts_delay(close, 1))
gap = (open - prev) / prev
gv = at_zero2nan(ts_std(gap, 20))
g = np.clip(gap / gv, -3, 3)
alpha = cs_scale(cs_indneut(cs_rank(-ts_decay_linear(g, 5)), industry))