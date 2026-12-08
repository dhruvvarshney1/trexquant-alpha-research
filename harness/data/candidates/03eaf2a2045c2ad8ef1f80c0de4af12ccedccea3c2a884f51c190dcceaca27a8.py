earnings_yield_lag = ts_delay(earnings_yield, 1)
fund_mean = ts_mean(earnings_yield_lag, 20)
fund_std = ts_std(earnings_yield_lag, 20)
fund_z = (earnings_yield_lag - fund_mean) / (fund_std + 1e-12)
fund_z = at_nan2zero(fund_z)

daily_vol = ts_std(ts_delay(ret1, 1), 60)
daily_vol = at_nan2zero(daily_vol)

signal_raw = fund_z / (daily_vol + 1e-12)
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