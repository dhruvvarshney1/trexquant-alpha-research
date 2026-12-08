intraday_ret = return_first_hour
intraday_ret_z = ts_zscore(intraday_ret, 20)
intraday_ret_z = at_nan2zero(intraday_ret_z)

vol_lag = ts_delay(volume, 1)
vol_z = ts_zscore(vol_lag, 20)
vol_z = at_nan2zero(vol_z)

signal_raw = intraday_ret_z * vol_z
signal_clean = at_nan2zero(signal_raw)
ranked = cs_rank(signal_clean)
z = cs_zscore(ranked)
signal_ind = cs_indneut(z, sector)
alpha = cs_scale(signal_ind)