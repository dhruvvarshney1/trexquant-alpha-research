idio = ret1 - ret1_spx
mom = ts_sum(idio, 63) - ts_sum(idio, 21)
vol = ts_std(idio, 63)
micro = cs_zscore(ts_mean(return_last_hour - return_first_hour, 10))
signal = mom * at_nan2zero(micro) / (at_zero2nan(vol) + 1e-6)
alpha = cs_scale(cs_indneut(cs_rank(signal), industry))