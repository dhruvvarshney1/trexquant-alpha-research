hl_ratio = np.log(high / at_zero2nan(low))
intraday_var = ts_mean(hl_ratio * hl_ratio, 20) / (4.0 * np.log(2.0))
close_return = np.log(close / at_zero2nan(ts_delay(close, 1)))
slow_std = ts_std(close_return, 20)
slow_var = slow_std * slow_std
vol_dislocation = intraday_var / at_zero2nan(slow_var)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(vol_dislocation, 0.01, True))), industry))