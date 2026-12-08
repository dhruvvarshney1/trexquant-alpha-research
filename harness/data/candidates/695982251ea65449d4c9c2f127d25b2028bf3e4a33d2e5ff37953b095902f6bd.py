cash_yield = ts_mean(ts_fill(cash_from_operations) / at_zero2nan(mktcap), 5)
value = cs_indneut(cs_rank(cash_yield), industry)


trend = cs_indneut(cs_rank(ts_mean(ret1, 20)), industry)


days = trading_days_until_next_earnings_announcement
pre_earn = np.where((days >= 1) & (days <= 5),(6.0 - days) / 5.0,0.0)
catalyst = cs_indneut(np.where(pre_earn > 0, pre_earn * (0.5 + trend), 0.0),industry)


alpha = cs_indneut(0.65 * value + 0.25 * catalyst + 0.10 * trend,industry)