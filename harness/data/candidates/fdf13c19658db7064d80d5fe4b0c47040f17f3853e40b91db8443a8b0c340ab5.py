d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter


qtr_ret = close / ts_delay(close, 60) - 1        # ~quarter-to-date winners
mom = cs_rank(qtr_ret)


# +1 in the last 5 trading days of the quarter, -1 in the first 5 of the next, no position otherwise
season = np.where(d_end <= 4, 1.0, np.where(d_start <= 4, -1.0, np.nan))


alpha = cs_scale(cs_indneut(mom * season, industry))