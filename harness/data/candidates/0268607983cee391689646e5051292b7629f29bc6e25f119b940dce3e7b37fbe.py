event_lag = ts_delay(trading_days_until_next_earnings_announcement, 1)
event_mean = ts_mean(event_lag, 20)
event_std = ts_std(event_lag, 20)
event_z = (event_lag - event_mean) / (event_std + 1e-12)
event_z = replace_nan(event_z)
event_z = -event_z

intraday_vol = ts_std(ts_delay(return_first_hour, 1), 20)
intraday_vol = replace_nan(intraday_vol)

signal_raw = event_z / (intraday_vol + 1e-12)
signal_raw = replace_nan(signal_raw)

volume_lag = ts_delay(volume, 1)
volume_z = ts_zscore(volume_lag, 20)
volume_z = replace_nan(volume_z)

cond = signal_raw * volume_z
cond = replace_nan(cond)

ranked = cs_rank(cond)
z = cs_zscore(ranked)
signal_ind = cs_indneut(z, industry)
alpha = cs_scale(signal_ind)