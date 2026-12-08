# Volatility expansion ratio: closing hour vol vs opening hour vol, normalized by 20d daily vol
vol_expansion = (std_dev_return_last_hour / at_zero2nan(std_dev_return_first_hour + 1e-6)) / at_zero2nan(ts_std(ret1, 20))


# Reversal signal: fade EOD return, weighted by volatility expansion intensity
raw_signal = -return_last_hour * at_nan2zero(vol_expansion)


# Raw intraday signal: winsorize, subindustry-neutralize, and z-score scale (no EMA smoothing)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(raw_signal, 0.02, False))), subindustry))