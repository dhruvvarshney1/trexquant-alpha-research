d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter
qtr_ret = close / ts_delay(close, 60) - 1
mom_z   = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))
w_pre   = np.exp(-(d_end ** 2) / 8.0)
w_post  = np.exp(-(d_start ** 2) / 8.0)
season  = w_pre - w_post


skew_s = ts_mean_exp(skew_return_last_hour, 10, 0.2)
trust  = cs_rank(ts_mean(number_of_trades_last_hour, 20))
base_z = at_nan2zero(cs_zscore(cs_indneut(cs_zscore(cs_winsor(skew_s, 0.02, False)) * trust, industry)))
alpha  = cs_scale(cs_indneut(base_z + 0.5 * season * mom_z, industry))