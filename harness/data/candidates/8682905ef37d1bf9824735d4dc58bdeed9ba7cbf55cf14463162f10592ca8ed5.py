nwc = ts_fill(non_cash_working_capital) / ts_fill(total_assets)
wc = ts_mean_exp(ts_norm(nwc, 126), 21, 0.10)
working_capital = -at_nan2zero(cs_zscore(cs_winsor(wc, 0.02, False)))
cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(working_capital + cash_ratio_signal, industry))