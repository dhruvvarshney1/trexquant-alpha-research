prev = at_zero2nan(ts_delay(close, 1))
gap = (open - prev) / prev
gv = at_zero2nan(ts_delay(ts_std(gap, 40), 1))
g = np.clip(gap / gv, -3, 3)
g_pre = ts_delay(g, 1)
alpha = cs_scale(cs_indneut(cs_rank(-ts_decay_linear(g_pre, 3)), industry))