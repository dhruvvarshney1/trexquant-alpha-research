price_shock = cs_rank(at_signsqrt(ret1 * ret1) / at_zero2nan(ts_std(ret1, 20))) - 0.5
volume_shock = cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - 0.5


raw = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))
alpha = ts_mean_exp(raw, 10, 0.1)