typical_price = (high + low + close) / 3.0
volume_rank = cs_rank(volume)
price_rank = cs_rank(typical_price)
corr_signal = ts_corr_binary(volume_rank, price_rank, 5)
alpha = -ts_mean(cs_rank(corr_signal), 5)