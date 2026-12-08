price_shock  = cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))) - 1.5
volume_shock = cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - 1.5
alpha        = volume_shock - price_shock