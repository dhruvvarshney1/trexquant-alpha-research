prev = at_zero2nan(ts_delay(close, 1))
gap = (open - prev) / prev
gv = at_zero2nan(ts_delay(ts_std(gap, 40), 1))
g = np.clip(gap / gv, -3, 3)


score = -ts_decay_linear(g, 3)


alpha = cs_scale(cs_indneut(np.clip(score, -2, 2), industry))