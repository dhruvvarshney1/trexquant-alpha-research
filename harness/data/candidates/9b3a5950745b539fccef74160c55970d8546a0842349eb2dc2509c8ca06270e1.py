vwap = (high + low + close) / 3.0
r_corr = ts_corr_binary(cs_rank(volume), cs_rank(vwap), 5)
alpha = 1.0 * ((-1) * ts_max(cs_rank(r_corr), 5))