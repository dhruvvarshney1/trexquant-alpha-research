price_shock  = cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 60)))
volume_shock = cs_rank(ts_mean_exp(ts_norm(volume, 50), 20, 0.1))
alpha = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))                                 # sweep 5 / 10 / 20