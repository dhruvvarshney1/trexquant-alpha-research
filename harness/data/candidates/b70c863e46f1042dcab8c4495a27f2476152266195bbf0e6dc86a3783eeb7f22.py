# 1. Compute intraday first‑hour and last‑hour rank signals
first_rank = ts_mean_exp(ts_zscore(cs_rank(return_first_hour)), 3, 0.4)
last_rank  = ts_mean_exp(ts_zscore(cs_rank(return_last_hour)), 3, 0.4)
# 2. Difference captures intraday reversal
rev_signal = first_rank - last_rank
# 3. Condition on market volatility
vol_norm = rev_signal / (ret1_vix + 1e-12)
# 4. Low‑volatility weight (inverse 20‑day std of daily returns)
daily_ret = ts_ret(close, 1)
vol_20 = ts_std(daily_ret, 20)
vol_20_lag = ts_delay(vol_20, 1)
vol_inv = 1.0 / (vol_20_lag + 1e-6)
# 5. Quality composite: earnings yield + ROE + cash‑flow‑to‑income
quality1 = cs_rank(earnings_yield)
quality2 = cs_rank(return_on_equity)
quality3 = cs_rank(cash_flow_to_net_income_ratio)
quality = quality1 + quality2 + quality3
quality_z = cs_zscore(quality)
quality_z_lag = ts_delay(quality_z, 1)
# 6. Combine signals
signal = vol_norm * vol_inv * quality_z_lag
# 7. Sub‑industry neutralize and scale across universe
alpha = cs_scale(cs_indneut(signal, subindustry))