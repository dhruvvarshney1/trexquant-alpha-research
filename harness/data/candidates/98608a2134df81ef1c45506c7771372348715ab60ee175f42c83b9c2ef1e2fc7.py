rel_volume = ts_rank(volume, 10)
rel_price  = ts_rank((high + low + close) / 3.0, 10)
co = ts_corr_binary(rel_volume, rel_price, 10)
sig = ts_mean_exp(co, 5, 0.3)
alpha = cs_scale(cs_indneut(cs_rank(-sig), industry))
# lookback = 300