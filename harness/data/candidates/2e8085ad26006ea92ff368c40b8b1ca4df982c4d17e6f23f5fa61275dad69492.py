working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cr = ts_mean_exp(ts_fill(cash_ratio), 42, 0.10)
cr_dev = ts_norm(cr, 126)
cash_ratio_signal = at_nan2zero(cs_zscore(cs_winsor(cr_dev, 0.02, False)))


alpha = cs_scale(cs_indneut(working_capital + cash_ratio_signal, industry))