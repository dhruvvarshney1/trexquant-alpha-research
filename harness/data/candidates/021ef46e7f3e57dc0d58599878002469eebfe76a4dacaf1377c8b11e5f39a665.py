days = trading_days_until_next_earnings_announcement


# 1. Shift the peak closer to the event (from 5.0 down to 2.0 days)
event_weight = at_zero2nan(np.exp(-((days - 2.0) ** 2) / (2 * 2.0 ** 2)))


idio_ret = ret1 - ret1_spx
idio_vol = at_zero2nan(ts_std(idio_ret, 63))


# 2. Normalize returns inside the time-series window
pre_event_drift = ts_sum(idio_ret / idio_vol, 10)


# 3. Add a negative sign (-) to exploit the mean-reversion premium
persistence_signal = -cs_zscore(cs_indneut(cs_winsor(pre_event_drift, 0.02, True), industry))


alpha = event_weight * persistence_signal