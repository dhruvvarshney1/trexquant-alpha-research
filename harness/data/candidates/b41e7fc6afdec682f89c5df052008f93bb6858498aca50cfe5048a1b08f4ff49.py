price_z = ts_mean(at_signsqrt(ret1 * ret1), 5) / at_zero2nan(ts_std(ret1, 20))
volume_z = ts_mean(volume, 5) / at_zero2nan(ts_mean(volume, 20))
raw = cs_rank(volume_z) - cs_rank(price_z)
alpha = ts_mean_exp(raw, 5, 0.1)