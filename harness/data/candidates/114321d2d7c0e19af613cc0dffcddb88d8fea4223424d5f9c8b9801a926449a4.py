equity_quality = ts_fill(free_cash_flow) / at_zero2nan(ts_fill(total_assets))
quality_smooth = ts_mean_exp(ts_norm(equity_quality, 90), 20, 0.1)


macro_regime = ts_diff(close_vix, 21)
regime_sign = np.where(macro_regime >= 0, 1.0, -1.0)


raw_signal = at_nan2zero(cs_zscore(quality_smooth)) * regime_sign
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(raw_signal)), industry))