countdown = trading_days_until_next_earnings_announcement
rank_cs = cs_rank(countdown)
inv_rank = -rank_cs
ret_z = ts_zscore(ret5, 20)
signal = inv_rank * ret_z
signal = at_nan2zero(signal)
alpha = cs_scale(cs_indneut(signal, industry))