r = close / at_zero2nan(ts_delay(close, 1)) - 1.0
basket_ret = r - cs_indneut(r, subindustry)
rel_ret = cs_indneut(r, subindustry)
comove = ts_corr_binary(r, basket_ret, 60)
spread_z = ts_zscore(ts_sum(rel_ret, 10), 120)
signal = -spread_z * (cs_rank(comove) - 1.0)
alpha = cs_scale(cs_indneut(ts_mean_exp(cs_rank(signal), 5, 0.40), subindustry))