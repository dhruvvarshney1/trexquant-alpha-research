event_lag = ts_delay(trading_days_until_next_earnings_announcement, 1)
event_mean = ts_mean(event_lag, 20)
event_std = ts_std(event_lag, 20)
event_z = (event_lag - event_mean) / (event_std + 1e-12)
event_z = at_nan2zero(event_z)
event_z = -event_z

daily_vol = ts_std(ts_delay(ret1, 1), 60)
daily_vol = at_nan2zero(daily_vol)

signal_raw = event_z / (daily_vol + 1e-12)
signal_raw = at_nan2zero(signal_raw)

dollar_volume = volume * close
dollar_volume_lag = ts_delay(dollar_volume, 1)
dollar_volume_z = ts_zscore(dollar_volume_lag, 20)
dollar_volume_z = at_nan2zero(dollar_volume_z)

cond = signal_raw * dollar_volume_z
cond = at_nan2zero(cond)

ranked = cs_rank(cond)
ranked = at_nan2zero(ranked)
z = cs_zscore(ranked)
z = at_nan2zero(z)
signal_ind = cs_indneut(z, industry)
signal_ind = at_nan2zero(signal_ind)
alpha = cs_scale(signal_ind)