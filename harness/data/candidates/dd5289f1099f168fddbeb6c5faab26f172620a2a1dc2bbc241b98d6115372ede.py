volume_shock = cs_rank(ts_mean_exp(ts_zscore(volume, 50), 20, 0.1)) - 1.5
price_shock  = cs_rank(ts_mean_exp(np.abs(ret1) / at_zero2nan(ts_std(ret1, 60)), 10, 0.1)) - 1.5
raw   = at_nan2zero(volume_shock) - at_nan2zero(price_shock)
alpha = at_zero2nan(cs_scale(cs_indneut(raw, industry)))