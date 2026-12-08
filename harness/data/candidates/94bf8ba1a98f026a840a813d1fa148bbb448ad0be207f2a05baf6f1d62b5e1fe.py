# 1. Earnings Signal with Linear Decay Smoothing
earnings_signal = ts_decay_linear(ts_norm(ts_fill(earnings_yield), 126), 21)


# 2. Cash Signal with Smoothed Interaction
cash_raw = cash_and_investments_to_current_assets_pct
cash_signal = ts_decay_linear(ts_norm(cash_raw, 126), 42) * cash_raw


# 3. Combine using Z-Scores
combined = cs_zscore(earnings_signal) + 0.5 * cs_zscore(cash_signal)
combined = cs_indneut(combined, industry)
combined = at_nan2zero(combined)


alpha = cs_scale(combined)