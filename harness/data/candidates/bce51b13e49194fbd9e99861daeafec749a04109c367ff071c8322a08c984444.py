countdown = trading_days_until_next_earnings_announcement
prox = -countdown
ret_lag = ts_delay(ret5, 1)
ret_z = ts_zscore(ret_lag, 20)
raw = prox * ret_z
raw = at_nan2zero(raw)
signal_lag = ts_delay(raw, 1)
alpha = cs_scale(cs_indneut(signal_lag, industry))