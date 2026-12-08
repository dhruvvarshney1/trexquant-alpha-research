typical_price = (high + low + close) / 3.0
rel_volume = cs_rank(volume)
rel_price = cs_rank(typical_price)


# Shared 5d correlation
co_5d = ts_corr_binary(rel_volume, rel_price, 5)


# Alpha 1
recent_peak = ts_max(cs_rank(co_5d), 5)
alpha1 = -recent_peak


# Alpha 2
co_10d = ts_corr_binary(rel_volume, rel_price, 10)
co_20d = ts_corr_binary(rel_volume, rel_price, 20)


smooth_5d = ts_mean_exp(co_5d, 8, 0.12)
smooth_10d = ts_mean_exp(co_10d, 12, 0.15)
smooth_20d = ts_mean_exp(co_20d, 15, 0.18)


avg_rank = (cs_rank(smooth_5d) +cs_rank(smooth_10d) +cs_rank(smooth_20d)) / 3.0


alpha2 = cs_scale(cs_indneut(at_nan2zero(avg_rank), industry))


# Combine: Alpha 1 + reversed Alpha 2
alpha = alpha1 + (-alpha2)