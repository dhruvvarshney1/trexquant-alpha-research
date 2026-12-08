earnings_signal = ts_norm(ts_fill(earnings_yield), 126)
earnings_signal = cs_rank(earnings_signal)
earnings_signal = cs_indneut(earnings_signal, industry)
earnings_signal = cs_scale(earnings_signal)
earnings_signal = cs_zscore(earnings_signal)
earnings_signal = at_nan2zero(earnings_signal)


cash_signal = ts_mean(cash_and_investments_to_current_assets_pct, 42)
cash_signal = ts_norm(cash_signal, 126)
cash_signal = ts_norm(cash_signal, 5)
cash_signal = ts_norm(cash_signal, 5)
cash_signal = cash_signal * cash_and_investments_to_current_assets_pct
cash_signal = ts_norm(cash_signal, 10)
cash_signal = cs_rank(cash_signal)
cash_signal = cs_indneut(cash_signal, industry)
cash_signal = cs_scale(cash_signal)
cash_signal = cs_zscore(cash_signal)
cash_signal = at_nan2zero(cash_signal)


combined = earnings_signal + cash_signal
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)