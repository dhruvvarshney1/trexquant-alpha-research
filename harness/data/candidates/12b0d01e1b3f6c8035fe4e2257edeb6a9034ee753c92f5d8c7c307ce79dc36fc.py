cap = at_zero2nan(mktcap)
dte = trading_days_until_next_earnings_announcement


# Cross-sectional cash-flow yield, smoothed to reduce daily ranking noise
cf_yield = ts_fill(cash_from_operations) / cap
cashflow_leg = cs_indneut(ts_mean(cs_rank(cf_yield), 5), industry)


# Skip the latest five sessions; use bounded ranks for momentum and size
mom_20_skip5 = ts_mean(ts_delay(ret1, 5), 20)
mom_rank = 2.0 * cs_rank(mom_20_skip5) - 1.0
small_rank = 2.0 * cs_rank(-at_signlog(cap)) - 1.0
friday_leg = cs_indneut(mom_rank * small_rank, industry)


# Restrict the event signal to upcoming announcements in the next 0-3 days
event_window = (dte >= 0) & (dte <= 3)
event_urgency = np.where(event_window, 4.0 - dte, 0.0)
earnings_leg = cs_indneut(cs_rank(event_urgency), industry)


# Preserve Friday precedence
alpha = np.where(day_of_the_week == 5, friday_leg,np.where(event_window, earnings_leg, cashflow_leg))