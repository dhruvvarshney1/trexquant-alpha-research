idio_ret = ret1 - ret1_spx
residual_move = ts_sum(idio_ret, 3)
dollar_volume = close * volume
volume_shock = ts_mean(dollar_volume, 3) / at_zero2nan(ts_mean(ts_delay(dollar_volume, 3), 20))
raw = -cs_zscore(residual_move) * (cs_rank(volume_shock) - 1.5)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(raw, 0.02, False))), industry))