typical_price = (high + low + close) / 3.0
co_movement = ts_corr_binary(cs_rank(volume), cs_rank(typical_price), 5)
recent = ts_rank(co_movement, 20)
smoothed = ts_mean_exp(recent, 10, 0.2)
alpha = cs_scale(cs_indneut(cs_rank(-smoothed), industry))