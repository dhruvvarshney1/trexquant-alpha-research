quality1 = cs_rank(earnings_yield)
quality2 = cs_rank(return_on_equity)
quality3 = cs_rank(cash_flow_to_net_income_ratio)
quality = quality1 + quality2 + quality3
quality_z = cs_zscore(quality)

# Low‑volatility weight (inverse of 20‑day STD of close)
vol = ts_std(close, 20)
vol_inv = 1.0 / (vol + 1e-6)

# 3‑day pre‑earnings event mask (days -3, -2, -1 relative to announcement)
event_mask = (trading_days_until_next_earnings_announcement >= 1) & (trading_days_until_next_earnings_announcement <= 3)

signal = quality_z * vol_inv * event_mask
alpha = cs_scale(cs_indneut(signal, subindustry))