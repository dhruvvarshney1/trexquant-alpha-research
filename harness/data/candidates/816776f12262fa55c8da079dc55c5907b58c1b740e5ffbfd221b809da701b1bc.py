vol_rank = cs_rank(volume)
vol_z = ts_zscore(vol_rank, 20)
vol_z_clean = at_nan2zero(vol_z)
signal = - vol_z_clean
alpha = cs_scale(cs_indneut(signal, industry))