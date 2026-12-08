# =====================================================================
# HYPOTHESIS: the pool's top risk-adjusted alpha - earnings-orthogonalized cash-
#   flow yield in calm names. Cash-from-operations yield is the highest-quality
#   of the yield signals (cash is hard to manipulate); orthogonalizing to the
#   earnings clock leaves pure value; the low-vol mask keeps it in stable names
#   where the signal is cleanly priced. Quarterly numerator -> near-zero turnover
#   -> the highest IR/sqrt(TVR) in the pool.
# CANSLIM:
#   C (Current earnings) - cash-from-operations yield is a quality/value signal.
#   L (Leader/Laggard)   - the low-vol mask is a stability filter.
# =====================================================================
cfo_yield      = ts_rank(ts_fill(cash_from_operations) / at_zero2nan(mktcap), 30)  # cash-flow-yield rank
earnings_clock = cs_rank(trading_days_until_next_earnings_announcement)  # earnings-timing axis to orthogonalize against
cfo_value      = cs_factorneut(cfo_yield, [earnings_clock])        # CFO yield with earnings-timing removed
alpha          = cfo_value * (cs_rank(ts_std(ret1, 10)) <= 1.5)     # keep only calm (low-vol) names