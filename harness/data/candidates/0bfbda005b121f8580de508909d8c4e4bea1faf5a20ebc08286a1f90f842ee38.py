# --- helper operators (built from TrexSim built-ins) ---
def ts_regression_resid(y, x, d):  # rolling OLS residual of y on x over d days (built from ts_mean)
    mx = ts_mean(x, d); my = ts_mean(y, d)
    b = (ts_mean(y * x, d) - my * mx) / at_zero2nan(ts_mean(x * x, d) - mx * mx)
    return (y - my) - b * (x - mx)
# --- alpha ---
# =====================================================================
# HYPOTHESIS: the pre-earnings reversal stack (#10/#25) at its widest 14-day
#   window - and the best-performing member of the earnings-reversal family on
#   IR/sqrt(TVR). Fourteen days captures nearly the whole pre-announcement drift/
#   positioning cycle, maximizing breadth while the three-way stack (return +
#   residual + last-hour) keeps signal-to-noise high. Last-hour leg half-weighted.
# CANSLIM:
#   C/N (Current earnings / catalyst) - the <=14-day window conditions all legs.
#   L   (Leader/Laggard, inverted)    - all three legs are reversals.
#   I   (Institutional)               - the last-hour leg reads close-auction footprint.
# =====================================================================
days_to_earnings   = trading_days_until_next_earnings_announcement   # trading days until the next report
in_earnings_window = cs_zscore((days_to_earnings <= 14).astype('float'))  # standardized 14-day gate (widest)
# --- three independent reversal legs (any order) ---
last_hour_reversal = -cs_zscore(cs_indneut(cs_winsor(return_last_hour - ts_mean(return_last_hour, 5), 0.02, True), industry))  # leg C: last-hour reversal
return_reversal    = -cs_zscore(cs_indneut(cs_winsor(ts_mean(ret1, 3), 0.02, True), industry))  # leg A: 3-day smoothed return reversal
residual_reversal  = -cs_zscore(cs_indneut(cs_winsor(ts_regression_resid(close, ts_delay(close, 5), 10), 0.02, True), industry))  # leg B: residual reversal
# --- gate + standardize each leg, then stack ---
leg_last_hour      = cs_zscore(last_hour_reversal * in_earnings_window)  # gate & standardize leg C
leg_return         = cs_zscore(return_reversal * in_earnings_window)     # gate & standardize leg A
leg_residual       = cs_zscore(residual_reversal * in_earnings_window)   # gate & standardize leg B
alpha              = at_nan2zero(leg_return) + at_nan2zero(leg_residual) + 0.5 * at_nan2zero(leg_last_hour)  # stack (last-hour half-weight)