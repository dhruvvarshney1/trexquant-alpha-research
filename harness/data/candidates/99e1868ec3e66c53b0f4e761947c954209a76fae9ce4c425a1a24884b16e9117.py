# Intraday reversal with volatility weight based on price‑change std
first_rank = ts_mean_exp(ts_zscore(cs_rank(return_first_hour)), 3, 0.4)
last_rank  = ts_mean_exp(ts_zscore(cs_rank(return_last_hour)), 3, 0.4)
rev_signal = first_rank - last_rank
# Lag the reversal signal to avoid look‑ahead bias
rev_signal_lag = ts_delay(rev_signal, 1)
vol_norm = rev_signal_lag / (ret1_vix + 1e-12)
# Low‑volatility weight: inverse of 20‑day std of daily price change
daily_ret = ts_diff(close, 1)
vol_20 = ts_std(daily_ret, 20)
vol_20_lag = ts_delay(vol_20, 1)
vol_inv = 1.0 / (vol_20_lag + 1e-6)
# Quality composite
quality1 = cs_rank(earnings_yield)
quality2 = cs_rank(return_on_equity)
quality3 = cs_rank(cash_flow_to_net_income_ratio)
quality = quality1 + quality2 + quality3
quality_z = cs_zscore(quality)
quality_z_lag = ts_delay(quality_z, 1)
# Combine signals
signal = vol_norm * vol_inv * quality_z_lag
# Subindustry neutralize and scale
alpha = cs_scale(cs_indneut(signal, subindustry))