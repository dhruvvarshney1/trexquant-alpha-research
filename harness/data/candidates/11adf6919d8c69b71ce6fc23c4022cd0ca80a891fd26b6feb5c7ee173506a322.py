vol_stock = ts_std(ret1,20)
vol_spx = ts_std(ret1_spx,20)
vol_ratio = vol_stock / (vol_spx + 1e-12)
vol_ratio_lag = ts_delay(vol_ratio,1)
signal = - vol_ratio_lag
signal = at_nan2zero(signal)
alpha = cs_scale(cs_indneut(signal, industry))