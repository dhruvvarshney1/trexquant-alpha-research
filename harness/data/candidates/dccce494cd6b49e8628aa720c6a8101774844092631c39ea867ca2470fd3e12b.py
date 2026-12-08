price_shock  = cs_rank(ts_mean_exp(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20)), 10, 0.1)) - 1.5   # sweep window 5 / 10 / 20
volume_shock = cs_rank(ts_mean_exp(volume / at_zero2nan(ts_mean(volume, 20)), 10, 0.1)) - 1.5
alpha = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))