# 1. Earnings Signal
earnings_signal = ts_norm(ts_fill(earnings_yield), 252)


# 2. Cash Signal (Longer lookback, remove redundant ts_norm loops)
cash_signal = ts_mean(cash_and_investments_to_current_assets_pct, 126)
cash_signal = ts_norm(cash_signal, 126)
cash_signal = cash_signal * cash_and_investments_to_current_assets_pct


# 3. Clean Combined Pipeline
combined = cs_rank(earnings_signal) + cs_rank(cash_signal)
combined = cs_indneut(combined, industry)
combined = at_nan2zero(combined)


alpha = cs_scale(combined)


# earnings_signal = ts_norm(ts_fill(earnings_yield), 126)
# earnings_signal = cs_rank(earnings_signal)
# earnings_signal = cs_indneut(earnings_signal, industry)
# earnings_signal = cs_scale(earnings_signal)
# earnings_signal = cs_zscore(earnings_signal)
# earnings_signal = at_nan2zero(earnings_signal)
# alpha = cs_scale(combined)