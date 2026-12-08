# Low‑Volatility Quality Intraday Reversal (Sub‑Industry Neutral) – Close Volatility Weight with Earnings Event Mask
first_rank = ts_mean_exp(ts_zscore(cs_rank(return_first_hour)), 3, 0.4)
last_rank  = ts_mean_exp(ts_zscore(cs_rank(return_last_hour)), 3, 0.4)
rev_signal = first_rank - last_rank
vol_norm = rev_signal / (ret1_vix + 1e-12)
# 20‑day close volatility (no ts_ret used)
vol_20 = ts_std(close, 20)
vol_inv = 1.0 / (vol_20 + 1e-6)
# Quality composite
quality1 = cs_rank(earnings_yield)
quality2 = cs_rank(return_on_equity)
quality3 = cs_rank(cash_flow_to_net_income_ratio)
quality = quality1 + quality2 + quality3
quality_z = cs_zscore(quality)
# 3‑day earnings event mask (days 1‑3 before announcement)
event_mask = (trading_days_until_next_earnings_announcement >= 1) * (trading_days_until_next_earnings_announcement <= 3)
# Lag quality to avoid lookback conflict
quality_z_lag = ts_delay(quality_z, 1)
# Combine signals and apply event mask
signal = vol_norm * vol_inv * quality_z_lag * event_mask
alpha = cs_scale(cs_indneut(signal, subindustry))