# Low‑Volatility Quality Intraday Reversal (Industry Neutral) – 20‑Day Close Volatility Weight
# 1. Compute intraday first‑hour and last‑hour ranks
first_rank = ts_mean_exp(ts_zscore(cs_rank(return_first_hour)), 3, 0.4)
last_rank  = ts_mean_exp(ts_zscore(cs_rank(return_last_hour)), 3, 0.4)
rev_signal = first_rank - last_rank
# 2. Create a low‑volatility weight (inverse of 20‑day std of close)
vol = ts_std(close, 20)
vol_inv = 1.0 / (vol + 1e-6)
# 3. Build a quality composite: earnings yield + ROE + cash‑flow‑to‑income
quality1 = cs_rank(earnings_yield)
quality2 = cs_rank(return_on_equity)
quality3 = cs_rank(cash_flow_to_net_income_ratio)
quality = quality1 + quality2 + quality3
quality_z = cs_zscore(quality)
# 4. Combine signals
signal = rev_signal * vol_inv * quality_z
# 5. Industry neutralize and scale
alpha = cs_scale(cs_indneut(signal, industry))