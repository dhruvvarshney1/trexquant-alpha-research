typical_price = (high + low + close) / 3.0
rel_volume = cs_rank(volume)
rel_price = cs_rank(typical_price)
co_movement = ts_corr_binary(rel_volume, rel_price, 5)
smoothed = ts_mean_exp(co_movement, 10, 0.2)
alpha = cs_scale(cs_indneut(cs_rank(-smoothed), industry))