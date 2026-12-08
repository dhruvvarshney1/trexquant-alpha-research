cashflow_yield = ts_rank(ts_fill(cash_from_operations) / at_zero2nan(mktcap), 30)
dte = trading_days_until_next_earnings_announcement
earnings_proximity = cs_indneut(cs_rank(-dte) - 1.5, industry)
is_friday = (day_of_the_week == 5).astype("float")
friday_momentum = cs_zscore(ts_mean(ret1, 20)) * (-cs_zscore(at_signlog(mktcap)))
friday_signal = at_zero2nan(friday_momentum * is_friday)
taper_power = 1.0
near_earnings = (dte >= 0) & (dte <= 3)
event_weight = np.where(near_earnings, ((4.0 - dte) / 4.0) ** taper_power, 0.0)
non_friday_signal = np.where(near_earnings, (1.0 - event_weight) * cashflow_yield + event_weight * earnings_proximity, cashflow_yield)
alpha = np.where(day_of_the_week == 5, friday_signal, non_friday_signal)