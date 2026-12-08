working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


raw = ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126)- ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)


sig = at_nan2zero(cs_zscore(cs_winsor(raw, 0.02, False)))
sig = ts_mean_exp(sig, 40, 0.1)          # sweep 10 / 20 / 40
alpha = cs_scale(cs_indneut(sig, industry))