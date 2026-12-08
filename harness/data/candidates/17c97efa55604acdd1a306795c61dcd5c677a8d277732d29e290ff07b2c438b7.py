# Compute intraday reversal signal
rev = return_first_hour - return_last_hour
# Normalize by recent volatility
daily_ret = ts_diff(close, 1)
vol_20 = ts_std(daily_ret, 20)
vol_norm = rev / (vol_20 + 1e-6)
# Cross‑sectional z‑score (single argument)
z = cs_zscore(cs_rank(vol_norm))
# Lag to avoid lookahead
z_lag = ts_delay(z, 1)
# Scale and neutralize
alpha = cs_scale(cs_indneut(z_lag, subindustry))