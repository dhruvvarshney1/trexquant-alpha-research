rev_signal = ts_mean(cs_zscore(cs_rank(return_first_hour)), 3) - ts_mean(cs_zscore(cs_rank(return_last_hour)), 3)
vol_norm = rev_signal / (ret1_vix + 1e-12)
mom_rank = cs_rank(ret5)
mom_z = ts_zscore(mom_rank)
mom_z_lag = ts_delay(mom_z, 1)
signal = vol_norm * mom_z_lag
alpha = cs_scale(cs_indneut(signal, subindustry))