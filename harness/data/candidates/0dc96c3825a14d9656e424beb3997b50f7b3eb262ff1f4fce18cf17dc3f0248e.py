typical_price = (high + low + close) / 3.0
co_movement = ts_corr_binary(cs_rank(volume), cs_rank(typical_price), 10)
normed = ts_zscore(co_movement, 60)
smoothed = ts_mean_exp(normed, 20, 0.1)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-smoothed, 0.02, False))), industry))