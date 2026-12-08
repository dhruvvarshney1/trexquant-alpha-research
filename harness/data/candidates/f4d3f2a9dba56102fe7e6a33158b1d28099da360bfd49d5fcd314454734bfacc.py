typical_price = (high + low + close) / 3.0
co_movement = ts_corr_binary(cs_rank(volume), cs_rank(typical_price), 10)
raw = ts_norm(co_movement, 60)
smoothed = ts_mean_exp(raw, 15, 0.15)
alpha = cs_scale(cs_indneut(cs_rank(-smoothed), industry))