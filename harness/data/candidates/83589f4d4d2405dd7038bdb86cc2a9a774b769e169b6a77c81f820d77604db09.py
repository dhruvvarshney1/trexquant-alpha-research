gap = open / at_zero2nan(ts_delay(close, 1)) - 1.0
intraday = close / at_zero2nan(open) - 1.0
rel_gap = cs_indneut(gap, subindustry)
rel_intra = cs_indneut(intraday, subindustry)
signal = -ts_mean(rel_gap, 3) + 0.5 * ts_mean(rel_intra, 3)
signal_z = signal / at_zero2nan(ts_std(close / at_zero2nan(ts_delay(close, 1)) - 1.0, 60))
alpha = cs_scale(cs_indneut(ts_mean_exp(at_nan2zero(cs_zscore(cs_winsor(signal_z, 0.02, False))), 5, 0.40), subindustry))