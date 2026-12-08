tom_w = np.exp(-((days_until_last_trading_day_of_month - 0.0) ** 2) / (2 * 1.5 ** 2)) + \
        np.exp(-((days_since_first_trading_day_of_month - 0.0) ** 2) / (2 * 1.5 ** 2))
vol_shock = cs_rank(volume / at_zero2nan(ts_mean(volume, 20)))
alpha = cs_scale(cs_indneut(vol_shock * tom_w, industry))