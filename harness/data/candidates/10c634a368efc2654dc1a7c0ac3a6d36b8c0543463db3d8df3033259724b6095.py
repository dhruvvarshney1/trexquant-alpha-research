# 12-month stock return from adjusted closes (dimensionless)
twelve_month_return = (close - ts_delay(close, 252)) / at_zero2nan(ts_delay(close, 252))
# 12-month market return, same construction (close_spx is 2D, like ret1_spx)
market_twelve_month = (close_spx - ts_delay(close_spx, 252)) / at_zero2nan(ts_delay(close_spx, 252))
# Strip market direction: idiosyncratic long-horizon return (cf. ret1 - ret1_spx convention)
idiosyncratic_return = twelve_month_return - market_twelve_month
# Fade it: long past losers, short past winners
long_term_reversal = -idiosyncratic_return
alpha = cs_indneut(long_term_reversal, industry)