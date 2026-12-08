countdown = trading_days_until_next_earnings_announcement

event_raw = 20 - countdown

event_winsor = cs_winsor(event_raw, 0, 20)

event_z = ts_zscore(event_winsor, 20)

ret_lag = ts_delay(ret1, 1)

signal_raw = - ret_lag * event_z

signal_clean = at_nan2zero(signal_raw)

ranked = cs_rank(signal_clean)

z = cs_zscore(ranked)

signal_ind = cs_indneut(z, industry)

alpha = cs_scale(signal_ind)