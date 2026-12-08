nwc = ts_fill(non_cash_working_capital) / ts_fill(total_assets)
wc = ts_mean_exp(ts_norm(nwc, 126), 21, 0.10)
working_capital = -at_nan2zero(cs_zscore(cs_winsor(wc, 0.02, False)))


cr = ts_mean_exp(ts_fill(cash_ratio), 42, 0.10)
cr_dev = ts_norm(cr, 126)
cash_ratio_signal = at_nan2zero(cs_zscore(cs_winsor(cr_dev, 0.02, False)))


wc_r = cs_rank(wc)
cr_r = cs_rank(cr_dev)
combo = at_zero2nan(at_nan2zero(wc_r * -1) + at_nan2zero(cr_r))
alpha = cs_scale(cs_indneut(combo, industry))