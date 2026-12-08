vol = ts_std(ts_delay(ret1,1),20)
ret_lag = ts_delay(ret1,1)
signal_raw = - ret_lag * vol
signal_clean = at_nan2zero(signal_raw)
ranked = cs_rank(signal_clean)
z = cs_zscore(ranked)
signal_ind = cs_indneut(z, industry)
alpha = cs_scale(signal_ind)