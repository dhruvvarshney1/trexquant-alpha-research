# =====================================================================
# HYPOTHESIS: earnings-orthogonalized net-income yield in calm names - the clean
#   sibling of #36 without the liquidity filter. Net-income/mktcap is a value
#   signal; removing the earnings-clock component isolates value from timing; the
#   low-vol mask keeps it in stable names. Dropping the liquidity filter gives it
#   broader breadth (and a different correlation profile) than #36.
# CANSLIM:
#   C (Current earnings) - net-income yield is a value signal.
#   L (Leader/Laggard)   - the low-vol mask is a stability filter.
# =====================================================================
ni_yield       = ts_rank(ts_fill(net_income) / at_zero2nan(mktcap), 30)  # net-income-yield rank
earnings_clock = cs_rank(trading_days_until_next_earnings_announcement)  # earnings-timing axis to orthogonalize against
ni_value       = cs_factorneut(ni_yield, [earnings_clock])        # net-income yield with earnings-timing removed
alpha          = ni_value * (cs_rank(ts_std(ret1, 10)) <= 1.5)     # keep only calm (low-vol) names