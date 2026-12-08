first_rank = ts_mean_exp(ts_zscore(cs_rank(return_first_hour), 20), 3, 0.4)
last_rank  = ts_mean_exp(ts_zscore(cs_rank(return_last_hour), 20), 3, 0.4)
rev_signal = first_rank - last_rank
vol_norm = rev_signal / (ret1_vix + 1e-12)
daily_ret = ts_diff(close, 1)
vol_20 = ts_std(daily_ret, 20)
vol_20_lag = ts_delay(vol_20, 1)
vol_inv = 1.0 / (vol_20_lag + 1e-6)
quality1 = cs_rank(earnings_yield)
quality2 = cs_rank(return_on_equity)
quality3 = cs_rank(cash_flow_to_net_income_ratio)
quality = quality1 + quality2 + quality3
quality_z = cs_zscore(quality, 20)
quality_z_lag = ts_delay(quality_z, 1)
event_mask = (trading_days_until_next_earnings_announcement >= 1) & (trading_days_until_next_earnings_announcement <= 3)
signal = vol_norm * vol_inv * quality_z_lag * event_mask
alpha = cs_scale(cs_indneut(signal, subindustry))