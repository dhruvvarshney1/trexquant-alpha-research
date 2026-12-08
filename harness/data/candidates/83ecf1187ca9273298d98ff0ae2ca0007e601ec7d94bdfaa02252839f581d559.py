short_ret = ts_delay(ret1, 1)
med_ret = ts_delay(ret10, 1)
momrev_raw = short_ret - med_ret
momrev_z = at_nan2zero(ts_zscore(momrev_raw, 20))

ret_fh = return_first_hour
ret_fh_lag = ts_delay(ret_fh, 1)
vol_fh = ts_std(ts_delay(ret_fh, 1), 20)
vol_fh = at_nan2zero(vol_fh)
vol_fh = vol_fh + 1e-6
ret_fh_vol_adj = ret_fh_lag / vol_fh
ret_fh_vol_adj = at_nan2zero(ret_fh_vol_adj)

signal_raw = - ret_fh_vol_adj * momrev_z
signal_clean = at_nan2zero(signal_raw)
ranked = cs_rank(signal_clean)
z = cs_zscore(ranked)
signal_ind = cs_indneut(z, industry)
alpha = cs_scale(signal_ind)