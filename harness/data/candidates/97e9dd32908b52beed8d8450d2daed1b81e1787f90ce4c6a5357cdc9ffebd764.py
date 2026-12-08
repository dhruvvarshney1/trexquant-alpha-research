vol = ts_std(ret1, 20)
vol_lag = ts_delay(vol, 1)
vol_adj = vol_lag + 1e-12
ret_z = cs_zscore(ret1)
signal = ts_delay(-ret_z * vol_adj, 1)
alpha = cs_scale(cs_indneut(signal, industry))