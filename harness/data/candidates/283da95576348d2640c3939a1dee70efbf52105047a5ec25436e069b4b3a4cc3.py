d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter


qtr_ret = close / ts_delay(close, 60) - 1
mom_z  = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))
base_z = at_nan2zero(cs_zscore(skew_return_last_hour))           # any full-time signal you trust, e.g. last turn's combo


w_pre  = np.exp(-(d_end   ** 2) / (2 * 2.0 ** 2))
w_post = np.exp(-(d_start ** 2) / (2 * 2.0 ** 2))
season = w_pre - w_post                           # ≈ +1 before quarter-end, ≈ -1 just after, ≈ 0 otherwise


raw_z = at_nan2zero(cs_zscore(cs_winsor(skew_return_last_hour, 0.02, False)))
vol_shock = at_nan2zero(cs_zscore(volume_last_hour / at_zero2nan(ts_mean(volume_last_hour, 20))))
cond      = at_nan2zero(cs_zscore(raw_z * vol_shock))
alpha     = cs_scale(cs_factorneut(cond, [raw_z], int_factors=[industry]))