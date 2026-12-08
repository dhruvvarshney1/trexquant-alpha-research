price_shock  = cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20)))
volume_shock = cs_rank(volume / at_zero2nan(ts_mean(volume, 20)))
raw   = at_nan2zero(volume_shock) - at_nan2zero(price_shock)
alpha = at_zero2nan(ts_mean_exp(raw, 10, 0.1))                                  # sweep 5 / 10 / 20