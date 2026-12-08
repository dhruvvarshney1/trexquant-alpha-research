cashflow_yield     = ts_rank(ts_fill(cash_from_operations) / at_zero2nan(mktcap), 30)
earnings_proximity = cs_indneut(cs_rank(-trading_days_until_next_earnings_announcement) - 1.5, industry)
days               = trading_days_until_next_earnings_announcement
earn_taper         = np.exp(-((days - 3.0) ** 2) / 8.0)
earnings_leg       = earnings_proximity * earn_taper


mom_ra             = ts_mean(ret1, 20) / at_zero2nan(ts_std(ret1, 20))
friday_momentum    = cs_zscore(mom_ra) * (-cs_zscore(at_signlog(mktcap)))
friday_signal      = at_zero2nan(friday_momentum * (day_of_the_week == 5).astype('float'))


alpha              = np.where(day_of_the_week == 5, friday_signal,np.where(days <= 5, earnings_leg, cashflow_yield))