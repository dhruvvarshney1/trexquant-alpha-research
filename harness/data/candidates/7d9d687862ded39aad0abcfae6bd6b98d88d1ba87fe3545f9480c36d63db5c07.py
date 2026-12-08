d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter


# Base: smoothed realized intraday skewness, low-skew long / high-skew short
skew_s = ts_mean_exp(skew_return_first_hour + skew_return_last_hour, 20, 0.1)
base_z = at_nan2zero(cs_zscore(cs_indneut(cs_winsor(-skew_s, 0.02, False), industry)))


# Tilt: quarter-end window dressing on ~quarter-to-date winners
qtr_ret = close / ts_delay(close, 60) - 1
mom_z   = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))


w_pre  = np.exp(-(d_end   ** 2) / (2 * 2.0 ** 2))
w_post = np.exp(-(d_start ** 2) / (2 * 2.0 ** 2))
season = w_pre - w_post


alpha = cs_scale(cs_indneut(base_z + 0.5 * season * mom_z, industry))