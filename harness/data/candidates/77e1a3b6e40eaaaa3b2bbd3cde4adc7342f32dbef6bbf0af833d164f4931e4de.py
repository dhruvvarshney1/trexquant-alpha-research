working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


raw = ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126)- ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)


raw2 = ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126)- ts_fill(cash_and_investments_to_current_assets_pct), 21)
sig = ts_mean_exp(raw2, 10, 0.1)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(sig, 0.02, False))), industry))