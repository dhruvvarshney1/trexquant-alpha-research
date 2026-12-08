short_ret = ts_delay(ret1, 1)
med_ret = ts_delay(ret10, 1)
momrev_raw = short_ret - med_ret
momrev_z = at_nan2zero(ts_zscore(momrev_raw, 20))

vol_daily = ts_std(ts_delay(ret1, 1), 20)
vol_daily = at_nan2zero(vol_daily)
vol_daily = vol_daily + 1e-6

signal_raw = - momrev_z / vol_daily
signal_clean = at_nan2zero(signal_raw)
ranked = cs_rank(signal_clean)
z = cs_zscore(ranked)
signal_ind = cs_indneut(z, industry)
alpha = cs_scale(signal_ind)