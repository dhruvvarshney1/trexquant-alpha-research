# =====================================================================
# HYPOTHESIS: an earnings-orthogonalized net-income yield, run in liquid and calm
#   names. Net-income/mktcap is a current-earnings value signal; cs_factorneut
#   against the earnings clock removes the part that's merely earnings-timing,
#   leaving a cleaner value bet. Masking to liquid + low-vol names concentrates
#   it where the value signal is reliably priced and cheap to trade.
# CANSLIM:
#   C (Current earnings) - net-income yield is a value signal.
#   S (Supply/Demand)    - the liquidity mask is a supply/demand condition.
#   L (Leader/Laggard)   - the low-vol mask is a stability filter.
# =====================================================================
ni_yield       = ts_rank(ts_fill(net_income) / at_zero2nan(mktcap), 30)  # net-income-yield rank
earnings_clock = cs_rank(trading_days_until_next_earnings_announcement)  # earnings-timing axis to orthogonalize against
ni_value       = cs_factorneut(ni_yield, [earnings_clock])         # net-income yield with earnings-timing removed
alpha          = ni_value * (cs_rank(volume) >= 1.5) * (cs_rank(ts_std(ret1, 10)) <= 1.5)  # keep only liquid AND calm names