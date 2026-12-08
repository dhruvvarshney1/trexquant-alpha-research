event_raw = trading_days_until_next_earnings_announcement

event_z = ts_zscore(event_raw, 20)
event_z = at_nan2zero(event_z)
event_z = -event_z

vol_lag = ts_delay(volume, 1)
vol_z = ts_zscore(vol_lag, 20)
vol_z = at_nan2zero(vol_z)

signal_raw = event_z * vol_z
signal_clean = at_nan2zero(signal_raw)
ranked = cs_rank(signal_clean)
z = cs_zscore(ranked)
signal_ind = cs_indneut(z, sector)
alpha = cs_scale(signal_ind)