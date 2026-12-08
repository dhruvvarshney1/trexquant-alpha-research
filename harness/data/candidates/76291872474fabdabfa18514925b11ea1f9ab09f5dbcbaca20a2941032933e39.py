# --- helper operators (built from TrexSim built-ins) ---
def ts_regression_resid(y, x, d):  # rolling OLS residual of y on x over d days (built from ts_mean)
    mx = ts_mean(x, d); my = ts_mean(y, d)
    b = (ts_mean(y * x, d) - my * mx) / at_zero2nan(ts_mean(x * x, d) - mx * mx)
    return (y - my) - b * (x - mx)
# --- alpha ---
# =====================================================================
# HYPOTHESIS: the pre-earnings reversal stack (#10) extended to a fourth leg -
#   a VWAP-dislocation reversal - inside a 5-day window. Four partly independent
#   overextension measures (return, price residual, last-hour, dislocation)
#   rarely all misfire together, so stacking raises signal-to-noise. The last-
#   hour and dislocation legs are half-weighted as the noisier contributors.
# CANSLIM:
#   C/N (Current earnings / catalyst) - the <=5-day window conditions all legs.
#   L   (Leader/Laggard, inverted)    - all four legs are reversals.
#   I   (Institutional)               - the last-hour leg reads close-auction footprint.
# =====================================================================
days_to_earnings   = trading_days_until_next_earnings_announcement   # trading days until the next report
in_earnings_window = cs_zscore((days_to_earnings <= 5).astype('float'))  # standardized 5-day gate
# --- four independent reversal legs (any order) ---
range_dislocation  = (close - vwap) / at_zero2nan(high - low)        # close position vs VWAP within the range
dislocation_rev    = -cs_zscore(cs_indneut(cs_winsor(ts_mean(range_dislocation, 3), 0.02, True), industry))  # leg D: dislocation reversal
return_reversal    = -cs_zscore(cs_indneut(cs_winsor(ts_mean(ret1, 3), 0.02, True), industry))  # leg A: 3-day smoothed return reversal
last_hour_reversal = -cs_zscore(cs_indneut(cs_winsor(return_last_hour - ts_mean(return_last_hour, 5), 0.02, True), industry))  # leg C: last-hour reversal
residual_reversal  = -cs_zscore(cs_indneut(cs_winsor(ts_regression_resid(close, ts_delay(close, 5), 10), 0.02, True), industry))  # leg B: residual reversal
alpha = (at_nan2zero(cs_zscore(return_reversal * in_earnings_window))      # stack leg A
         + at_nan2zero(cs_zscore(residual_reversal * in_earnings_window))  # + leg B
         + 0.5 * at_nan2zero(cs_zscore(last_hour_reversal * in_earnings_window))  # + leg C (half-weight)
         + 0.5 * at_nan2zero(cs_zscore(dislocation_rev * in_earnings_window)))    # + leg D (half-weight)