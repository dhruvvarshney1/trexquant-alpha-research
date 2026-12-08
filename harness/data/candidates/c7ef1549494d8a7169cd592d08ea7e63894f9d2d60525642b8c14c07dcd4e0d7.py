days = trading_days_until_next_earnings_announcement
event_weight = at_zero2nan(np.exp(-((days - 5.0) ** 2) / (2 * 3.0 ** 2)))


idio_ret = ret1 - ret1_spx
idio_vol = at_zero2nan(ts_std(idio_ret, 63))


pre_event_drift = ts_sum(idio_ret, 10) / idio_vol
persistence_signal = cs_zscore(cs_indneut(cs_winsor(pre_event_drift, 0.02, True), industry))


alpha = event_weight * persistence_signal