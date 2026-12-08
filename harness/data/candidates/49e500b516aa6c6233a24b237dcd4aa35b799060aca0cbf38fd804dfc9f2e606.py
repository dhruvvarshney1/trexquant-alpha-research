mom = ts_rank(ret1, 5)
rev = -mom
vol = ts_std(volume, 20)
vol_lag = ts_delay(vol, 1)
vol_adj = 1.0 / (vol_lag + 1e-12)
signal = rev * vol_adj
alpha = cs_scale(cs_indneut(signal, industry))