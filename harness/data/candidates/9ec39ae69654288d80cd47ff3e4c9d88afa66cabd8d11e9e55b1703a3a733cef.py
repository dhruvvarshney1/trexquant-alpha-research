# 1. Working Capital Signal (Properly filled before time-series operations)
wc_raw = ts_fill(non_cash_working_capital)
wc_signal = -cs_zscore(wc_raw - ts_mean(wc_raw, 63))


# 2. Cash Ratio Signal (Cleaned nested operations)
cash_raw = ts_fill(cash_ratio) - ts_fill(cash_and_investments_to_current_assets_pct)
cash_smoothed = ts_mean_exp(ts_norm(cash_raw, 126), 21, 0.10)
cash_signal = cs_zscore(cs_winsor(cash_smoothed, 0.02, False))


# 3. Mandated Combination Syntax
combined = at_zero2nan(at_nan2zero(wc_signal) + at_nan2zero(cash_signal))
alpha = cs_scale(cs_indneut(combined, industry))