price_shock = cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))) - 0.5
volume_shock = cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - 0.5
raw = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))
change = raw - ts_delay(raw, 1)
alpha = np.where(np.abs(change) < 0.05, ts_delay(raw, 1), raw)