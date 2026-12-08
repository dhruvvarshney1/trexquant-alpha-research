# 1. Working Capital Signal (Smoothed and Ranked)
wc_signal = cs_rank(-ts_norm(ts_fill(non_cash_working_capital), 252))


# 2. Cash Signal (Smoothed and Ranked)
cash_raw = ts_fill(cash_ratio) - ts_fill(cash_and_investments_to_current_assets_pct)
cash_signal = cs_rank(ts_mean_exp(ts_norm(cash_raw, 252), 42, 0.10))


# 3. Mandated Combination Syntax
combined = at_zero2nan(at_nan2zero(wc_signal) + at_nan2zero(cash_signal))
alpha = cs_scale(cs_indneut(combined, industry))