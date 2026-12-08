price_vol = ts_mean_exp(ts_std(ret1, 20), 5, 0.2)
price_shock = cs_rank(np.abs(ret1) / at_zero2nan(price_vol)) - 0.5
volume_shock = cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - 0.5
raw = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))
alpha = raw