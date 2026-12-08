# --- helper operators (built from TrexSim built-ins) ---
def ts_regression_resid(y, x, d):  # rolling OLS residual of y on x over d days (built from ts_mean)
    mx = ts_mean(x, d); my = ts_mean(y, d)
    b = (ts_mean(y * x, d) - my * mx) / at_zero2nan(ts_mean(x * x, d) - mx * mx)
    return (y - my) - b * (x - mx)
# --- alpha ---
# =====================================================================
# HYPOTHESIS: the three-leg pre-earnings reversal stack (#10) widened to an
#   8-day window. Eight days roughly matches the horizon over which pre-
#   announcement positioning noise accumulates and reverts, giving more breadth
#   than the 4-day version while still concentrating in the high-payoff zone.
#   Return, residual and last-hour reversals are gated, standardized and stacked.
# CANSLIM:
#   C/N (Current earnings / catalyst) - the <=8-day window conditions all legs.
#   L   (Leader/Laggard, inverted)    - all three legs are reversals.
#   I   (Institutional)               - the last-hour leg reads close-auction footprint.
# =====================================================================
days_to_earnings   = trading_days_until_next_earnings_announcement   # trading days until the next report
in_earnings_window = cs_zscore((days_to_earnings <= 8).astype('float'))  # standardized 8-day gate
# --- three independent reversal legs (any order) ---
residual_reversal  = -cs_zscore(cs_indneut(cs_winsor(ts_regression_resid(close, ts_delay(close, 5), 10), 0.02, True), industry))  # leg B: residual of close on its 5-day lag, faded
last_hour_reversal = -cs_zscore(cs_indneut(cs_winsor(return_last_hour - ts_mean(return_last_hour, 5), 0.02, True), industry))  # leg C: last-hour move vs its 5d norm, faded
return_reversal    = -cs_zscore(cs_indneut(cs_winsor(ts_mean(ret1, 3), 0.02, True), industry))  # leg A: 3-day smoothed return, faded
# --- gate + standardize each leg, then stack ---
leg_residual       = cs_zscore(residual_reversal * in_earnings_window)   # gate & standardize leg B
leg_return         = cs_zscore(return_reversal * in_earnings_window)     # gate & standardize leg A
leg_last_hour      = cs_zscore(last_hour_reversal * in_earnings_window)  # gate & standardize leg C
alpha              = at_nan2zero(leg_return) + at_nan2zero(leg_residual) + 0.5 * at_nan2zero(leg_last_hour)  # stack (last-hour half-weight)