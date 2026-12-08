# =====================================================================
# HYPOTHESIS: a gated close-vs-VWAP dislocation reversal with a tiny (1%) last-
#   hour reversal overlay. The dislocation core fades stocks whose close is
#   pushed far from VWAP, updating only on material flips to keep turnover down.
#   The 1% last-hour tilt is a small diversifier nudging the book toward also
#   fading end-of-day overshoots.
# CANSLIM:
#   L (Leader/Laggard, inverted) - dislocation reversal core + last-hour overlay.
#   I (Institutional)            - the last-hour overlay reads close-auction footprint.
# =====================================================================
# --- overlay is independent of the core; overlay defined first ---
last_hour_return   = close / close_price_last_hour - 1              # drift over the final trading hour
last_hour_reversal = -cs_zscore(last_hour_return)                  # fade the last-hour move
range_dislocation  = (close - vwap) / at_zero2nan(high - low)       # close position vs VWAP within the range
dislocation_smooth = ts_mean(range_dislocation, 3)                 # 3-day smoothed dislocation
dislocation_core   = -(cs_rank(dislocation_smooth) - 1.5)          # fade it, centered
signal_change      = np.abs(dislocation_core - ts_delay(dislocation_core, 1))  # day-over-day change
gate               = signal_change > 1.5 * np.abs(ts_delay(dislocation_core, 1))  # act only on material flips
dislocation_leg    = ts_fill(np.where(gate, dislocation_core, np.nan))  # gated dislocation reversal
alpha              = dislocation_leg * 0.99 + last_hour_reversal * 0.01  # dislocation-dominant, tiny last-hour tilt