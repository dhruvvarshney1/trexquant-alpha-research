# =====================================================================
# HYPOTHESIS: earnings-orthogonalized cash-flow yield with a liquidity filter and
#   a slightly wider volatility band than #54. CFO/mktcap is the highest-quality
#   yield signal (cash is harder to manipulate than accruals); orthogonalizing to
#   the earnings clock strips out timing; the liquid + loosely-calm mask
#   concentrates it where it trades cleanly. The looser thresholds (1.42 / 1.58)
#   trade a touch of purity for breadth.
# CANSLIM:
#   C (Current earnings) - cash-from-operations yield is a quality/value signal.
#   S (Supply/Demand)    - the liquidity mask is a supply/demand condition.
#   L (Leader/Laggard)   - the low-vol band is a stability filter.
# =====================================================================
cfo_yield      = ts_rank(ts_fill(cash_from_operations) / at_zero2nan(mktcap), 30)  # cash-flow-yield rank
earnings_clock = cs_rank(trading_days_until_next_earnings_announcement)  # earnings-timing axis to orthogonalize against
cfo_value      = cs_factorneut(cfo_yield, [earnings_clock])        # CFO yield with earnings-timing removed
alpha          = cfo_value * (cs_rank(volume) >= 1.42) * (cs_rank(ts_std(ret1, 10)) <= 1.58)  # keep liquid & (loosely) calm names