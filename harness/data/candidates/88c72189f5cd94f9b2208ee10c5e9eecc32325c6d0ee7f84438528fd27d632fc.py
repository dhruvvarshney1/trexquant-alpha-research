prox = -cs_rank(trading_days_until_next_earnings_announcement)
liq = ts_mean(volume_first_hour, 20)
ret_liq_adj = ret5 / (liq + 1e-12)
ret_z = ts_zscore(ret_liq_adj, 20)
signal = prox * ret_z
signal = at_nan2zero(signal)
alpha = cs_scale(cs_indneut(signal, sector))