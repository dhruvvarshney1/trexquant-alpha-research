typical_price = (high + low + close) / 3.0
volume_rank = cs_rank(volume)
price_rank = cs_rank(typical_price)
corr_signal = ts_corr_binary(volume_rank, price_rank, 5)
smoothed_corr = ts_mean_exp(corr_signal, 10, 0.1)
alpha = -cs_rank(smoothed_corr)