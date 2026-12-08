countdown = trading_days_until_next_earnings_announcement
rank_cs = cs_rank(countdown)
ret_z = ts_zscore(ret1, 10)
signal = rank_cs * ret_z
signal = at_nan2zero(signal)
signal_ind = cs_indneut(signal, industry)
alpha = cs_scale(signal_ind)