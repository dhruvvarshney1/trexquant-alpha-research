vol_z = ts_zscore(volume, 20)
vol_z_clean = at_nan2zero(vol_z)
vol_z_lag = ts_delay(vol_z_clean, 1)
signal = - vol_z_lag
signal_ind = cs_indneut(signal, industry)
alpha = cs_scale(signal_ind)