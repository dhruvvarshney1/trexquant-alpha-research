price_shock = np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))
volume_shock = volume / at_zero2nan(ts_mean(volume, 20))
raw = volume_shock - price_shock
alpha = cs_rank(raw) - 0.5