days = trading_days_until_next_earnings_announcement
event = ((days >= 1) & (days <= 9)).astype("float")
idio_ret = ret1 - ret1_spx
idio_vol = at_zero2nan(ts_std(idio_ret, 63))
pre_event_drift = ts_sum(ts_delay(idio_ret, 3), 10) / idio_vol
alpha = cs_scale(cs_indneut(cs_rank(std_dev_return_last_hour / at_zero2nan(ts_std(ret1, 20))), industry)) - event * cs_zscore(cs_indneut(cs_winsor(pre_event_drift, 0.02, True), industry))