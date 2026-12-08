price_z = np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))
volume_z = volume / at_zero2nan(ts_mean(volume, 20))
shock_fast = cs_rank(ts_mean(volume_z, 3)) - cs_rank(ts_mean(price_z, 3))
shock_slow = cs_rank(ts_mean(volume_z, 15)) - cs_rank(ts_mean(price_z, 15))
raw = 0.5 * shock_fast + 0.5 * shock_slow
alpha = ts_mean_exp(raw, 10, 0.1)