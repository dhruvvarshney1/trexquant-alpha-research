vol_base  = ts_delay(ts_std(ret1, 60), 1)
vlm_base  = ts_delay(ts_mean(volume, 60), 1)
price_shock  = cs_rank(ts_mean_exp(np.abs(ret1) / at_zero2nan(vol_base), 10, 0.1)) - 1.5
volume_shock = cs_rank(ts_mean_exp(volume / at_zero2nan(vlm_base), 10, 0.1)) - 1.5
alpha = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))